// Spell Snake: every tunable number lives here, so the rules can be read at a glance.
export const GRID = { cols: 20, rows: 13, cell: 44 };
export const CANVAS = { width: GRID.cols * GRID.cell, height: GRID.rows * GRID.cell };

// Speed: the snake's step interval in milliseconds. Each level shaves a little off.
export const SPEED = { baseMs: 190, perLevelMs: 12, minMs: 95 };
// Lives, and how long the snake is untouchable after a crash.
export const LIVES = 3;
export const SNAKE_START_LENGTH = 3;
export const GRACE_MS = 2000;
// Letters on the board besides the one the word needs right now.
export const DECOYS = 3;
// Word clock: seconds to finish the word before the clock eats a life.
export const CLOCK = { baseSeconds: 45, perLevelSeconds: 2, minSeconds: 22 };
// Scoring: a correct letter pays 10 times the combo; a finished word pays 50 plus time left.
export const SCORE = { letter: 10, word: 50, timeBonusPerSecond: 5, maxCombo: 5 };
// Which word length each level asks for (level 6 and up cycles the long words).
export const WORD_LENGTH_FOR_LEVEL = (level) => Math.min(3 + Math.floor((level - 1) / 1), 8);
