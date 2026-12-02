// Spell Snake: everything the player sees — the board on canvas, the word slots, score,
// lives, timer and combo in the DOM, so the letters stay crisp at any size.
import { CANVAS, GRID } from './config.js';
import { clockFraction } from './world.js';

const BOARD_BG = '#10231a';
const GRID_LINE = 'rgba(255, 255, 255, 0.05)';
const SNAKE_BODY = '#3fbf5a';
const SNAKE_HEAD = '#7be382';
const SNAKE_BELLY = '#2a8a3e';
const NEEDED_TILE = '#f5c542';
const NEEDED_TEXT = '#3a2a00';
const DECOY_TILE = '#e8e0c8';
const DECOY_TEXT = '#33302a';

/** A rounded rectangle path, for tiles and snake segments. */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawGrid(ctx) {
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < GRID.cols; x += 1) {
    ctx.moveTo(x * GRID.cell, 0);
    ctx.lineTo(x * GRID.cell, CANVAS.height);
  }
  for (let y = 1; y < GRID.rows; y += 1) {
    ctx.moveTo(0, y * GRID.cell);
    ctx.lineTo(CANVAS.width, y * GRID.cell);
  }
  ctx.stroke();
}

function drawLetter(ctx, letter, pulse) {
  const x = letter.x * GRID.cell;
  const y = letter.y * GRID.cell;
  const pad = 5;
  if (letter.needed) {
    const glow = 0.35 + 0.25 * Math.sin(pulse);
    ctx.save();
    ctx.shadowColor = NEEDED_TILE;
    ctx.shadowBlur = 18 * glow + 6;
    ctx.fillStyle = NEEDED_TILE;
    roundRect(ctx, x + pad, y + pad, GRID.cell - pad * 2, GRID.cell - pad * 2, 9);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = NEEDED_TEXT;
  } else {
    ctx.fillStyle = DECOY_TILE;
    roundRect(ctx, x + pad, y + pad, GRID.cell - pad * 2, GRID.cell - pad * 2, 9);
    ctx.fill();
    ctx.fillStyle = DECOY_TEXT;
  }
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter.char, x + GRID.cell / 2, y + GRID.cell / 2 + 1);
}

function drawSnake(ctx, state) {
  const inGrace = state.nowMs < state.graceUntilMs;
  const blinkOff = inGrace && Math.floor(state.nowMs / 150) % 2 === 0;
  if (blinkOff) return;
  state.snake.forEach((cell, index) => {
    const x = cell.x * GRID.cell;
    const y = cell.y * GRID.cell;
    const pad = index === 0 ? 3 : 5;
    ctx.fillStyle = index === 0 ? SNAKE_HEAD : index % 2 === 0 ? SNAKE_BODY : SNAKE_BELLY;
    roundRect(ctx, x + pad, y + pad, GRID.cell - pad * 2, GRID.cell - pad * 2, 10);
    ctx.fill();
  });
  // Eyes on the head, looking where the snake is going.
  const head = state.snake[0];
  if (!head) return;
  const cx = head.x * GRID.cell + GRID.cell / 2;
  const cy = head.y * GRID.cell + GRID.cell / 2;
  const dx = state.direction.x;
  const dy = state.direction.y;
  const eyeOffset = 9;
  const lookX = dx * 4;
  const lookY = dy * 4;
  ctx.fillStyle = '#10231a';
  const perpendicular = dx !== 0 ? { x: 0, y: 1 } : { x: 1, y: 0 };
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(
      cx + perpendicular.x * eyeOffset * side + lookX,
      cy + perpendicular.y * eyeOffset * side + lookY,
      4.5, 0, Math.PI * 2,
    );
    ctx.fill();
  }
}

/** Draw the board for this frame. `pulse` is seconds, for the needed letter's glow. */
export function drawBoard(canvas, state, pulse) {
  const ctx = canvas.getContext('2d');
  drawGrid(ctx);
  for (const letter of state.letters) drawLetter(ctx, letter, pulse);
  drawSnake(ctx, state);
  if (state.flash === 'wrong' || state.flash === 'crash' || state.flash === 'timeout') {
    ctx.fillStyle = 'rgba(200, 40, 40, 0.18)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  } else if (state.flash === 'word') {
    ctx.fillStyle = 'rgba(245, 197, 66, 0.12)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  }
  state.flash = null;
}

/** Scores with a thousands separator, so 1500 reads as 1,500. */
export function formatScore(score) {
  return score.toLocaleString('en-US');
}

/** The word slots: filled letters gold, the next one pulsing, the rest empty outlines. */
export function renderWordSlots(slotsElement, state) {
  const wanted = state.word.length;
  while (slotsElement.children.length > wanted) slotsElement.removeChild(slotsElement.lastChild);
  for (let index = 0; index < wanted; index += 1) {
    let tile = slotsElement.children[index];
    if (!tile) {
      tile = document.createElement('span');
      tile.className = 'slot';
      slotsElement.appendChild(tile);
    }
    const char = state.word[index];
    tile.textContent = index < state.filled ? char : '';
    tile.classList.toggle('slot-filled', index < state.filled);
    tile.classList.toggle('slot-next', index === state.filled);
    tile.dataset.letter = index === state.filled ? char : '';
  }
}

/** Score, lives, level, combo and the word clock. Called every frame; cheap text writes. */
export function renderHud(elements, state) {
  renderWordSlots(elements.slots, state);
  setText(elements.score, formatScore(state.score));
  setText(elements.best, formatScore(Math.max(state.best, state.score)));
  setText(elements.level, String(state.level));
  setText(elements.combo, state.combo > 1 ? `x${state.combo}` : '—');
  setText(elements.lives, '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives)));
  setText(elements.clock, `${Math.ceil(state.clockMs / 1000)}s`);
  elements.clockBar.style.width = `${Math.round(clockFraction(state) * 100)}%`;
  elements.clockBar.classList.toggle('clock-low', clockFraction(state) < 0.25);
  setText(elements.wordsDone, String(state.wordsDone));
}

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

/** Show one overlay screen (title, pause, over) and hide the others. */
export function showOverlay(overlays, name) {
  for (const [key, element] of Object.entries(overlays)) {
    element.classList.toggle('overlay-hidden', key !== name);
  }
}
