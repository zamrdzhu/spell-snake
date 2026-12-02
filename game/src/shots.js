// Spell Snake: the screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by an autopilot,
// so the frame is what a short game really looks like and the same seed always gives the
// same frame.
import { GRID } from './config.js';
import { EVENT_OVER, nextNeededLetter, startGame, step, steer } from './world.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const DIRECTIONS = [
  { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
];

/** The shortest safe first step from the head toward `target`, or null when boxed in. */
function bfsFirstStep(state, target) {
  const head = state.snake[0];
  if (!head || !target) return null;
  const blocked = new Set(state.snake.slice(0, -1).map((cell) => `${cell.x},${cell.y}`));
  const seen = new Set([`${head.x},${head.y}`]);
  const queue = [{ x: head.x, y: head.y, first: null }];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current.x === target.x && current.y === target.y) return current.first;
    for (const direction of DIRECTIONS) {
      const next = { x: current.x + direction.x, y: current.y + direction.y };
      if (next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows) continue;
      const key = `${next.x},${next.y}`;
      if (seen.has(key) || blocked.has(key)) continue;
      seen.add(key);
      queue.push({ ...next, first: current.first ?? direction });
    }
  }
  return null;
}

/** A safe step that does not run into a wall or the snake, or null when there is none. */
function anySafeStep(state) {
  const head = state.snake[0];
  for (const direction of DIRECTIONS) {
    const next = { x: head.x + direction.x, y: head.y + direction.y };
    if (next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows) continue;
    if (state.snake.some((cell) => cell.x === next.x && cell.y === next.y)) continue;
    return direction;
  }
  return null;
}

/** Chase the next needed letter by the shortest safe path; survive when there is none. */
function autopilot(state) {
  const neededChar = nextNeededLetter(state);
  const target = state.letters.find((letter) => letter.char === neededChar && letter.needed);
  const first = bfsFirstStep(state, target);
  if (first) return first;
  // No safe path to the letter: chase the tail instead, so the snake keeps looping
  // and stays alive until a path opens up.
  const tail = state.snake[state.snake.length - 1];
  const toTail = bfsFirstStep(state, tail);
  if (toTail) return toTail;
  return anySafeStep(state) ?? { x: 1, y: 0 };
}

/** Head straight at the nearest letter, any letter, heedless of danger — it dies fast. */
function recklessPilot(state) {
  const head = state.snake[0];
  let nearest = null;
  let nearestDistance = Infinity;
  for (const letter of state.letters) {
    const distance = Math.abs(letter.x - head.x) + Math.abs(letter.y - head.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = letter;
    }
  }
  if (!nearest) return { x: 1, y: 0 };
  const dx = Math.sign(nearest.x - head.x);
  const dy = Math.sign(nearest.y - head.y);
  if (dx !== 0 && Math.abs(nearest.x - head.x) >= Math.abs(nearest.y - head.y)) return { x: dx, y: 0 };
  if (dy !== 0) return { x: 0, y: dy };
  return { x: dx, y: 0 };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to show over it and the best score to show.
 */
export function stageShot(name, world) {
  startGame(world);
  if (name !== 'play' && name !== 'end') {
    const steps = Math.floor((START_SECONDS * 1000) / world.stepMs);
    for (let index = 0; index < steps; index += 1) {
      const move = autopilot(world);
      steer(world, move.x, move.y);
      step(world, world.stepMs);
      if (world.screen !== 'play') break;
    }
    world.screen = 'title';
    return { screen: 'title', best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const pilot = name === 'end' ? recklessPilot : autopilot;
  const steps = Math.floor((limit * 1000) / world.stepMs);
  for (let index = 0; index < steps; index += 1) {
    const move = pilot(world);
    steer(world, move.x, move.y);
    const events = step(world, world.stepMs);
    if (events.includes(EVENT_OVER)) break;
    if (world.screen !== 'play') break;
  }
  const over = world.screen === 'over';
  return { screen: over ? 'over' : 'play', best: world.score };
}
