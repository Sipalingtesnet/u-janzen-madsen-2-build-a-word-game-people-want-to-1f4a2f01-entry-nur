// audio.js - WebAudio synth for all game sounds. No audio files, no network.
// Uses the WebAudio API to generate tones programmatically.

let audioCtx = null;
let muted = false;

/**
 * Lazily create the AudioContext (browsers require a user gesture first).
 */
function ensureCtx() {
  if (audioCtx === null) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a single tone with an envelope.
 */
function tone(freq, duration, type, volume, when) {
  const ctx = ensureCtx();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume || 0.15, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/**
 * A short click for typing a letter.
 */
function playTypeTick() {
  tone(880, 0.04, 'square', 0.05);
}

/**
 * A pleasant chime for a valid word.
 */
function playValidChime() {
  tone(523.25, 0.12, 'sine', 0.15);
  tone(659.25, 0.12, 'sine', 0.12, 0.06);
  tone(783.99, 0.18, 'sine', 0.12, 0.12);
}

/**
 * A low buzz for an invalid word.
 */
function playInvalidBuzz() {
  tone(160, 0.25, 'sawtooth', 0.12);
  tone(120, 0.3, 'sawtooth', 0.1, 0.08);
}

/**
 * A rising arpeggio when the combo multiplier goes up.
 */
function playComboArpeggio() {
  tone(440, 0.1, 'triangle', 0.12);
  tone(554.37, 0.1, 'triangle', 0.12, 0.08);
  tone(659.25, 0.1, 'triangle', 0.12, 0.16);
  tone(880, 0.2, 'triangle', 0.14, 0.24);
}

/**
 * A golden fanfare when a loop is closed.
 */
function playLoopFanfare() {
  tone(523.25, 0.15, 'sine', 0.16);
  tone(659.25, 0.15, 'sine', 0.16, 0.1);
  tone(783.99, 0.15, 'sine', 0.16, 0.2);
  tone(1046.5, 0.3, 'sine', 0.18, 0.3);
  tone(1318.5, 0.4, 'sine', 0.14, 0.4);
}

/**
 * A countdown beep (short for 3-2-1, longer for GO).
 */
function playCountdownBeep(isGo) {
  if (isGo) {
    tone(880, 0.4, 'sine', 0.18);
  } else {
    tone(440, 0.15, 'sine', 0.14);
  }
}

/**
 * A tick-tock sound for the last 10 seconds.
 */
function playTickTock() {
  tone(600, 0.03, 'square', 0.06);
}

/**
 * A soft click for menu buttons.
 */
function playMenuClick() {
  tone(700, 0.06, 'sine', 0.08);
}

/**
 * Toggle mute state.
 */
function toggleMute() {
  muted = !muted;
  return muted;
}

/**
 * Whether audio is currently muted.
 */
function isMuted() {
  return muted;
}

export { playTypeTick, playValidChime, playInvalidBuzz, playComboArpeggio, playLoopFanfare, playCountdownBeep, playTickTock, playMenuClick, toggleMute, isMuted };