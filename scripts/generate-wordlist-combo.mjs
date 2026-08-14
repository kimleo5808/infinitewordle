// Per-(start,end) data for the combination word-list pages
// (T4: "5 letter words starting with [X] and ending in [Y]").
//
// For each viable (start, end) pair it computes, over the existing 5-letter
// word lists:
//   n        — count of valid 5-letter words that start with X and end with Y
//   m        — count of those that are answer-eligible (can be a daily answer)
//   openers  — top 3 answer words in the set, ranked by how many possibilities
//              they eliminate across the full answer pool
//   vowels   — distribution of words by vowel count (1/2/3+)
//   seconds  — frequency of the 2nd letter (the variable slot right after the
//              fixed start); this is the axis the explorer groups by
//   words    — every valid word in the set, A–Z, flagged a=isAnswer
//
// Pruning: only pairs with n >= MIN_WORDS get a page. Thinner pairs would be
// thin content, so they are folded into the hub instead.
//
// Run:    node scripts/generate-wordlist-combo.mjs
// Input:  src/data/answers.json + src/data/valid-guesses.json
// Output: src/data/wordlist-combo.json

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { isDisplayBlocked } from './_blocklist.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const LEN = 5;
const MIN_WORDS = 8; // pruning floor — fewer than this and the pair has no page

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

// --- evaluateGuess (mirrors src/lib/evaluate.ts) ---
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

// memoised elimination % across the full answer pool (same value regardless of
// which start/end subset the word belongs to, so cache it)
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
  const avgRemaining = sumSq / N_ANSWERS;
  const pct = 100 * (N_ANSWERS - avgRemaining) / N_ANSWERS;
  elimCache.set(guess, pct);
  return pct;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const t0 = Date.now();
const combos = {};
let pageCount = 0;

for (const S of LETTERS) {
  const startSet = VALID.filter((w) => w[0] === S);
  if (startSet.length === 0) continue;
  for (const E of LETTERS) {
    const set = startSet.filter((w) => w[LEN - 1] === E);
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

    // 2nd-letter frequency — the variable slot right after the fixed start,
    // and the axis the explorer groups by
    const secCount = Object.create(null);
    for (const w of set) {
      const c = w[1];
      secCount[c] = (secCount[c] || 0) + 1;
    }
    const seconds = Object.entries(secCount)
      .map(([l, count]) => ({ l, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    combos[`${S.toLowerCase()}-${E.toLowerCase()}`] = {
      start: S.toLowerCase(),
      end: E.toLowerCase(),
      n: set.length,
      m: answersForSet.length,
      openers,
      vowels,
      seconds,
      words: set.map((w) => ({ w, a: ANSWER_SET.has(w) })),
    };
    pageCount++;
  }
  console.log(`  ${S}: ${Object.keys(combos).filter((k) => k[0] === S.toLowerCase()).length} endings kept (${Math.round((Date.now() - t0) / 1000)}s)`);
}

writeFileSync(
  join(ROOT, 'src/data/wordlist-combo.json'),
  JSON.stringify({
    generatedAt: new Date().toISOString(),
    poolAnswers: N_ANSWERS,
    poolValid: VALID.length,
    minWords: MIN_WORDS,
    combos,
  }),
  'utf8'
);

console.log(
  `\nDone in ${Math.round((Date.now() - t0) / 1000)}s — ` +
    `${pageCount} (start,end) pairs with >= ${MIN_WORDS} words across ${VALID.length} valid / ${N_ANSWERS} answers.`
);
