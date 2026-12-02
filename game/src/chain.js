// chain.js - the core chain-word game logic: scoring, combo, lives, wild tiles,
// loop bonus, and the chain trail. Pure logic, no DOM.

import { isWord, randomWordStartingWith } from './words.js';

const ROUND_SECONDS = 90;
const START_LIVES = 3;
const MAX_WILD_TILES = 2;
const WILD_EVERY = 5;
const LOOP_BONUS = 25;
const HINT_COST = 10;
const MAX_HINTS = 3;
const RARE_LETTERS = { J: 5, Q: 5, X: 5, Z: 5 };
const BONUS_LETTERS = { K: 2, V: 2, W: 2, Y: 2 };

/**
 * Create a fresh round state.
 */
function createRound(random, startWord) {
  return {
    startWord: startWord || 'ORBIT',
    chain: [],
    used: new Set(),
    score: 0,
    wordPoints: 0,
    comboBonus: 0,
    loopBonus: 0,
    hintsUsed: 0,
    combo: 1,
    comboCount: 0,
    bestChain: 0,
    lives: START_LIVES,
    wildTiles: 0,
    wildActive: false,
    timeLeft: ROUND_SECONDS,
    over: false,
    random: random,
  };
}

/**
 * The letter the next word must start with. When a wild tile is active, any letter works.
 */
function requiredLetter(state) {
  if (state.wildActive) return null;
  if (state.chain.length === 0) return state.startWord[0];
  const last = state.chain[state.chain.length - 1].word;
  return last[last.length - 1];
}

/**
 * Score a word: length + rare-letter bonus, times the combo multiplier.
 */
function wordScore(word, combo) {
  let base = word.length;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (RARE_LETTERS[ch]) base += RARE_LETTERS[ch];
    else if (BONUS_LETTERS[ch]) base += BONUS_LETTERS[ch];
  }
  return base * combo;
}

/**
 * Attempt to submit a word. Returns { ok, feedback, points, loop }.
 */
function submitWord(state, word) {
  const up = word.toUpperCase();
  const req = requiredLetter(state);

  // Check word length.
  if (up.length < 3) {
    return { ok: false, feedback: 'Too short (3+ letters)' };
  }

  // Check it's a real word.
  if (!isWord(up)) {
    return { ok: false, feedback: 'Not a word' };
  }

  // Check it starts with the required letter (unless wild is active).
  if (req !== null && up[0] !== req) {
    return { ok: false, feedback: 'Must start with ' + req };
  }

  // Check it hasn't been played already.
  if (state.used.has(up)) {
    return { ok: false, feedback: 'Already played' };
  }

  // Valid word!
  const points = wordScore(up, state.combo);
  const isLoop = up[up.length - 1] === state.startWord[0];
  const loopPts = isLoop ? LOOP_BONUS : 0;

  state.chain.push({ word: up, points: points + loopPts, loop: isLoop });
  state.used.add(up);
  state.score += points + loopPts;
  state.wordPoints += points;
  if (isLoop) state.loopBonus += LOOP_BONUS;
  state.comboCount++;
  if (state.comboCount >= 3) {
    state.combo = Math.min(3, state.combo);
    if (state.comboCount % 3 === 0 && state.combo < 3) {
      state.combo++;
      state.comboBonus += points;
    }
  }
  if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;

  // Wild tile every 5 links.
  if (state.chain.length % WILD_EVERY === 0 && state.wildTiles < MAX_WILD_TILES) {
    state.wildTiles++;
  }

  // Wild tile is consumed when used.
  if (state.wildActive) {
    state.wildActive = false;
  }

  let feedback = '+' + (points + loopPts) + '  ' + up;
  if (isLoop) {
    feedback = 'LOOP CLOSED +' + (points + loopPts) + '!';
  } else {
    const next = up[up.length - 1];
    feedback = '+' + (points + loopPts) + '  ' + up + ' -> next letter ' + next;
  }

  return { ok: true, feedback: feedback, points: points + loopPts, loop: isLoop };
}

/**
 * Handle an invalid guess: lose a heart, break the combo.
 */
function penalize(state) {
  state.lives--;
  state.combo = 1;
  state.comboCount = 0;
  state.wildActive = false;
  if (state.lives <= 0) {
    state.over = true;
  }
}

/**
 * Use a hint: costs 10 points, shows a valid next word.
 */
function useHint(state) {
  if (state.hintsUsed >= MAX_HINTS) {
    return { ok: false, feedback: 'No hints left' };
  }
  if (state.score < HINT_COST) {
    return { ok: false, feedback: 'Need 10 points for a hint' };
  }
  const req = requiredLetter(state);
  const candidates = req === null
    ? ['ABLE', 'BEAR', 'CARE', 'DARE', 'EACH', 'FARE', 'GATE', 'HARE', 'IDEA', 'JOKE']
    : null;
  let hintWord = null;
  if (candidates !== null) {
    hintWord = candidates[Math.floor(state.random() * candidates.length)];
  } else {
    hintWord = randomWordStartingWith(state.random, req);
  }
  if (hintWord === null) {
    return { ok: false, feedback: 'No words for that letter' };
  }
  state.hintsUsed++;
  state.score -= HINT_COST;
  return { ok: true, feedback: 'Hint: ' + hintWord, word: hintWord };
}

/**
 * Use a wild tile: the next word can start with any letter.
 */
function useWild(state) {
  if (state.wildTiles <= 0) {
    return { ok: false, feedback: 'No wild tiles' };
  }
  state.wildTiles--;
  state.wildActive = true;
  return { ok: true, feedback: 'Wild tile active! Any letter works.' };
}

/**
 * The last few words for the chain trail display.
 */
function chainTrail(state, count) {
  const n = count || 6;
  return state.chain.slice(-n);
}

export {
  createRound, requiredLetter, submitWord, penalize, useHint, useWild,
  chainTrail, wordScore, ROUND_SECONDS, START_LIVES, MAX_WILD_TILES,
  WILD_EVERY, LOOP_BONUS, HINT_COST, MAX_HINTS
};