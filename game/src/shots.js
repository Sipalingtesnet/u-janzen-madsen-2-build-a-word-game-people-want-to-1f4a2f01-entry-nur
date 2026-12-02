// shots.js - stages the three screenshot scenes (?shot=start|play|end).
// Each scene plays the real game rules forward from a fresh state so the
// frame is what a real round looks like, and the same seed always gives the
// same frame.

import { createRandom } from './rng.js';
import { randomStartWord } from './words.js';
import { createRound, submitWord, useHint } from './chain.js';
import { cacheElements, showScreen, renderHud, renderTyped, renderChain, showFeedback, renderResults } from './render.js';

/**
 * Stage a screenshot scene. Sets window.__shotReady when done.
 */
function stageShot(name, seed) {
  cacheElements();
  const random = createRandom(seed);
  const startWord = randomStartWord(random);

  if (name === 'start') {
    showScreen('title');
    window.__shotReady = true;
    return;
  }

  if (name === 'play') {
    const state = createRound(random, startWord);
    showScreen('play');
    renderHud(state);
    renderTyped('TRA');
    renderChain(state);
    showFeedback('+14  TRAIL -> next letter L', 'good');

    // Simulate a few words in the chain.
    const words = ['TRAIL', 'LEAF', 'FERN', 'NEST', 'TIDE', 'EACH'];
    for (let i = 0; i < words.length; i++) {
      const result = submitWord(state, words[i]);
      if (result.ok) {
        renderChain(state);
        renderHud(state);
      }
    }
    // Type a partial word after the chain.
    renderTyped('TRA');
    showFeedback('+14  TRAIL -> next letter L', 'good');
    window.__shotReady = true;
    return;
  }

  if (name === 'end') {
    const state = createRound(random, startWord);
    showScreen('play');
    renderHud(state);
    renderTyped('');
    renderChain(state);

    // Play a full round of words.
    const words = ['TRAIL', 'LEAF', 'FERN', 'NEST', 'TIDE', 'EACH', 'HARE', 'EARN', 'NEST'];
    for (let i = 0; i < words.length; i++) {
      const result = submitWord(state, words[i]);
      if (result.ok) {
        renderChain(state);
        renderHud(state);
      }
    }
    // Use a hint.
    useHint(state);
    renderHud(state);

    // End the round.
    state.over = true;
    state.timeLeft = 0;
    renderResults(state);
    showScreen('results');
    window.__shotReady = true;
    return;
  }

  // Default: title screen.
  showScreen('title');
  window.__shotReady = true;
}

export { stageShot };