// render.js - all DOM updates for the game. One clear job: paint the state.

import { chainTrail, requiredLetter } from './chain.js';

// Cache DOM element references.
const els = {};

/**
 * Cache all the DOM elements we need.
 */
function cacheElements() {
  els.titleScreen = document.getElementById('title-screen');
  els.playScreen = document.getElementById('play-screen');
  els.pauseScreen = document.getElementById('pause-screen');
  els.resultsScreen = document.getElementById('results-screen');
  els.timerBar = document.getElementById('timer-bar');
  els.timerText = document.getElementById('timer-text');
  els.scoreValue = document.getElementById('score-value');
  els.comboValue = document.getElementById('combo-value');
  els.chainValue = document.getElementById('chain-value');
  els.wildValue = document.getElementById('wild-value');
  els.hearts = document.querySelectorAll('.heart');
  els.requiredLetter = document.getElementById('required-letter');
  els.typedTiles = document.getElementById('typed-tiles');
  els.chainTrail = document.getElementById('chain-trail');
  els.feedbackLine = document.getElementById('feedback-line');
  els.finalScore = document.getElementById('final-score');
  els.bdWords = document.getElementById('bd-words');
  els.bdCombo = document.getElementById('bd-combo');
  els.bdLoops = document.getElementById('bd-loops');
  els.bdHints = document.getElementById('bd-hints');
  els.stChain = document.getElementById('st-chain');
  els.stWords = document.getElementById('st-words');
  els.stLongest = document.getElementById('st-longest');
}

/**
 * Show one screen and hide the others.
 */
function showScreen(name) {
  els.titleScreen.classList.toggle('hidden', name !== 'title');
  els.playScreen.classList.toggle('hidden', name !== 'play');
  els.pauseScreen.classList.toggle('hidden', name !== 'pause');
  els.resultsScreen.classList.toggle('hidden', name !== 'results');
}

/**
 * Render the HUD (timer, score, combo, hearts, chain, wild).
 */
function renderHud(state) {
  // Timer
  const pct = (state.timeLeft / 90) * 100;
  els.timerBar.style.width = pct + '%';
  els.timerBar.classList.toggle('low', state.timeLeft <= 10);
  els.timerText.textContent = Math.ceil(state.timeLeft);

  // Score
  els.scoreValue.textContent = String(state.score);

  // Combo
  els.comboValue.textContent = 'x' + state.combo;

  // Chain
  els.chainValue.textContent = String(state.chain.length);

  // Wild tiles
  els.wildValue.textContent = String(state.wildTiles);

  // Hearts
  for (let i = 0; i < els.hearts.length; i++) {
    els.hearts[i].classList.toggle('lost', i >= state.lives);
  }

  // Required letter
  const req = requiredLetter(state);
  if (req === null) {
    els.requiredLetter.textContent = '?';
    els.requiredLetter.classList.add('wild');
  } else {
    els.requiredLetter.textContent = req;
    els.requiredLetter.classList.remove('wild');
  }
}

/**
 * Render the typed word as letter tiles.
 */
function renderTyped(typed) {
  els.typedTiles.innerHTML = '';
  for (let i = 0; i < typed.length; i++) {
    const tile = document.createElement('div');
    tile.className = 'letter-tile';
    tile.textContent = typed[i];
    els.typedTiles.appendChild(tile);
  }
}

/**
 * Render the chain trail (last few words).
 */
function renderChain(state) {
  const trail = chainTrail(state, 6);
  els.chainTrail.innerHTML = '';
  for (let i = 0; i < trail.length; i++) {
    const item = trail[i];
    const el = document.createElement('div');
    el.className = 'chain-word';
    if (i === trail.length - 1) el.classList.add('newest');
    if (item.loop) el.classList.add('loop-closed');
    el.textContent = item.word;
    els.chainTrail.appendChild(el);
  }
}

/**
 * Show feedback text with a class for styling.
 */
function showFeedback(text, kind) {
  els.feedbackLine.textContent = text;
  els.feedbackLine.className = '';
  if (kind) els.feedbackLine.classList.add(kind);
}

/**
 * Shake the typed tiles (invalid guess).
 */
function shakeTyped() {
  els.typedTiles.classList.remove('shake');
  els.typedTiles.classList.remove('flash-red');
  void els.typedTiles.offsetWidth; // reflow to restart animation
  els.typedTiles.classList.add('shake');
  els.typedTiles.classList.add('flash-red');
  setTimeout(() => {
    els.typedTiles.classList.remove('shake');
    els.typedTiles.classList.remove('flash-red');
  }, 400);
}

/**
 * Pulse the combo badge.
 */
function pulseCombo() {
  els.comboValue.classList.remove('pulse');
  void els.comboValue.offsetWidth;
  els.comboValue.classList.add('pulse');
}

/**
 * Show the results screen with the round summary.
 */
function renderResults(state) {
  els.finalScore.textContent = String(state.score);
  els.bdWords.textContent = String(state.wordPoints);
  els.bdCombo.textContent = String(state.comboBonus);
  els.bdLoops.textContent = String(state.loopBonus);
  els.bdHints.textContent = String(state.hintsUsed);
  els.stChain.textContent = String(state.bestChain);
  els.stWords.textContent = String(state.chain.length);
  let longest = '';
  for (let i = 0; i < state.chain.length; i++) {
    if (state.chain[i].word.length > longest.length) longest = state.chain[i].word;
  }
  els.stLongest.textContent = longest || '-';
}

export { cacheElements, showScreen, renderHud, renderTyped, renderChain, showFeedback, shakeTyped, pulseCombo, renderResults };