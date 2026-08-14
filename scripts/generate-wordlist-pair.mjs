// Per-pair data for the two-letter combination word-list pages
// (T5: "5 letter words with [X] and [Y]", any position).
//
// This is the "two yellow tiles" scenario: you know both letters are in the
// word but not where. For each unordered pair {X, Y} (X < Y) it computes, over
// the existing 5-letter word lists:
//   n        — count of valid 5-letter words containing BOTH X and Y
//   m        — count of those that are answer-eligible
//   openers  — top 3 answer words (containing both), by elimination across pool
//   vowels   — distribution of words by vowel count (1/2/3+)
//   posX     — position frequency (slots 1-5) of X across the set
//   posY     — position frequency (slots 1-5) of Y across the set
//              (counts each occurrence, so a double letter contributes twice)
//   words    — every valid word in the set, A-Z, flagged a=isAnswer
//
// Pruning: only pairs with n >= MIN_WORDS get a page.
//
// Run:    node scripts/generate-wordlist-pair.mjs
// Input:  src/data/answers.json + src/data/valid-guesses.json
// Output: src/data/wordlist-pair.json

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { isDisplayBlocked } from './_blocklist.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const LEN = 5;
const MIN_WORDS = 8;

const ANSWERS = JSON.parse(
  readFileSync(join(ROOT, 'src/data/answers.json'), 'utf8')
).map((w) => w.toUpperCase());

const VALID_EXTRA = JSON.parse(
  readFileSync(join(ROOT, 'src/data/valid-guesses.json'), 'utf8')
).map((w) => w.toUpperCase());

const ANSWER_SET = new Set(ANSWERS);
// Words barred from display are filtered out here; they remain in
// valid-guesses.json so the game still accepts them. See _blocklist.mjs.
const VALID = Array.from(new Set([...VALID_EXTRA, ...ANSWERS]))
  .filter((w) => !isDisplayBlocked(w))
  .sort();
const N_ANSWERS = ANSWERS.length;

function evalString(guess, answer) {
  const result = new Array(LEN).fill(0);
  const remaining = answer.split('');
  for (let i = 0; i < LEN; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 2;
      remaining[i] = null;
    }
  }
  for (let i = 0; i < LEN; i++) {
    if (result[i] === 2) continue;
    const idx = remaining.indexOf(guess[i]);
    if (idx !== -1) {
      result[i] = 1;
      remaining[idx] = null;
    }
  }
  return result.join('');
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
function vowelCount(w) {
  let c = 0;
  for (const ch of w) if (VOWELS.has(ch)) c++;
  return c;
}

const elimCache = new Map();
function eliminationPct(guess) {
  const hit = elimCache.get(guess);
  if (hit !== undefined) return hit;
  const buckets = Object.create(null);
  for (let j = 0; j < N_ANSWERS; j++) {
    const pat = evalString(guess, ANSWERS[j]);
    buckets[pat] = (buckets[pat] || 0) + 1;
  }
  let sumSq = 0;
  for (const k in buckets) sumSq += buckets[k] * buckets[k];
  const pct = (100 * (N_ANSWERS - sumSq / N_ANSWERS)) / N_ANSWERS;
  elimCache.set(guess, pct);
  return pct;
}

function posFreq(set, L) {
  const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const w of set) {
    for (let i = 0; i < LEN; i++) if (w[i] === L) dist[i + 1]++;
  }
  return dist;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const t0 = Date.now();
const pairs = {};
let pageCount = 0;

for (let i = 0; i < 26; i++) {
  for (let j = i + 1; j < 26; j++) {
    const X = LETTERS[i];
    const Y = LETTERS[j];
    const set = VALID.filter((w) => w.includes(X) && w.includes(Y));
    if (set.length < MIN_WORDS) continue;

    const answersForSet = set.filter((w) => ANSWER_SET.has(w));
    const openers = answersForSet
      .map((w) => ({ w, pct: +eliminationPct(w).toFixed(1) }))
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3);

    const vowels = { 1: 0, 2: 0, 3: 0 };
    for (const w of set) {
      const v = vowelCount(w);
      if (v <= 1) vowels[1]++;
      else if (v === 2) vowels[2]++;
      else vowels[3]++;
    }

    pairs[`${X.toLowerCase()}-${Y.toLowerCase()}`] = {
      x: X.toLowerCase(),
      y: Y.toLowerCase(),
      n: set.length,
      m: answersForSet.length,
      openers,
      vowels,
      posX: posFreq(set, X),
      posY: posFreq(set, Y),
      words: set.map((w) => ({ w, a: ANSWER_SET.has(w) })),
    };
    pageCount++;
  }
  console.log(`  ${LETTERS[i]}: cumulative ${pageCount} pairs (${Math.round((Date.now() - t0) / 1000)}s)`);
}

writeFileSync(
  join(ROOT, 'src/data/wordlist-pair.json'),
  JSON.stringify({
    generatedAt: new Date().toISOString(),
    poolAnswers: N_ANSWERS,
    poolValid: VALID.length,
    minWords: MIN_WORDS,
    pairs,
  }),
  'utf8'
);

console.log(
  `\nDone in ${Math.round((Date.now() - t0) / 1000)}s — ` +
    `${pageCount} letter pairs with >= ${MIN_WORDS} words.`
);
