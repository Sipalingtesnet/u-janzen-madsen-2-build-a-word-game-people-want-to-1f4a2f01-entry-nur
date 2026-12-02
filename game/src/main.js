// main.js - boot and the one game loop. Reads input, advances the round, paints the screen.
// Supports ?shot=start|play|end for staged screenshots.

import { createRandom } from './rng.js';
import { randomStartWord } from './words.js';
import { createRound, submitWord, penalize, useHint, useWild, ROUND_SECONDS } from './chain.js';
import { cacheElements, showScreen, renderHud, renderTyped, renderChain, showFeedback, shakeTyped, pulseCombo, renderResults } from './render.js';
import { playTypeTick, playValidChime, playInvalidBuzz, playComboArpeggio, playLoopFanfare, playCountdownBeep, playTickTock, playMenuClick, toggleMute, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');

// Game state
let state = null;
let typed = '';
let screen = 'title';
let paused = false;
let countdown = 0;
let countdownTimer = null;
let lastTick = 0;
let lastTickTock = 0;
let rafId = null;
let lastTime = 0;
let accumulator = 0;
const STEP = 1 / 60;

// Buttons
const startBtn = document.getElementById('start-btn');
const hintBtn = document.getElementById('hint-btn');
const wildBtn = document.getElementById('wild-btn');
const pauseBtn = document.getElementById('pause-btn');
const muteBtn = document.getElementById('mute-btn');
const resumeBtn = document.getElementById('resume-btn');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');

/**
 * Announce a message to screen readers.
 */
function announce(msg) {
  status.textContent = msg;
}

/**
 * Start a new round.
 */
function startRound() {
  const random = createRandom(seed);
  const startWord = randomStartWord(random);
  state = createRound(random, startWord);
  typed = '';
  paused = false;
  screen = 'play';
  countdown = 3;
  showScreen('play');
  renderHud(state);
  renderTyped('');
  renderChain(state);
  showFeedback('Get ready...', '');
  announce('Round starting. 3, 2, 1, GO!');

  // Countdown
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    countdown--;
    if (countdown > 0) {
      playCountdownBeep(false);
      showFeedback('Starting in ' + countdown + '...', '');
    } else if (countdown === 0) {
      playCountdownBeep(true);
      showFeedback('GO!', 'good');
      clearInterval(countdownTimer);
      countdownTimer = null;
      lastTime = performance.now();
      accumulator = 0;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(frame);
    }
  }, 800);
}

/**
 * End the round and show results.
 */
function endRound() {
  screen = 'results';
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  renderResults(state);
  showScreen('results');
  announce('Round over. Final score ' + state.score + '.');
}

/**
 * Handle a submitted word.
 */
function handleSubmit() {
  if (typed.length < 3) {
    showFeedback('Too short (3+ letters)', 'bad');
    shakeTyped();
    playInvalidBuzz();
    return;
  }
  const result = submitWord(state, typed);
  if (result.ok) {
    typed = '';
    renderTyped('');
    renderChain(state);
    renderHud(state);
    if (result.loop) {
      showFeedback(result.feedback, 'loop');
      playLoopFanfare();
      showLoopRing();
    } else {
      showFeedback(result.feedback, 'good');
      playValidChime();
    }
    if (state.comboCount % 3 === 0 && state.combo > 1) {
      pulseCombo();
      playComboArpeggio();
    }
    if (state.over) {
      endRound();
    }
  } else {
    showFeedback(result.feedback, 'bad');
    shakeTyped();
    penalize(state);
    renderHud(state);
    playInvalidBuzz();
    typed = '';
    renderTyped('');
    if (state.over) {
      endRound();
    }
  }
}

/**
 * Show the golden loop ring animation.
 */
function showLoopRing() {
  const ring = document.createElement('div');
  ring.id = 'loop-ring';
  ring.innerHTML = '<div class="ring"></div>';
  document.body.appendChild(ring);
  requestAnimationFrame(() => {
    ring.classList.add('active');
  });
  setTimeout(() => {
    ring.remove();
  }, 900);
}

/**
 * Handle a key press.
 */
function handleKey(e) {
  if (screen === 'title') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      playMenuClick();
      startRound();
    }
    return;
  }

  if (screen === 'results') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      playMenuClick();
      startRound();
    }
    return;
  }

  if (screen === 'pause') {
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      e.preventDefault();
      resumeGame();
    }
    return;
  }

  if (screen !== 'play') return;

  // Handle countdown - ignore input during countdown
  if (countdownTimer) return;

  if (e.key === 'Enter') {
    e.preventDefault();
    handleSubmit();
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    if (typed.length > 0) {
      typed = typed.slice(0, -1);
      renderTyped(typed);
      playTypeTick();
    }
    return;
  }

  if ((e.key === 'h' || e.key === 'H') && e.ctrlKey) {
    e.preventDefault();
    const result = useHint(state);
    showFeedback(result.feedback, result.ok ? 'good' : 'bad');
    renderHud(state);
    if (result.ok) playMenuClick();
    return;
  }

  if ((e.key === 'w' || e.key === 'W') && e.ctrlKey) {
    e.preventDefault();
    const result = useWild(state);
    showFeedback(result.feedback, result.ok ? 'good' : 'bad');
    renderHud(state);
    if (result.ok) playMenuClick();
    return;
  }

  if ((e.key === 'p' || e.key === 'P') && e.ctrlKey) {
    e.preventDefault();
    pauseGame();
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    pauseGame();
    return;
  }

  // Restart only when no word is being typed
  if ((e.key === 'r' || e.key === 'R') && e.ctrlKey) {
    e.preventDefault();
    startRound();
    return;
  }

  // Letter keys
  if (/^[a-zA-Z]$/.test(e.key)) {
    const ch = e.key.toUpperCase();
    if (typed.length < 12) {
      typed += ch;
      renderTyped(typed);
      playTypeTick();
    }
  }
}

/**
 * Pause the game.
 */
function pauseGame() {
  if (screen !== 'play' || countdownTimer) return;
  paused = true;
  screen = 'pause';
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  showScreen('pause');
  announce('Paused.');
}

/**
 * Resume the game.
 */
function resumeGame() {
  if (screen !== 'pause') return;
  paused = false;
  screen = 'play';
  showScreen('play');
  lastTime = performance.now();
  accumulator = 0;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(frame);
  announce('Resumed.');
}

/**
 * The main game frame loop.
 */
function frame(now) {
  if (screen !== 'play' || countdownTimer) return;
  rafId = requestAnimationFrame(frame);

  const dt = Math.min((now - lastTime) / 1000, 0.25);
  lastTime = now;

  // Timer
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.over = true;
    endRound();
    return;
  }

  // Tick-tock in the last 10 seconds
  if (state.timeLeft <= 10) {
    const tick = Math.floor(state.timeLeft * 2);
    if (tick !== lastTickTock) {
      lastTickTock = tick;
      playTickTock();
    }
  }

  renderHud(state);
}

/**
 * Wire up all the buttons.
 */
function wireButtons() {
  startBtn.addEventListener('click', () => {
    playMenuClick();
    startRound();
  });
  hintBtn.addEventListener('click', () => {
    if (screen !== 'play' || countdownTimer) return;
    const result = useHint(state);
    showFeedback(result.feedback, result.ok ? 'good' : 'bad');
    renderHud(state);
    if (result.ok) playMenuClick();
  });
  wildBtn.addEventListener('click', () => {
    if (screen !== 'play' || countdownTimer) return;
    const result = useWild(state);
    showFeedback(result.feedback, result.ok ? 'good' : 'bad');
    renderHud(state);
    if (result.ok) playMenuClick();
  });
  pauseBtn.addEventListener('click', () => {
    playMenuClick();
    pauseGame();
  });
  muteBtn.addEventListener('click', () => {
    const muted = toggleMute();
    muteBtn.textContent = muted ? 'MUTE' : 'MUTE';
  });
  resumeBtn.addEventListener('click', () => {
    playMenuClick();
    resumeGame();
  });
  restartBtn.addEventListener('click', () => {
    playMenuClick();
    startRound();
  });
  playAgainBtn.addEventListener('click', () => {
    playMenuClick();
    startRound();
  });
}

/**
 * Boot the game.
 */
function boot() {
  cacheElements();
  wireButtons();
  document.addEventListener('keydown', handleKey);

  if (shot) {
    stageShot(shot, seed);
    return;
  }

  showScreen('title');
  announce('Letter Loop. Press Enter or click START to play.');
}

boot();