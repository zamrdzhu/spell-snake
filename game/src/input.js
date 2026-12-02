// Spell Snake: keyboard and on-screen controls. Arrow keys and WASD steer, Space pauses,
// Enter starts or restarts, M mutes. The on-screen pad mirrors the same moves for mouse play.
import { steer } from './world.js';
import { playClick, toggleMute, unlockAudio } from './audio.js';

const KEYS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

/**
 * Wire the controls. `actions` is what the keys trigger beyond steering:
 * start/restart, pause/resume, and a mute label refresh.
 */
export function bindInput(state, actions) {
  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const move = KEYS[event.code];
    if (move) {
      event.preventDefault();
      if (state.screen === 'title' || state.screen === 'over') actions.start();
      steer(state, move.x, move.y);
      return;
    }
    if (event.code === 'Space') {
      event.preventDefault();
      actions.togglePause();
    } else if (event.code === 'Enter') {
      event.preventDefault();
      actions.start();
    } else if (event.code === 'KeyM') {
      actions.refreshMute(toggleMute());
    } else if (event.code === 'KeyP') {
      actions.togglePause();
    } else if (event.code === 'KeyR' && state.screen === 'over') {
      actions.start();
    }
  });

  for (const button of document.querySelectorAll('[data-move]')) {
    button.addEventListener('click', () => {
      unlockAudio();
      playClick();
      const [dx, dy] = button.dataset.move.split(',').map(Number);
      if (state.screen === 'title' || state.screen === 'over') actions.start();
      steer(state, dx, dy);
    });
  }
  document.querySelector('#btn-start')?.addEventListener('click', () => {
    unlockAudio();
    actions.start();
  });
  document.querySelector('#btn-restart')?.addEventListener('click', () => {
    unlockAudio();
    actions.start();
  });
  document.querySelector('#btn-pause')?.addEventListener('click', () => actions.togglePause());
  document.querySelector('#btn-mute')?.addEventListener('click', () => {
    actions.refreshMute(toggleMute());
  });
}
