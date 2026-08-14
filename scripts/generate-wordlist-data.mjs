// Per-letter data for the programmatic word-list pages
// (T1: "5 letter words starting with [X]").
//
// For each letter A–Z it computes, over the existing 5-letter word lists:
//   n        — count of valid 5-letter words starting with the letter
//   m        — count of those that are answer-eligible (can be a daily answer)
//   openers  — top 3 answer words starting with the letter, ranked by how many
//              possibilities they eliminate across the full answer pool
//   vowels   — distribution of words by vowel count (1/2/3+)
//   endings  — top 5 ending letters among the valid words
//   words    — every valid word starting with the letter, A–Z, flagged a=isAnswer
//
// Run:    node scripts/generate-wordlist-data.mjs
// Input:  src/data/answers.json + src/data/valid-guesses.json
// Output: src/data/wordlist-starting.json

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { isDisplayBlocked } from './_blocklist.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const LEN = 5;

const ANSWERS = JSON.parse(
  readFileSync(join(ROOT, 'src/data/answers.json'), 'utf8')
).map((w) => w.toUpperCase());

const VALID_EXTRA = JSON.parse(
  readFileSync(join(ROOT, 'src/data/valid-guesses.json'), 'utf8')
).map((w) => w.toUpperCase());

// The full set of acceptable 5-letter guesses = valid-guesses ∪ answers,
// minus the words we will not print on an ad-bearing page. They stay in
// valid-guesses.json, so the game still accepts them — see scripts/_blocklist.mjs.
const ANSWER_SET = new Set(ANSWERS);
const VALID = Array.from(new Set([...VALID_EXTRA, ...ANSWERS]))
  .filter((w) => !isDisplayBlocked(w))
  .sort();
const N_ANSWERS = ANSWERS.length;

// --- evaluateGuess (mirrors src/lib/evaluate.ts) ---
function evalString(guess, answer) {
  const result = new Array(LEN).fill(0); // 2=correct, 1=present, 0=absent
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

// elimination % of a guess across the full answer pool
function eliminationPct(guess) {
  const buckets = Object.create(null);
  for (let j = 0; j < N_ANSWERS; j++) {
    const pat = evalString(guess, ANSWERS[j]);
    buckets[pat] = (buckets[pat] || 0) + 1;
  }
  let sumSq = 0;
  for (const k in buckets) sumSq += buckets[k] * buckets[k];
  const avgRemaining = sumSq / N_ANSWERS;
  return 100 * (N_ANSWERS - avgRemaining) / N_ANSWERS;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const t0 = Date.now();
const letters = {};

for (const L of LETTERS) {
  const validForLetter = VALID.filter((w) => w[0] === L);
  const answersForLetter = validForLetter.filter((w) => ANSWER_SET.has(w));

  // openers: rank answer-eligible words by elimination across full pool, top 3
  const openers = answersForLetter
    .map((w) => ({ w, pct: +eliminationPct(w).toFixed(1) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  // vowel-count distribution
  const vowels = { 1: 0, 2: 0, 3: 0 };
  for (const w of validForLetter) {
    const v = vowelCount(w);
    if (v <= 1) vowels[1]++;
    else if (v === 2) vowels[2]++;
    else vowels[3]++;
  }

  // top ending letters
  const endCount = Object.create(null);
  for (const w of validForLetter) {
    const e = w[LEN - 1];
    endCount[e] = (endCount[e] || 0) + 1;
  }
  const endings = Object.entries(endCount)
    .map(([l, count]) => ({ l, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  letters[L.toLowerCase()] = {
    n: validForLetter.length,
    m: answersForLetter.length,
    openers,
    vowels,
    endings,
    words: validForLetter.map((w) => ({ w, a: ANSWER_SET.has(w) })),
  };

  console.log(
    `  ${L}: n=${validForLetter.length} m=${answersForLetter.length} ` +
      `top=${openers.map((o) => o.w).join(',') || '—'} ` +
      `(${Math.round((Date.now() - t0) / 1000)}s)`
  );
}

const out = {
  generatedAt: new Date().toISOString(),
  poolAnswers: N_ANSWERS,
  poolValid: VALID.length,
  letters,
};

writeFileSync(
  join(ROOT, 'src/data/wordlist-starting.json'),
  JSON.stringify(out),
  'utf8'
);

// === Ending-in data (T2) — keyed on the LAST letter, grouped by penultimate ===
// Global ending-frequency ranking, so each page can state where its ending ranks.
const endFreq = Object.create(null);
for (const w of VALID) {
  const e = w[LEN - 1];
  endFreq[e] = (endFreq[e] || 0) + 1;
}
const endRanking = Object.entries(endFreq)
  .map(([l, count]) => ({ l: l.toLowerCase(), count }))
  .sort((a, b) => b.count - a.count);
const rankOf = {};
endRanking.forEach((e, i) => (rankOf[e.l] = i + 1));

const lettersEnd = {};
for (const L of LETTERS) {
  const validForLetter = VALID.filter((w) => w[LEN - 1] === L);
  const answersForLetter = validForLetter.filter((w) => ANSWER_SET.has(w));

  const openers = answersForLetter
    .map((w) => ({ w, pct: +eliminationPct(w).toFixed(1) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const vowels = { 1: 0, 2: 0, 3: 0 };
  for (const w of validForLetter) {
    const v = vowelCount(w);
    if (v <= 1) vowels[1]++;
    else if (v === 2) vowels[2]++;
    else vowels[3]++;
  }

  // top penultimate (4th) letters — the ending-page analogue of T1's groups
  const penCount = Object.create(null);
  for (const w of validForLetter) {
    const p = w[LEN - 2];
    penCount[p] = (penCount[p] || 0) + 1;
  }
  const penults = Object.entries(penCount)
    .map(([l, count]) => ({ l, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  lettersEnd[L.toLowerCase()] = {
    n: validForLetter.length,
    m: answersForLetter.length,
    rank: rankOf[L.toLowerCase()],
    openers,
    vowels,
    penults,
    words: validForLetter.map((w) => ({ w, a: ANSWER_SET.has(w) })),
  };

  console.log(
    `  …${L}: end n=${validForLetter.length} m=${answersForLetter.length} rank=${rankOf[L.toLowerCase()]}`
  );
}

writeFileSync(
  join(ROOT, 'src/data/wordlist-ending.json'),
  JSON.stringify({
    generatedAt: new Date().toISOString(),
    poolAnswers: N_ANSWERS,
    poolValid: VALID.length,
    endingRanking: endRanking,
    letters: lettersEnd,
  }),
  'utf8'
);

// === Contains data (T3) — every word that CONTAINS the letter, any position ===
// The "yellow tile" cluster: you know a letter is in the word but not where.
// Unique per-letter assets: position-frequency distribution + double-letter count.
const lettersWith = {};
for (const L of LETTERS) {
  const validForLetter = VALID.filter((w) => w.includes(L));
  const answersForLetter = validForLetter.filter((w) => ANSWER_SET.has(w));

  // openers: best answer-eligible words containing L, by elimination, top 3
  const openers = answersForLetter
    .map((w) => ({ w, pct: +eliminationPct(w).toFixed(1) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const vowels = { 1: 0, 2: 0, 3: 0 };
  for (const w of validForLetter) {
    const v = vowelCount(w);
    if (v <= 1) vowels[1]++;
    else if (v === 2) vowels[2]++;
    else vowels[3]++;
  }

  // position-frequency distribution — counts each occurrence, so a word with
  // the letter twice (e.g. ALARM for A) contributes to two positions. The sum
  // can exceed the word count; doubles below quantifies that overlap.
  const posDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let doubles = 0;
  for (const w of validForLetter) {
    let count = 0;
    for (let i = 0; i < LEN; i++) {
      if (w[i] === L) {
        posDist[i + 1]++;
        count++;
      }
    }
    if (count >= 2) doubles++;
  }

  lettersWith[L.toLowerCase()] = {
    n: validForLetter.length,
    m: answersForLetter.length,
    openers,
    vowels,
    posDist,
    doubles,
    words: validForLetter.map((w) => ({ w, a: ANSWER_SET.has(w) })),
  };

  console.log(
    `  ·${L}: with n=${validForLetter.length} m=${answersForLetter.length} ` +
      `doubles=${doubles}`
  );
}

writeFileSync(
  join(ROOT, 'src/data/wordlist-contains.json'),
  JSON.stringify({
    generatedAt: new Date().toISOString(),
    poolAnswers: N_ANSWERS,
    poolValid: VALID.length,
    letters: lettersWith,
  }),
  'utf8'
);

console.log(
  `\nDone in ${Math.round((Date.now() - t0) / 1000)}s — ` +
    `${VALID.length} valid words, ${N_ANSWERS} answers across 26 letters ` +
    `(starting + ending + contains).`
);
