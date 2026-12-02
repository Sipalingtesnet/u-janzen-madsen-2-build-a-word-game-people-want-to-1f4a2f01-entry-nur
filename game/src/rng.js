// rng.js - seeded pseudo-random generator (mulberry32).
function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randomInt(random, n) {
  return Math.floor(random() * n);
}
function pickOne(random, array) {
  return array[randomInt(random, array.length)];
}
function shuffle(random, array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = randomInt(random, i + 1);
    const tmp = array[i];
    array[i] = array[j];
    array[j] = tmp;
  }
  return array;
}
export { createRandom, randomInt, pickOne, shuffle };