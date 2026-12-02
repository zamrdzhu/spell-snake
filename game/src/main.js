// Spell Snake: the bootstrap — wires the board, the HUD, the loop and the ?shot= scenes.
// A real game runs on requestAnimationFrame; a screenshot scene stages one fixed frame.
import { CANVAS } from './config.js';
import { playEvent } from './audio.js';
import { bindInput } from './input.js';
import { drawBoard, formatScore, renderHud, showOverlay } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, startGame, step } from './world.js';

const BEST_KEY = 'spell-snake-best';

const canvas = document.querySelector('#board');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const elements = {
  slots: document.querySelector('#slots'),
  score: document.querySelector('#score'),
  best: document.querySelector('#best'),
  level: document.querySelector('#level'),
  combo: document.querySelector('#combo'),
  lives: document.querySelector('#lives'),
  clock: document.querySelector('#clock'),
  clockBar: document.querySelector('#clock-bar'),
  wordsDone: document.querySelector('#words-done'),
  finalScore: document.querySelector('#final-score'),
  finalWords: document.querySelector('#final-words'),
  finalBest: document.querySelector('#final-best'),
  muteButton: document.querySelector('#btn-mute'),
  pauseButton: document.querySelector('#btn-pause'),
};

const overlays = {
  title: document.querySelector('#overlay-title'),
  pause: document.querySelector('#overlay-pause'),
  over: document.querySelector('#overlay-over'),
};

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const world = createWorld(shotName ? seed : (Date.now() % 100000) + 1);
world.best = Number(window.localStorage?.getItem(BEST_KEY) ?? 0) || 0;

function refreshMute(muted) {
  elements.muteButton.textContent = muted ? '🔇 Sound: off' : '🔊 Sound: on';
}

function showGameOver() {
  elements.finalScore.textContent = formatScore(world.score);
  elements.finalWords.textContent = String(world.wordsDone);
  elements.finalBest.textContent = formatScore(world.best);
  showOverlay(overlays, 'over');
}

const actions = {
  start() {
    startGame(world);
    showOverlay(overlays, null);
  },
  togglePause() {
    if (world.screen === 'play') {
      world.screen = 'pause';
      showOverlay(overlays, 'pause');
    } else if (world.screen === 'pause') {
      world.screen = 'play';
      showOverlay(overlays, null);
    }
  },
  refreshMute,
};

bindInput(world, actions);

if (shotName) {
  // One fixed frame for the screenshots: stage the scene, draw it once, stop.
  const staged = stageShot(shotName, world);
  world.best = Math.max(world.best, staged.best);
  drawBoard(canvas, world, 0);
  renderHud(elements, world);
  if (staged.screen === 'over') showGameOver();
  else showOverlay(overlays, staged.screen === 'title' ? 'title' : null);
  document.title = `Spell Snake — ${shotName}`;
  window.__shotReady = true;
} else {
  showOverlay(overlays, 'title');
  let lastMs = performance.now();
  function frame(nowMs) {
    const dtMs = Math.min(100, nowMs - lastMs);
    lastMs = nowMs;
    if (world.screen === 'play') {
      const events = step(world, dtMs);
      for (const event of events) playEvent(event);
      if (world.screen === 'over') {
        window.localStorage?.setItem(BEST_KEY, String(world.best));
        showGameOver();
      }
    }
    drawBoard(canvas, world, nowMs / 1000);
    renderHud(elements, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
