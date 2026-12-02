// Spell Snake: tiny WebAudio bleeps, synthesized in code — no sound files, no network.
// The game is silent until the first key press or click (browsers demand a gesture).
let audioContext = null;
let muted = false;

function context() {
  if (audioContext === null) {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return null;
    audioContext = new Audio();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** Call from any gesture so later bleeps are allowed to play. */
export function unlockAudio() {
  context();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function blip(frequency, durationMs, type = 'sine', gainValue = 0.12) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + durationMs / 1000);
}

function twoNotes(first, second, durationMs = 90) {
  blip(first, durationMs);
  window.setTimeout(() => blip(second, durationMs), durationMs);
}

/** A soft click for buttons and the on-screen pad. */
export function playClick() {
  blip(520, 50, 'triangle', 0.07);
}

/** One sound per world event, so every move answers back. */
export function playEvent(event) {
  if (event === 'ate') twoNotes(660, 880);
  else if (event === 'wrong') blip(160, 220, 'sawtooth', 0.1);
  else if (event === 'word') [523, 659, 784, 1047].forEach((note, index) => {
    window.setTimeout(() => blip(note, 120), index * 100);
  });
  else if (event === 'crash' || event === 'timeout') blip(120, 300, 'sawtooth', 0.12);
  else if (event === 'over') [392, 330, 262, 196].forEach((note, index) => {
    window.setTimeout(() => blip(note, 180), index * 160);
  });
}
