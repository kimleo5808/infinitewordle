// Starter-word analysis for Infinite Wordle.
// Produces the "Top 10 Best Starter Words" unique-asset dataset
// referenced by SEO_CONTENT_PLAN.md §3 Section 4.
//
// Run:  node scripts/starter-word-analysis.mjs          (5-letter, default)
//       node scripts/starter-word-analysis.mjs 6        (6-letter variant)
// Input:  src/data/answers.json (len 5) or answers-<N>.json (other lengths)
// Output: src/data/starter-words.json or starter-words-<N>.json

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const LEN = parseInt(process.argv[2] || '5', 10);
const ANSWERS_FILE = LEN === 5 ? 'answers.json' : `answers-${LEN}.json`;
const OUT_FILE = LEN === 5 ? 'starter-words.json' : `starter-words-${LEN}.json`;

const ANSWERS = JSON.parse(
  readFileSync(join(ROOT, 'src/data', ANSWERS_FILE), 'utf8')
).map((w) => w.toUpperCase());

const N = ANSWERS.length;

// --- 1. Letter frequency across the answer pool ---
const letterCount = Object.create(null);
const letterInWordCount = Object.create(null);
for (const w of ANSWERS) {
  const seen = new Set();
  for (const c of w) {
    letterCount[c] = (letterCount[c] || 0) + 1;
    if (!seen.has(c)) {
      letterInWordCount[c] = (letterInWordCount[c] || 0) + 1;
      seen.add(c);
    }
  }
}
const letterFreq = Object.entries(letterInWordCount)
  .map(([letter, count]) => ({
    letter,
    wordsContaining: count,
    pctOfAnswers: +((count / N) * 100).toFixed(1),
  }))
  .sort((a, b) => b.wordsContaining - a.wordsContaining);

const topLetters = letterFreq.slice(0, 5).map((x) => x.letter);

// --- 2. evaluateGuess (mirrors src/lib/evaluate.ts) ---
function evaluateGuess(guess, answer) {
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

// --- 3. For each candidate guess, compute average remaining words ---
// avg_remaining(G) = sum_over_buckets( bucket_size^2 ) / N
// elimination_pct  = 100 * (N - avg_remaining) / N
console.log(`Analyzing ${N} candidate words against ${N} answers...`);
const t0 = Date.now();

const scores = [];
for (let i = 0; i < ANSWERS.length; i++) {
  const guess = ANSWERS[i];
  const buckets = Object.create(null);
  for (let j = 0; j < ANSWERS.length; j++) {
    const pat = evaluateGuess(guess, ANSWERS[j]);
    buckets[pat] = (buckets[pat] || 0) + 1;
  }
  let sumSq = 0;
  for (const k in buckets) sumSq += buckets[k] * buckets[k];
  const avgRemaining = sumSq / N;
  const eliminationPct = 100 * (N - avgRemaining) / N;

  // Letters from top-5 set covered (unique)
  const uniqueLetters = new Set(guess.split(''));
  const topCovered = [...uniqueLetters].filter((l) => topLetters.includes(l));
  const hasDuplicate = uniqueLetters.size < LEN;

  scores.push({
    word: guess,
    eliminationPct: +eliminationPct.toFixed(2),
    avgRemaining: +avgRemaining.toFixed(1),
    topLettersCovered: topCovered.sort(),
    topLettersCount: topCovered.length,
    hasDuplicateLetter: hasDuplicate,
    sumSq,
  });

  if (i % 500 === 0 && i > 0) {
    console.log(
      `  ...${i}/${N} (${Math.round((Date.now() - t0) / 1000)}s elapsed)`
    );
  }
}

// --- 4. Rank: best = highest eliminationPct (lowest remaining) ---
// Rank on the exact figure: the stored percentage is rounded to two places,
// and at 10 letters the top openers tie after rounding (99.90% each).
scores.sort((a, b) => a.sumSq - b.sumSq);
for (const s of scores) delete s.sumSq;

const top10 = scores.slice(0, 10);
const top10NoDup = scores.filter((s) => !s.hasDuplicateLetter).slice(0, 10);

// --- 5. Average elimination across the entire pool, for context ---
const meanElim =
  scores.reduce((s, x) => s + x.eliminationPct, 0) / scores.length;

// --- 6. Compute a quotable "top-5 letters appear in X% of answers" stat ---
// Definition: % of answers that contain AT LEAST ONE of the top-5 letters
let answersWithTopLetter = 0;
const topSet = new Set(topLetters);
for (const w of ANSWERS) {
  for (const c of w) {
    if (topSet.has(c)) {
      answersWithTopLetter++;
      break;
    }
  }
}
const topCoveragePct = (answersWithTopLetter / N) * 100;

// Also: average per-answer share of letters from top-5 set
let totalShareNum = 0;
for (const w of ANSWERS) {
  let shared = 0;
  for (const c of new Set(w)) if (topSet.has(c)) shared++;
  totalShareNum += shared;
}
const avgTopLettersPerAnswer = totalShareNum / N;

const out = {
  generatedAt: new Date().toISOString(),
  poolSize: N,
  letterFrequency: letterFreq,
  topLetters,
  topCoveragePct: +topCoveragePct.toFixed(1),
  avgTopLettersPerAnswer: +avgTopLettersPerAnswer.toFixed(2),
  meanEliminationPct: +meanElim.toFixed(2),
  top10All: top10,
  top10NoDuplicateLetters: top10NoDup,
};

writeFileSync(
  join(ROOT, 'src/data', OUT_FILE),
  JSON.stringify(out, null, 2),
  'utf8'
);

console.log(`\nDone in ${Math.round((Date.now() - t0) / 1000)}s\n`);
console.log(`Top 5 letters: ${topLetters.join(', ')}`);
console.log(
  `${out.topCoveragePct}% of answers contain at least one of these letters`
);
console.log(
  `Avg ${out.avgTopLettersPerAnswer} of these top-5 letters per answer\n`
);
console.log(`Mean elimination across pool: ${out.meanEliminationPct}%\n`);
console.log('Top 10 starter words (no duplicate letters):');
console.table(
  top10NoDup.map((x) => ({
    word: x.word,
    elim: `${x.eliminationPct}%`,
    covered: x.topLettersCovered.join(''),
    count: x.topLettersCount,
  }))
);
