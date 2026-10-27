// Cross-length statistics for the N-letter Wordle pages, plus the charts and
// the walkthrough board drawn from them.
//
// Why a script: the 8-letter page argues a point — the longer the word, the
// fewer answers survive one good guess — and backs it with numbers. Computing
// them here, writing them to JSON and drawing every picture from that same JSON
// means the prose, the tables and the charts cannot disagree.
//
// The solver: for every answer in each pool it opens with that pool's top
// no-repeat starter (src/data/starter-words-N.json), then keeps guessing the
// remaining candidate that splits the rest into the most feedback patterns.
// It only ever guesses words that could still be the answer, and it knows the
// full answer pool — an advantage no human player has, so the page quotes its
// results as a measure of information per guess, not of human difficulty.
//
// Not part of prebuild: the pools only change when generate-wordlists.mjs or
// apply-blocklist.mjs is re-run, and the full pass takes a while.
//
// Run:  node scripts/generate-length-stats.mjs
// Out:  src/data/length-stats.json
//       public/charts/words-left-by-length.svg
//       public/charts/repeat-letters-by-length.svg
//       public/8-letter-wordle-example.svg

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA = join(ROOT, 'src/data');

const LENGTHS = [4, 5, 6, 7, 8];
const MAX_GUESSES = 6;

// The walkthrough on /8-letter-wordle/. Played the way a person would: the
// second guess is the first word that comes to mind, not the solver's pick, so
// the page can show the trap and what the solver would have done instead.
const WALKTHROUGH = { length: 8, answer: 'MOUNTAIN', guesses: ['FOUNTAIN', 'MOUNTAIN'] };

const load = (file) =>
  JSON.parse(readFileSync(join(DATA, file), 'utf8')).map((w) => String(w).toUpperCase());
const answersFile = (n) => (n === 5 ? 'answers.json' : `answers-${n}.json`);
const guessesFile = (n) => (n === 5 ? 'valid-guesses.json' : `valid-guesses-${n}.json`);
const starterFile = (n) => (n === 5 ? 'starter-words.json' : `starter-words-${n}.json`);

/** Wordle feedback as a string of 2 (green), 1 (yellow), 0 (gray). */
function feedback(guess, answer) {
  const n = guess.length;
  const res = new Array(n).fill(0);
  const left = Object.create(null);
  for (let i = 0; i < n; i++) {
    if (guess[i] === answer[i]) res[i] = 2;
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < n; i++) {
    if (res[i] === 0 && left[guess[i]] > 0) {
      res[i] = 1;
      left[guess[i]]--;
    }
  }
  return res.join('');
}

/** The candidate that splits the others into the most feedback patterns. */
function bestGuess(cands) {
  if (cands.length <= 2) return cands[0];
  let best = cands[0];
  let bestSplits = -1;
  for (const g of cands) {
    const patterns = new Set();
    for (const a of cands) patterns.add(feedback(g, a));
    if (patterns.size > bestSplits) {
      bestSplits = patterns.size;
      best = g;
      if (bestSplits === cands.length) break;
    }
  }
  return best;
}

function simulate(pool, opener) {
  const dist = {};
  let total = 0;
  let within = 0;
  let leftAfterOpener = 0;
  for (const answer of pool) {
    let cands = pool;
    let guess = opener;
    let n = 0;
    for (;;) {
      n++;
      if (guess === answer) break;
      const fb = feedback(guess, answer);
      cands = cands.filter((w) => feedback(guess, w) === fb);
      if (n === 1) leftAfterOpener += cands.length;
      guess = bestGuess(cands);
    }
    dist[n] = (dist[n] ?? 0) + 1;
    total += n;
    if (n <= MAX_GUESSES) within++;
  }
  return {
    avgLeftAfterOpener: +(leftAfterOpener / pool.length).toFixed(1),
    solverAvgGuesses: +(total / pool.length).toFixed(2),
    solvedWithinSixPct: +((within / pool.length) * 100).toFixed(1),
    guessDistribution: dist,
  };
}

const pct = (pool, test) => +((pool.filter(test).length / pool.length) * 100).toFixed(1);
const vowels = (w) => [...w].filter((c) => 'AEIOU'.includes(c)).length;
const hasRepeat = (w) => new Set(w).size < w.length;
const endsS = (w) => w.endsWith('S') && !w.endsWith('SS');
const endsEd = (w) => w.endsWith('ED');
const endsIng = (w) => w.endsWith('ING');

const lengths = [];
for (const n of LENGTHS) {
  const t0 = Date.now();
  const pool = load(answersFile(n));
  const guesses = load(guessesFile(n));
  const starter = JSON.parse(readFileSync(join(DATA, starterFile(n)), 'utf8'));
  const opener = starter.top10NoDuplicateLetters[0].word.toUpperCase();
  const sim = simulate(pool, opener);
  lengths.push({
    length: n,
    answers: pool.length,
    validGuesses: guesses.length,
    opener,
    ...sim,
    repeatLetterPct: pct(pool, hasRepeat),
    endsSPct: pct(pool, endsS),
    endsEdPct: pct(pool, endsEd),
    endsIngPct: pct(pool, endsIng),
    inflectedPct: pct(pool, (w) => endsS(w) || endsEd(w) || endsIng(w)),
    threePlusVowelsPct: pct(pool, (w) => vowels(w) >= 3),
    avgVowels: +(pool.reduce((s, w) => s + vowels(w), 0) / pool.length).toFixed(2),
  });
  console.log(
    `${n} letters: ${pool.length} answers, opener ${opener}, ` +
      `${sim.avgLeftAfterOpener} left, solver ${sim.solverAvgGuesses} avg ` +
      `(${((Date.now() - t0) / 1000).toFixed(1)}s)`
  );
}

// --- Walkthrough ---
const walkPool = load(answersFile(WALKTHROUGH.length));
const walkValid = new Set(load(guessesFile(WALKTHROUGH.length)));
const walkOpener = lengths.find((l) => l.length === WALKTHROUGH.length).opener;
if (!walkPool.includes(WALKTHROUGH.answer)) {
  throw new Error(`walkthrough answer ${WALKTHROUGH.answer} is not in the answer pool`);
}
const walkSteps = [];
let cands = walkPool;
let solverPick = null;
let solverSplits = 0;
for (const guess of [walkOpener, ...WALKTHROUGH.guesses]) {
  if (!walkValid.has(guess)) throw new Error(`walkthrough guess ${guess} is not a valid guess`);
  const fb = feedback(guess, WALKTHROUGH.answer);
  cands = cands.filter((w) => feedback(guess, w) === fb);
  if (walkSteps.length === 0) {
    solverPick = bestGuess(cands);
    solverSplits = new Set(cands.map((w) => feedback(solverPick, w))).size;
  }
  walkSteps.push({ guess, feedback: fb, remaining: cands.length, candidates: cands.length <= 8 ? cands : [] });
}

const out = {
  generatedAt: new Date().toISOString(),
  maxGuesses: MAX_GUESSES,
  gamesSimulated: lengths.reduce((s, l) => s + l.answers, 0),
  lengths,
  walkthrough8: {
    answer: WALKTHROUGH.answer,
    solverSecondGuess: solverPick,
    solverSecondGuessPatterns: solverSplits,
    steps: walkSteps,
  },
};
// ===========================================================================
// Charts — same conventions as generate-blog-charts.mjs: transparent
// background, currentColor text, a fixed palette echoing the site tokens.
// ===========================================================================
const C = { green: '#6aaa64', yellow: '#c9b458', absent: '#787c7e', grey: '#9aa0a6' };

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const sizeOf = (content) => {
  const [, w, h] = content.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  return { width: +w, height: +h };
};

function svg({ w, h, title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  ${body}
</svg>
`;
}

const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill ?? 'currentColor'}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'start'}" opacity="${o.opacity ?? 1}"${o.mono ? ' font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"' : ''}>${esc(s)}</text>`;

const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${o.fill ?? 'currentColor'}" opacity="${o.opacity ?? 1}"${o.rx ? ` rx="${o.rx}"` : ''}/>`;

const HIGHLIGHT = 8;

// Both charts come in two widths: one sized to the prose column on desktop,
// and a narrow one for phones, where the wide version would shrink its labels
// to ~6px. The page swaps them with <picture>.
const DESKTOP_W = 640;
const MOBILE_W = 360;

// --- B. Words left after one strong guess, one square per word ---
function chartWordsLeft({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const labelW = narrow ? 0 : 132;
  const cell = narrow ? 8 : 10;
  const gap = 2;
  const x0 = pad + labelW;
  const valueW = narrow ? 64 : 84;
  const perLine = Math.floor((w - x0 - valueW - pad + gap) / (cell + gap));
  const top = narrow ? 66 : 78;
  const rowGap = narrow ? 16 : 22;

  let y = top;
  let rows = '';
  for (const L of lengths) {
    // Whole squares, then a sliver for the fraction, so 5.5 reads as 5.5.
    const whole = Math.floor(L.avgLeftAfterOpener);
    const frac = L.avgLeftAfterOpener - whole;
    const count = whole + (frac > 0.05 ? 1 : 0);
    const lines = Math.max(1, Math.ceil(count / perLine));
    const isHi = L.length === HIGHLIGHT;
    const weight = isHi ? 700 : 600;
    // Narrow: the label sits on its own line above the squares.
    const sy = narrow ? y + 10 : y;
    if (narrow) {
      rows += text(pad, y, `${L.length} letters`, { size: 13, weight });
      rows += text(pad + 64, y, `opening ${L.opener}`, { size: 10, mono: true, opacity: 0.55 });
    } else {
      rows += text(pad, y + 10, `${L.length} letters`, { size: 14, weight });
      rows += text(pad, y + 27, `opening ${L.opener}`, { size: 11, mono: true, opacity: 0.55 });
    }
    for (let i = 0; i < count; i++) {
      const cx = x0 + (i % perLine) * (cell + gap);
      const cy = sy + Math.floor(i / perLine) * (cell + gap);
      const cw = i < whole ? cell : cell * frac;
      rows += rect(cx, cy, cw, cell, { fill: isHi ? C.green : C.grey, opacity: isHi ? 1 : 0.75, rx: 1.5 });
    }
    const lastCol = ((count - 1) % perLine) + 1;
    const lastY = sy + (lines - 1) * (cell + gap);
    rows += text(x0 + lastCol * (cell + gap) + 6, lastY + cell, `${L.avgLeftAfterOpener.toFixed(1)} left`, {
      size: narrow ? 12 : 13,
      weight,
      opacity: isHi ? 1 : 0.8,
    });
    const squaresH = lines * (cell + gap) - gap;
    y += narrow ? 10 + squaresH + rowGap + 4 : Math.max(squaresH, 30) + rowGap;
  }
  const h = y + 14;
  const games = out.gamesSimulated.toLocaleString('en-US');
  const subtitle = narrow
    ? 'One square per answer left, averaged per pool'
    : 'One square per answer left, averaged over every word in each pool';

  const body = `
  ${text(pad, 26, 'Words still possible after one strong guess', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, subtitle, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${rows}
  ${text(pad, h - 12, `${games} simulated games · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`;

  return svg({
    w,
    h,
    title: 'Answers left after one strong guess, by word length',
    desc: `Rows of small squares showing how many answers remain on average after the best opening guess: ${lengths
      .map((L) => `${L.avgLeftAfterOpener.toFixed(1)} for ${L.length}-letter words`)
      .join(', ')}.`,
    body,
  });
}

// --- C. Share of answers with a repeated letter ---
function chartRepeatLetters({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: 80, r: 54 } : { t: 70, l: 132, r: 84 };
  const barH = narrow ? 26 : 30;
  const gapY = narrow ? 12 : 16;
  const iw = w - m.l - m.r;
  const h = m.t + lengths.length * (barH + gapY) - gapY + 44;
  const size = narrow ? 13 : 14;

  let bars = '';
  lengths.forEach((L, i) => {
    const y = m.t + i * (barH + gapY);
    const isHi = L.length === HIGHLIGHT;
    const weight = isHi ? 700 : 600;
    bars += rect(m.l, y, iw, barH, { fill: 'currentColor', opacity: 0.07, rx: 4 });
    bars += rect(m.l, y, iw * (L.repeatLetterPct / 100), barH, { fill: isHi ? C.green : C.grey, opacity: isHi ? 1 : 0.75, rx: 4 });
    bars += text(pad, y + barH / 2 + 5, `${L.length} letters`, { size, weight });
    bars += text(m.l + iw * (L.repeatLetterPct / 100) + 8, y + barH / 2 + 5, `${L.repeatLetterPct.toFixed(1)}%`, {
      size,
      weight,
      opacity: isHi ? 1 : 0.8,
    });
  });

  const footer = narrow
    ? 'infinitewordle.net'
    : `${lengths.map((L) => `${L.length}: ${L.answers.toLocaleString('en-US')}`).join(' · ')} answers · infinitewordle.net`;
  const subtitle = narrow
    ? 'Any letter appearing twice or more'
    : 'Any letter appearing twice or more, across each answer pool';

  const body = `
  ${text(pad, 26, 'Share of answers with a repeated letter', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, subtitle, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${bars}
  ${text(pad, h - 12, footer, { size: narrow ? 10 : 11, opacity: 0.42 })}`;

  return svg({
    w,
    h,
    title: 'Share of answers with a repeated letter, by word length',
    desc: `Horizontal bars: ${lengths.map((L) => `${L.length}-letter answers ${L.repeatLetterPct.toFixed(1)}%`).join(', ')}.`,
    body,
  });
}

// --- A. The walkthrough board, in the style of the other N-letter examples ---
function exampleBoard() {
  const cell = 44;
  const gap = 5;
  const pad = 8;
  const cols = WALKTHROUGH.length;
  const w = pad * 2 + cols * cell + (cols - 1) * gap;
  const h = pad * 2 + MAX_GUESSES * cell + (MAX_GUESSES - 1) * gap;
  const fill = { 2: '#6AAA64', 1: '#C9B458', 0: '#787C7E' };
  const words = walkSteps.map((s) => s.guess);

  let tiles = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const step = walkSteps[r];
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cell + gap);
      const y = pad + r * (cell + gap);
      if (step) {
        tiles += `  <rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${fill[step.feedback[c]]}"/>\n`;
        tiles += `  <text class="lt on" x="${x + cell / 2}" y="${y + cell / 2}">${step.guess[c]}</text>\n`;
      } else {
        tiles += `  <rect class="empty" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4"/>\n`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
  <title id="t">A solved 8 Letter Wordle board</title>
  <desc id="d">Three guesses - ${words.join(', ')} - solving the hidden word ${WALKTHROUGH.answer} in ${words.length} of ${MAX_GUESSES} tries.</desc>
  <style>
    .lt{font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-weight:700;font-size:23px;text-anchor:middle;dominant-baseline:central}
    .on{fill:#fff}
    .empty{fill:none;stroke:#D3D6DA;stroke-width:2}
    @media (prefers-color-scheme:dark){.empty{stroke:#3A3A3C}}
  </style>
${tiles}</svg>
`;
}

mkdirSync(join(ROOT, 'public/charts'), { recursive: true });
const files = {
  wordsLeft: ['public/charts/words-left-by-length.svg', chartWordsLeft({ w: DESKTOP_W })],
  wordsLeftMobile: ['public/charts/words-left-by-length-mobile.svg', chartWordsLeft({ w: MOBILE_W, narrow: true })],
  repeatLetters: ['public/charts/repeat-letters-by-length.svg', chartRepeatLetters({ w: DESKTOP_W })],
  repeatLettersMobile: [
    'public/charts/repeat-letters-by-length-mobile.svg',
    chartRepeatLetters({ w: MOBILE_W, narrow: true }),
  ],
  example8: ['public/8-letter-wordle-example.svg', exampleBoard()],
};
// The page reads src and size from here, so an <img> never carries stale
// width/height after a chart grows a row.
out.images = {};
for (const [key, [path, content]] of Object.entries(files)) {
  writeFileSync(join(ROOT, path), content);
  out.images[key] = { src: path.replace(/^public/, ''), ...sizeOf(content) };
  console.log(`Wrote ${path} (${(content.length / 1024).toFixed(1)} KB)`);
}

writeFileSync(join(DATA, 'length-stats.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`\nWrote src/data/length-stats.json (${out.gamesSimulated} games simulated)`);
