// Spell Snake: the whole game state and its rules. No drawing and no input here —
// step() moves the snake, eats letters, runs the word clock and reports what happened
// as events, so the renderer and the screenshot autopilot can both drive it.
import { CLOCK, DECOYS, GRID, GRACE_MS, LIVES, SCORE, SNAKE_START_LENGTH, SPEED, WORD_LENGTH_FOR_LEVEL } from './config.js';
import { mulberry32, nextInt, pickExcluding, shuffled } from './random.js';
import { wordsOfLength } from './words.js';

export const EVENT_ATE = 'ate';
export const EVENT_WRONG = 'wrong';
export const EVENT_WORD = 'word';
export const EVENT_CRASH = 'crash';
export const EVENT_TIMEOUT = 'timeout';
export const EVENT_OVER = 'over';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A fresh world. `seed` drives every random choice, so a seeded world replays exactly. */
export function createWorld(seed = 1) {
  return {
    seed,
    random: mulberry32(seed),
    screen: 'title',
    snake: [],
    direction: { x: 1, y: 0 },
    queued: [],
    letters: [],
    word: '',
    filled: 0,
    level: 1,
    lives: LIVES,
    score: 0,
    combo: 0,
    bestCombo: 0,
    wordsDone: 0,
    lettersEaten: 0,
    clockMs: 0,
    clockMaxMs: 0,
    stepMs: SPEED.baseMs,
    accumulatorMs: 0,
    graceUntilMs: 0,
    nowMs: 0,
    best: 0,
    flash: null,
    wordQueue: [],
  };
}

/** How fast the snake steps at this level, in milliseconds. */
export function stepIntervalMs(level) {
  return Math.max(SPEED.minMs, SPEED.baseMs - (level - 1) * SPEED.perLevelMs);
}

/** Seconds on the word clock at this level. */
export function clockSecondsForLevel(level) {
  return Math.max(CLOCK.minSeconds, CLOCK.baseSeconds - (level - 1) * CLOCK.perLevelSeconds);
}

function isOnSnake(state, x, y) {
  return state.snake.some((cell) => cell.x === x && cell.y === y);
}

function isOnLetter(state, x, y) {
  return state.letters.some((letter) => letter.x === x && letter.y === y);
}

/** A random empty cell: not on the snake, not on a letter, not beside the snake's head. */
function freeCell(state) {
  for (let tries = 0; tries < 400; tries += 1) {
    const x = nextInt(state.random, GRID.cols);
    const y = nextInt(state.random, GRID.rows);
    if (isOnSnake(state, x, y) || isOnLetter(state, x, y)) continue;
    const head = state.snake[0];
    if (head && Math.abs(x - head.x) + Math.abs(y - head.y) < 3) continue;
    return { x, y };
  }
  return null;
}

/** The next word for the level, from a shuffled queue so words never repeat in a run. */
function dealWord(state) {
  if (state.wordQueue.length === 0) {
    state.wordQueue = shuffled(state.random, wordsOfLength(WORD_LENGTH_FOR_LEVEL(state.level)));
  }
  return state.wordQueue.pop();
}

/** Put the next needed letter and fresh decoys on the board. */
function spawnLetters(state) {
  const needed = state.word[state.filled];
  const decoyChars = [...LETTERS].filter((letter) => !state.word.includes(letter));
  const placed = [];
  const neededCell = freeCell(state);
  if (neededCell) placed.push({ ...neededCell, char: needed, needed: true });
  const used = new Set();
  for (let index = 0; index < DECOYS; index += 1) {
    const cell = freeCell(state);
    if (!cell) break;
    const char = pickExcluding(state.random, decoyChars, used);
    if (char === null) break;
    used.add(char);
    placed.push({ ...cell, char, needed: false });
  }
  state.letters = placed;
}

/** Start a new word: reset the clock, refill the board. */
function startWord(state) {
  state.word = dealWord(state);
  state.filled = 0;
  state.clockMaxMs = clockSecondsForLevel(state.level) * 1000;
  state.clockMs = state.clockMaxMs;
  spawnLetters(state);
}

/** The snake back at the centre, short and facing right, after a crash. */
function resetSnake(state) {
  const centreY = Math.floor(GRID.rows / 2);
  const centreX = Math.floor(GRID.cols / 2);
  state.snake = [];
  for (let index = 0; index < SNAKE_START_LENGTH; index += 1) {
    state.snake.push({ x: centreX - index, y: centreY });
  }
  state.direction = { x: 1, y: 0 };
  state.queued = [];
  state.graceUntilMs = state.nowMs + GRACE_MS;
}

/** Begin a run from the title screen. */
export function startGame(state) {
  state.level = 1;
  state.lives = LIVES;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.wordsDone = 0;
  state.lettersEaten = 0;
  state.stepMs = stepIntervalMs(1);
  state.accumulatorMs = 0;
  state.flash = null;
  resetSnake(state);
  startWord(state);
  state.screen = 'play';
}

/** Queue a steering change; a 180-degree turn is ignored, the snake never eats itself. */
export function steer(state, dx, dy) {
  if (state.screen !== 'play') return;
  const last = state.queued.length > 0 ? state.queued[state.queued.length - 1] : state.direction;
  if (dx === -last.x && dy === -last.y) return;
  if (dx === last.x && dy === last.y) return;
  state.queued.push({ x: dx, y: dy });
}

function loseLife(state, events, reason) {
  state.lives -= 1;
  state.combo = 0;
  state.flash = reason;
  events.push(reason);
  if (state.lives <= 0) {
    state.screen = 'over';
    state.best = Math.max(state.best, state.score);
    events.push(EVENT_OVER);
    return true;
  }
  resetSnake(state);
  return false;
}

/** One snake step: move, then resolve the cell the head lands on. */
function tick(state, events) {
  if (state.queued.length > 0) state.direction = state.queued.shift();
  const head = state.snake[0];
  const next = { x: head.x + state.direction.x, y: head.y + state.direction.y };
  const inGrace = state.nowMs < state.graceUntilMs;
  const hitsWall = next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows;
  const hitsSelf = isOnSnake(state, next.x, next.y);
  if ((hitsWall || hitsSelf) && !inGrace) {
    if (loseLife(state, events, EVENT_CRASH)) return;
    return;
  }
  if (hitsWall || hitsSelf) return; // in grace: hold still instead of dying again
  state.snake.unshift(next);
  const letterIndex = state.letters.findIndex((letter) => letter.x === next.x && letter.y === next.y);
  if (letterIndex === -1) {
    state.snake.pop();
    return;
  }
  const letter = state.letters[letterIndex];
  state.letters.splice(letterIndex, 1);
  if (letter.needed) {
    state.filled += 1;
    state.lettersEaten += 1;
    state.combo = Math.min(state.combo + 1, SCORE.maxCombo);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += SCORE.letter * state.combo;
    events.push(EVENT_ATE);
    if (state.filled >= state.word.length) {
      const timeBonus = Math.ceil(state.clockMs / 1000) * SCORE.timeBonusPerSecond;
      state.score += SCORE.word + timeBonus;
      state.wordsDone += 1;
      state.level = state.wordsDone + 1;
      state.stepMs = stepIntervalMs(state.level);
      events.push(EVENT_WORD);
      startWord(state);
      return;
    }
    spawnLetters(state);
  } else {
    if (loseLife(state, events, EVENT_WRONG)) return;
    spawnLetters(state);
  }
}

/**
 * Advance the world by `dtMs` of real time. Returns the events that happened
 * (ate, wrong, word, crash, timeout, over) for sounds and the HUD.
 */
export function step(state, dtMs) {
  const events = [];
  if (state.screen !== 'play') return events;
  state.nowMs += dtMs;
  state.clockMs -= dtMs;
  if (state.clockMs <= 0) {
    state.clockMs = 0;
    if (loseLife(state, events, EVENT_TIMEOUT)) return events;
    startWord(state);
    return events;
  }
  state.accumulatorMs += dtMs;
  let guard = 0;
  while (state.accumulatorMs >= state.stepMs && guard < 8) {
    state.accumulatorMs -= state.stepMs;
    guard += 1;
    tick(state, events);
    if (state.screen !== 'play') break;
  }
  return events;
}

/** The letter the word needs next, or null once the word is done. */
export function nextNeededLetter(state) {
  return state.filled < state.word.length ? state.word[state.filled] : null;
}

/** Fraction of the word clock left, for the timer bar. */
export function clockFraction(state) {
  return state.clockMaxMs > 0 ? Math.max(0, state.clockMs / state.clockMaxMs) : 0;
}
