// Cross-length statistics for the N-letter Wordle pages, plus the charts and
// the walkthrough boards drawn from them.
//
// Why a script: the 8- and 9-letter pages argue points — the longer the word,
// the fewer answers survive one good guess; six guesses are plenty at nine
// letters — and back them with numbers. Computing them here, writing them to
// JSON and drawing every picture from that same JSON means the prose, the
// tables and the charts cannot disagree.
//
// Two players, both opening with the pool's top no-repeat starter
// (src/data/starter-words-N.json):
//   - the solver keeps guessing the remaining candidate that splits the rest
//     into the most feedback patterns;
//   - the "any word that fits" player guesses a random remaining candidate
//     (three seeded runs), closer to someone who doesn't optimise.
// Both only guess words that could still be the answer, and both know the
// full answer pool — an advantage no human player has, so the pages quote the
// results as information per guess, not as human difficulty.
// At three letters a third player may guess any accepted word, including ones
// that cannot be the answer: the 3-letter page's point is that this wins more.
// Only that length has few enough guesses (972) to search them all each turn.
//
// Not part of prebuild: the pools only change when generate-wordlists.mjs or
// apply-blocklist.mjs is re-run, and the full pass takes a while.
//
// Run:  node scripts/generate-length-stats.mjs
// The custom-Wordle page reads the classic pool's per-answer results: which
// words take the solver longest, by lookalikes, repeats and rare letters.
// The timed page tests openings played without reading the colors: the best
// opener, then the fixed word that best follows it, then a third.
//
// Out:  src/data/length-stats.json
//       public/charts/*.svg (desktop + -mobile)
//       public/{3,8,9,10,11}-letter-wordle-example.svg

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, DESKTOP_W, MOBILE_W, sizeOf, svg, text, rect, line } from './_svg.mjs';
// Loaded through Node's type stripping: the page's difficulty check and this
// script share one labelling rule.
import { levelFor } from '../src/lib/custom.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA = join(ROOT, 'src/data');

const LENGTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11];
const MAX_GUESSES = 6;
const RANDOM_RUNS = 3;
// The 8-letter page's two charts and its "games simulated" figure cover 4–8;
// they stay that way as other lengths are added.
const RANGE_8 = (L) => L.length >= 4 && L.length <= 8;

// Walkthroughs on the N-letter pages, played the way a person would: the
// second guess is a word that comes to mind, not the solver's pick, so each
// page can show what happened and what the solver would have done instead.
const WALKTHROUGHS = [
  // The opener leaves the nine -AT words; HEM cannot be the answer but tests
  // three of their first letters at once.
  { length: 3, answer: 'HAT', guesses: ['HEM', 'HAT'] },
  { length: 8, answer: 'MOUNTAIN', guesses: ['FOUNTAIN', 'MOUNTAIN'] },
  { length: 9, answer: 'ADVENTURE', guesses: ['ALTERNATE', 'ADVENTURE'] },
  // The opener alone leaves one possible answer: the page's whole point.
  { length: 10, answer: 'BASKETBALL', guesses: ['BASKETBALL'] },
  // Two words fit after the opener; the plural goes first and loses the toss.
  { length: 11, answer: 'PHOTOGRAPHY', guesses: ['PHOTOGRAPHS', 'PHOTOGRAPHY'] },
];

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

/**
 * Like bestGuess, but any accepted word may be guessed; a possible answer wins
 * a tie, since it might also solve the round.
 */
function bestGuessAny(cands, guesses) {
  if (cands.length <= 2) return cands[0];
  const isCand = new Set(cands);
  let best = cands[0];
  let bestScore = -1;
  for (const g of guesses) {
    const patterns = new Set();
    for (const a of cands) patterns.add(feedback(g, a));
    const score = patterns.size + (isCand.has(g) ? 0.5 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = g;
    }
  }
  return best;
}

/** mulberry32 — small seeded generator for the random player. */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Play every answer, with `pick` choosing each guess after the opener. */
function play(pool, opener, pick) {
  const dist = {};
  const per = [];
  let total = 0;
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
      guess = pick(cands);
    }
    dist[n] = (dist[n] ?? 0) + 1;
    per.push(n);
    total += n;
  }
  return { dist, total, leftAfterOpener, per };
}

// The solver's guesses for every answer, by length, in pool order.
const solverRuns = new Map();

const withinSix = (dist, games) =>
  +(
    (Object.entries(dist)
      .filter(([g]) => +g <= MAX_GUESSES)
      .reduce((s, [, v]) => s + v, 0) /
      games) *
    100
  ).toFixed(1);
const maxOf = (dist) => Math.max(...Object.keys(dist).map(Number));

function simulate(pool, opener, guesses) {
  const solver = play(pool, opener, bestGuess);
  solverRuns.set(opener.length, solver.per);
  // Seeded, so the published figures are reproducible.
  const random = { dist: {}, total: 0 };
  for (let run = 1; run <= RANDOM_RUNS; run++) {
    const rand = seededRandom(run * 7919 + opener.length);
    const r = play(pool, opener, (cands) => cands[Math.floor(rand() * cands.length)]);
    for (const [g, v] of Object.entries(r.dist)) random.dist[g] = (random.dist[g] ?? 0) + v;
    random.total += r.total;
  }
  const randomGames = pool.length * RANDOM_RUNS;
  return {
    avgLeftAfterOpener: +(solver.leftAfterOpener / pool.length).toFixed(1),
    solverAvgGuesses: +(solver.total / pool.length).toFixed(2),
    solvedWithinSixPct: withinSix(solver.dist, pool.length),
    solverMaxGuesses: maxOf(solver.dist),
    guessDistribution: solver.dist,
    randomAvgGuesses: +(random.total / randomGames).toFixed(2),
    randomWithinSixPct: withinSix(random.dist, randomGames),
    randomMaxGuesses: maxOf(random.dist),
    // Summed over the runs; divide by answers × randomRuns for shares.
    randomGuessDistribution: random.dist,
    ...(opener.length === 3 ? anyWordPlayer(pool, opener, guesses) : {}),
  };
}

function anyWordPlayer(pool, opener, guesses) {
  const any = play(pool, opener, (cands) => bestGuessAny(cands, guesses));
  return {
    anyAvgGuesses: +(any.total / pool.length).toFixed(2),
    anyWithinSixPct: withinSix(any.dist, pool.length),
    anyMaxGuesses: maxOf(any.dist),
    anyGuessDistribution: any.dist,
  };
}

/**
 * How many answers are still possible right after the opener, as shares of
 * the pool: exactly one (the opener has pinned it down), 2–3, 4–10, 11+.
 */
function afterOpener(pool, opener) {
  const groups = {};
  for (const a of pool) {
    const fb = feedback(opener, a);
    groups[fb] = (groups[fb] ?? 0) + 1;
  }
  const bands = { one: 0, twoToThree: 0, fourToTen: 0, elevenPlus: 0 };
  for (const a of pool) {
    const left = groups[feedback(opener, a)];
    if (left === 1) bands.one++;
    else if (left <= 3) bands.twoToThree++;
    else if (left <= 10) bands.fourToTen++;
    else bands.elevenPlus++;
  }
  const share = (k) => +((k / pool.length) * 100).toFixed(1);
  return {
    one: share(bands.one),
    twoToThree: share(bands.twoToThree),
    fourToTen: share(bands.fourToTen),
    elevenPlus: share(bands.elevenPlus),
    largestGroup: Math.max(...Object.values(groups)),
    groups: Object.keys(groups).length,
  };
}

/** Most common slices (e.g. last 3 letters), with their share of the pool. */
function topSlices(pool, slice, n) {
  const counts = {};
  for (const w of pool) counts[slice(w)] = (counts[slice(w)] ?? 0) + 1;
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([part, k]) => ({ part, pct: +((k / pool.length) * 100).toFixed(1) }));
}

const pct = (pool, test) => +((pool.filter(test).length / pool.length) * 100).toFixed(1);
const vowels = (w) => [...w].filter((c) => 'AEIOU'.includes(c)).length;
const hasRepeat = (w) => new Set(w).size < w.length;
const endsS = (w) => w.endsWith('S') && !w.endsWith('SS');
const endsEd = (w) => w.endsWith('ED');
const endsIng = (w) => w.endsWith('ING');
const distinct = (w) => new Set(w).size;

// Five consecutive letters that are themselves a classic five-letter answer:
// RATIO in CORPORATION, GRAPH in PHOTOGRAPHY. Counted once per long answer.
const FIVE = new Set(load(answersFile(5)));
function hiddenIn(w) {
  const found = [];
  for (let i = 0; i + 5 <= w.length; i++) {
    const s = w.slice(i, i + 5);
    if (FIVE.has(s) && !found.includes(s)) found.push(s);
  }
  return found;
}

/**
 * The five-letter answers hiding most often, each with the most common long
 * answer it hides in (pools are stored most frequent first).
 */
function hiddenWords(pool, n) {
  const by = new Map();
  let mostInOne = null;
  for (const w of pool) {
    const found = hiddenIn(w);
    for (const s of found) {
      if (!by.has(s)) by.set(s, []);
      by.get(s).push(w);
    }
    if (!mostInOne || found.length > mostInOne.hidden.length) mostInOne = { word: w, hidden: found };
  }
  const top = [...by.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([word, list]) => ({ word, count: list.length, example: list[0], at: list[0].indexOf(word) }));
  // Why the leader hides so often: the commonest tail it starts, plural folded
  // in (RATIO -> -RATION / -RATIONS).
  const [lead] = top;
  const tails = {};
  for (const w of by.get(lead.word)) {
    const tail = w.slice(w.indexOf(lead.word)).replace(/S$/, '');
    (tails[tail] ??= []).push(w);
  }
  const [tail, tailWords] = Object.entries(tails).sort((a, b) => b[1].length - a[1].length)[0];
  return {
    top,
    distinctWords: by.size,
    mostInOne,
    leaderTail: { tail, count: tailWords.length, examples: tailWords.slice(0, 4) },
  };
}

// Endings shared by whole families of long words. Plain -S and -ED are
// inflections rather than families, so they stay out; plurals are folded in.
// The families do not overlap, so their shares add up.
const FAMILIES = [
  ['-ING', /ING$/],
  ['-TION(S)', /TIONS?$/],
  ['-LY', /LY$/],
  ['-MENT(S)', /MENTS?$/],
  ['-ITY / -ITIES', /(ITY|ITIES)$/],
  ['-ABLE / -IBLE', /[AI]BLE$/],
  ['-IVE(S)', /IVES?$/],
  ['-ANCE / -ENCE', /[AE]NCES?$/],
];
const familyShares = (pool) =>
  FAMILIES.map(([label, re]) => ({ label, pct: pct(pool, (w) => re.test(w)) })).sort((a, b) => b.pct - a.pct);
const inFamily = (w) => FAMILIES.some(([, re]) => re.test(w));

// --- Trap families (3-letter page): answers that share two letters in place
// and differ in the third, like _AT (BAT, CAT, HAT ...) ---
function trapFamilies(pool) {
  const fam = {};
  for (const w of pool) {
    for (let i = 0; i < w.length; i++) {
      const key = w.slice(0, i) + '_' + w.slice(i + 1);
      (fam[key] ??= []).push(w);
    }
  }
  const ranked = Object.entries(fam)
    .map(([pattern, members]) => ({ pattern, open: pattern.indexOf('_'), members }))
    .sort((a, b) => b.members.length - a.members.length || a.pattern.localeCompare(b.pattern));
  // Each answer's biggest family, whichever square is the open one.
  const biggest = new Map();
  for (const f of ranked) for (const w of f.members) if (!biggest.has(w)) biggest.set(w, f.members.length);
  const atLeast = (n) => pct(pool, (w) => biggest.get(w) >= n);
  return {
    top: ranked.slice(0, 10).map((f) => ({ pattern: f.pattern, count: f.members.length, members: f.members })),
    // The largest family whose open square is the first, the middle and the last.
    byOpenSquare: [0, 1, 2].map((i) => {
      const f = ranked.find((x) => x.open === i);
      return { pattern: f.pattern, count: f.members.length, members: f.members };
    }),
    // How many families of six or more have their open square first, in the
    // middle and last.
    sixPlusByOpenSquare: [0, 1, 2].map((i) => ranked.filter((f) => f.open === i && f.members.length >= MAX_GUESSES).length),
    // A family of six or more can outlast six guesses tried one at a time.
    inSixPlusPct: atLeast(MAX_GUESSES),
    inTenPlusPct: atLeast(10),
  };
}

const isVowel = (c) => 'AEIOU'.includes(c);

const lengths = [];
for (const n of LENGTHS) {
  const t0 = Date.now();
  const pool = load(answersFile(n));
  const guesses = load(guessesFile(n));
  const starter = JSON.parse(readFileSync(join(DATA, starterFile(n)), 'utf8'));
  const opener = starter.top10NoDuplicateLetters[0].word.toUpperCase();
  const sim = simulate(pool, opener, guesses);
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
    avgDistinctLetters: +(pool.reduce((s, w) => s + distinct(w), 0) / pool.length).toFixed(2),
    ...(n >= 6 ? { hiddenFivePct: pct(pool, (w) => hiddenIn(w).length > 0) } : {}),
    topEndings: topSlices(pool, (w) => w.slice(-3), 8),
    topStarts: topSlices(pool, (w) => w.slice(0, 2), 6),
    afterOpener: afterOpener(pool, opener),
  });
  if (sim.anyWithinSixPct !== undefined) {
    console.log(`  any-word solver: ${sim.anyAvgGuesses} avg / ${sim.anyWithinSixPct}% in six`);
  }
  console.log(
    `${n} letters: ${pool.length} answers, opener ${opener}, ` +
      `${sim.avgLeftAfterOpener} left, solver ${sim.solverAvgGuesses} avg, ` +
      `any-fit ${sim.randomAvgGuesses} avg / ${sim.randomWithinSixPct}% in six ` +
      `(${((Date.now() - t0) / 1000).toFixed(1)}s)`
  );
}

// --- Walkthroughs ---
function walkthrough({ length, answer, guesses }) {
  const pool = load(answersFile(length));
  const valid = new Set(load(guessesFile(length)));
  const opener = lengths.find((l) => l.length === length).opener;
  if (!pool.includes(answer)) throw new Error(`walkthrough answer ${answer} is not in the answer pool`);
  const steps = [];
  let cands = pool;
  let solverPick = null;
  let solverSplits = 0;
  for (const guess of [opener, ...guesses]) {
    if (!valid.has(guess)) throw new Error(`walkthrough guess ${guess} is not a valid guess`);
    const fb = feedback(guess, answer);
    cands = cands.filter((w) => feedback(guess, w) === fb);
    if (steps.length === 0) {
      solverPick = bestGuess(cands);
      solverSplits = new Set(cands.map((w) => feedback(solverPick, w))).size;
    }
    steps.push({ guess, feedback: fb, remaining: cands.length, candidates: cands.length <= 12 ? cands : [] });
  }
  return { answer, solverSecondGuess: solverPick, solverSecondGuessPatterns: solverSplits, steps };
}

const out = {
  generatedAt: new Date().toISOString(),
  maxGuesses: MAX_GUESSES,
  randomRuns: RANDOM_RUNS,
  lengths,
};
for (const w of WALKTHROUGHS) out[`walkthrough${w.length}`] = walkthrough(w);

// The custom-Wordle page: what makes a word hard, on the classic pool.
// Example words for the page's occasions; every one must be an answer.
const CUSTOM_IDEAS = {
  birthdays: ['PARTY', 'CANDY', 'HAPPY'],
  classrooms: ['PLANT', 'OCEAN', 'EARTH'],
  valentines: ['LOVER', 'HEART', 'SWEET'],
  halloween: ['GHOST', 'WITCH', 'SCARY'],
  christmas: ['MERRY', 'CAROL', 'ANGEL'],
  teams: ['COACH', 'SCORE', 'CHEER'],
};
const CUSTOM_STEPS_WORD = 'MAPLE';
{
  const pool = load(answersFile(5));
  const L = lengths.find((x) => x.length === 5);
  const per = solverRuns.get(5);
  const guessesOf = new Map(pool.map((w, i) => [w, per[i]]));
  // Each answer's largest family: answers that differ from it in one square.
  const keyed = {};
  for (const w of pool) for (let i = 0; i < 5; i++) (keyed[w.slice(0, i) + '_' + w.slice(i + 1)] ??= []).push(w);
  const familyOf = (w) => {
    let best = { pattern: w, members: [w] };
    for (let i = 0; i < 5; i++) {
      const pattern = w.slice(0, i) + '_' + w.slice(i + 1);
      if (keyed[pattern].length > best.members.length) best = { pattern, members: keyed[pattern] };
    }
    return best;
  };
  const size = (w) => familyOf(w).members.length;
  const group = (label, test) => {
    const g = pool.filter(test).map((w) => guessesOf.get(w));
    return {
      label,
      answers: g.length,
      avgGuesses: +(g.reduce((s, x) => s + x, 0) / g.length).toFixed(2),
      overSixPct: +((g.filter((x) => x > MAX_GUESSES).length / g.length) * 100).toFixed(1),
    };
  };
  const RARE = /[JQXZVK]/;
  const rate = (w) => {
    if (!guessesOf.has(w)) throw new Error(`custom example ${w} is not a 5-letter answer`);
    const f = familyOf(w);
    return { word: w, guesses: guessesOf.get(w), level: levelFor(guessesOf.get(w), f.members.length), pattern: f.pattern, lookalikes: f.members.length - 1 };
  };
  // The solver's path for the steps picture.
  const path = [];
  {
    let cands = pool;
    let guess = L.opener;
    for (;;) {
      const fb = feedback(guess, CUSTOM_STEPS_WORD);
      path.push({ guess, feedback: fb });
      if (guess === CUSTOM_STEPS_WORD) break;
      cands = cands.filter((w) => feedback(guess, w) === fb);
      guess = bestGuess(cands);
    }
  }
  out.custom = {
    opener: L.opener,
    answers: pool.length,
    all: group('All answers', () => true),
    byLookalikes: [
      group('No lookalikes', (w) => size(w) === 1),
      group('1–2 lookalikes', (w) => size(w) >= 2 && size(w) <= 3),
      group('3–4 lookalikes', (w) => size(w) >= 4 && size(w) <= 5),
      group('5 or more', (w) => size(w) >= 6),
    ],
    repeated: group('Repeated letter', hasRepeat),
    noRepeat: group('No repeated letter', (w) => !hasRepeat(w)),
    rare: group('J, Q, X, Z, V or K', (w) => RARE.test(w)),
    noRare: group('None of those', (w) => !RARE.test(w)),
    // Stable sort: ties keep the pool's most-common-first order.
    hardest: pool
      .map((w) => ({ word: w, guesses: guessesOf.get(w), lookalikes: size(w) - 1 }))
      .sort((a, b) => b.guesses - a.guesses)
      .slice(0, 15),
    trapExample: { ...rate('WATCH'), members: familyOf('WATCH').members },
    ideas: Object.fromEntries(Object.entries(CUSTOM_IDEAS).map(([k, words]) => [k, words.map(rate)])),
    steps: { ...rate(CUSTOM_STEPS_WORD), path },
  };
}

// The timed page: openings you can type without reading the colors.
const TIMED_WALK = 'ACTOR';
// Seconds per guess, flip included, for the words-per-run estimate.
const TIMED_PACES = [3, 4, 5, 8, 10];
const TIMED_RUN_SECONDS = 180;
{
  const pool = load(answersFile(5));
  const valid = load(guessesFile(5));
  const L = lengths.find((x) => x.length === 5);
  const partition = (openers) => {
    const groups = {};
    for (const a of pool) {
      const k = openers.map((o) => feedback(o, a)).join('|');
      groups[k] = (groups[k] ?? 0) + 1;
    }
    const sizes = Object.values(groups);
    return {
      avgLeft: +(sizes.reduce((s, x) => s + x * x, 0) / pool.length).toFixed(2),
      onePct: +((sizes.filter((x) => x === 1).length / pool.length) * 100).toFixed(1),
    };
  };
  // The next fixed word: five letters none of the earlier openers used.
  const nextWord = (openers) => {
    const used = new Set(openers.join(''));
    return valid
      .filter((w) => new Set(w).size === 5 && ![...w].some((c) => used.has(c)))
      .map((w) => ({ word: w, ...partition([...openers, w]) }))
      .sort((a, b) => a.avgLeft - b.avgLeft || a.word.localeCompare(b.word));
  };
  // Fixed openers first, then the same solver as everywhere else.
  const playFixed = (openers) => {
    const dist = {};
    let total = 0;
    for (const answer of pool) {
      let cands = pool;
      let n = 0;
      let done = false;
      for (const o of openers) {
        n++;
        if (o === answer) { done = true; break; }
        const fb = feedback(o, answer);
        cands = cands.filter((w) => feedback(o, w) === fb);
      }
      if (!done) {
        let guess = bestGuess(cands);
        for (;;) {
          n++;
          if (guess === answer) break;
          const fb = feedback(guess, answer);
          cands = cands.filter((w) => feedback(guess, w) === fb);
          guess = bestGuess(cands);
        }
      }
      dist[n] = (dist[n] ?? 0) + 1;
      total += n;
    }
    return { avgGuesses: +(total / pool.length).toFixed(2), withinSixPct: withinSix(dist, pool.length), dist };
  };
  const first = L.opener;
  const seconds = nextWord([first]);
  const second = seconds[0].word;
  const third = nextWord([first, second])[0].word;
  const two = playFixed([first, second]);
  const three = playFixed([first, second, third]);
  const openings = [
    { words: [first], fixed: false, ...partition([first]), avgGuesses: L.solverAvgGuesses, withinSixPct: L.solvedWithinSixPct },
    { words: [first, second], fixed: true, ...partition([first, second]), avgGuesses: two.avgGuesses, withinSixPct: two.withinSixPct },
    { words: [first, second, third], fixed: true, ...partition([first, second, third]), avgGuesses: three.avgGuesses, withinSixPct: three.withinSixPct },
  ];
  // The walkthrough: the two fixed words, then the only answer left.
  const steps = [];
  let cands = pool;
  for (const g of [first, second, TIMED_WALK]) {
    const fb = feedback(g, TIMED_WALK);
    cands = cands.filter((w) => feedback(g, w) === fb);
    steps.push({ guess: g, feedback: fb, remaining: cands.length });
  }
  if (steps[1].remaining !== 1) throw new Error(`timed walkthrough ${TIMED_WALK} is not pinned by ${first} + ${second}`);
  out.timed = {
    answers: pool.length,
    openings,
    // Other fixed second words that are everyday answers, nearly as good.
    altSeconds: seconds.filter((x) => x.word !== second && pool.includes(x.word)).slice(0, 3),
    thirdGuessPct: +(((two.dist[3] ?? 0) / pool.length) * 100).toFixed(1),
    runSeconds: TIMED_RUN_SECONDS,
    paces: TIMED_PACES.map((s) => ({ seconds: s, words: +(TIMED_RUN_SECONDS / (s * two.avgGuesses)).toFixed(1) })),
    walkthrough: { answer: TIMED_WALK, steps },
  };
}

// The 3-letter page: trap families, the word shape, and the burner guess.
{
  const pool = load(answersFile(3));
  const valid = load(guessesFile(3));
  const walk = out.walkthrough3;
  const [openStep, burnStep] = walk.steps;
  const cands = pool.filter((w) => feedback(openStep.guess, w) === openStep.feedback);
  const split = (g) => {
    const sizes = {};
    for (const a of cands) sizes[feedback(g, a)] = (sizes[feedback(g, a)] ?? 0) + 1;
    return Object.values(sizes).sort((a, b) => b - a);
  };
  const bestCand = cands
    .map((g) => ({ guess: g, groups: split(g) }))
    .sort((a, b) => b.groups.length - a.groups.length)[0];
  const noVowel = pool.filter((w) => ![...w].some(isVowel));
  out.words3 = {
    families: trapFamilies(pool),
    middleVowelPct: pct(pool, (w) => isVowel(w[1])),
    cvcPct: pct(pool, (w) => !isVowel(w[0]) && isVowel(w[1]) && !isVowel(w[2])),
    noVowelPct: pct(pool, (w) => noVowel.includes(w)),
    noVowel,
    doubles: pool.filter(hasRepeat),
    // Up to 3^3 color rows, against 3^5 for classic Wordle.
    colorRows: Object.fromEntries(LENGTHS.map((n) => [n, 3 ** n])),
    burner: {
      candidates: cands,
      guess: burnStep.guess,
      isAnswer: cands.includes(burnStep.guess),
      groups: split(burnStep.guess),
      bestCandidate: bestCand,
      validGuesses: valid.length,
    },
  };
}

// The 11-letter page: how long answers are built.
{
  const pool = load(answersFile(11));
  out.words11 = {
    hidden: hiddenWords(pool, 10),
    families: familyShares(pool),
    familyPct: pct(pool, inFamily),
    familyOrInflectedPct: pct(pool, (w) => inFamily(w) || endsS(w) || endsEd(w)),
    tionOrIngPct: pct(pool, (w) => /TIONS?$/.test(w) || endsIng(w)),
    ationPct: pct(pool, (w) => /ATIONS?$/.test(w)),
    topStarts3: topSlices(pool, (w) => w.slice(0, 3), 6),
  };
}
// ===========================================================================
// Charts
// ===========================================================================
const HIGHLIGHT = 8;
const range8 = lengths.filter(RANGE_8);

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
  for (const L of range8) {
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
  const games = range8.reduce((s, L) => s + L.answers, 0).toLocaleString('en-US');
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
    desc: `Rows of small squares showing how many answers remain on average after the best opening guess: ${range8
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
  const h = m.t + range8.length * (barH + gapY) - gapY + 44;
  const size = narrow ? 13 : 14;

  let bars = '';
  range8.forEach((L, i) => {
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
    : `${range8.map((L) => `${L.length}: ${L.answers.toLocaleString('en-US')}`).join(' · ')} answers · infinitewordle.net`;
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
    desc: `Horizontal bars: ${range8.map((L) => `${L.length}-letter answers ${L.repeatLetterPct.toFixed(1)}%`).join(', ')}.`,
    body,
  });
}

// --- D. Share of answers solved on each guess, solver vs any-word-that-fits ---
function chartGuesses({ w, narrow }, length) {
  const L = lengths.find((x) => x.length === length);
  const randomGames = L.answers * RANDOM_RUNS;
  const K = Math.max(MAX_GUESSES, L.solverMaxGuesses, L.randomMaxGuesses);
  const share = (dist, games) =>
    Array.from({ length: K }, (_, i) => ((dist[i + 1] ?? 0) / games) * 100);
  const solver = share(L.guessDistribution, L.answers);
  const random = share(L.randomGuessDistribution, randomGames);
  const pad = narrow ? 12 : 24;
  const m = { t: narrow ? 86 : 96, b: 46, l: pad, r: pad };
  const plotH = narrow ? 170 : 200;
  const iw = w - m.l - m.r;
  const groupW = iw / K;
  const barW = groupW * (narrow ? 0.34 : 0.3);
  const max = Math.max(...solver, ...random);
  const base = m.t + plotH;
  const y = (v) => base - (v / max) * plotH;
  const label = (v) => (v === 0 ? '' : v < 1 ? '<1%' : `${Math.round(v)}%`);

  let bars = line(m.l, base, m.l + iw, base, { opacity: 0.25 });
  for (let i = 0; i < K; i++) {
    const cx = m.l + groupW * i + groupW / 2;
    const pairs = [
      [solver[i], C.green, 1, cx - barW - 2],
      [random[i], C.grey, 0.8, cx + 2],
    ];
    for (const [v, fill, opacity, x] of pairs) {
      bars += rect(x, y(v), barW, base - y(v), { fill, opacity, rx: 2 });
      bars += text(x + barW / 2, y(v) - 6, label(v), { size: narrow ? 10 : 11, weight: 600, anchor: 'middle', opacity: 0.85 });
    }
    bars += text(cx, base + 18, String(i + 1), { size: narrow ? 12 : 13, weight: 600, anchor: 'middle' });
  }
  bars += text(m.l + iw / 2, base + 36, 'Guesses needed', { size: narrow ? 11 : 12, anchor: 'middle', opacity: 0.55 });
  const h = base + 46 + 18;
  const legendY = narrow ? 62 : 68;
  const second = narrow ? 112 : 132;

  return svg({
    w,
    h,
    title: `Guesses needed to solve every ${length}-letter answer`,
    desc: `Paired bars for 1 to ${K} guesses. Solver: ${solver.map((v, i) => `${i + 1}: ${v.toFixed(1)}%`).join(', ')}. Any word that fits: ${random.map((v, i) => `${i + 1}: ${v.toFixed(1)}%`).join(', ')}.`,
    body: `
  ${text(pad, 26, narrow ? `Guesses to solve a ${length}-letter word` : `Guesses needed to solve every ${length}-letter answer`, { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Share of answers solved on each guess' : `Share of all ${L.answers.toLocaleString('en-US')} answers solved on each guess, out of six`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${rect(pad, legendY - 9, 10, 10, { fill: C.green, rx: 2 })}
  ${text(pad + 16, legendY, 'Smart solver', { size: 11, opacity: 0.7 })}
  ${rect(pad + second, legendY - 9, 10, 10, { fill: C.grey, opacity: 0.8, rx: 2 })}
  ${text(pad + second + 16, legendY, 'Any word that fits', { size: 11, opacity: 0.7 })}
  ${bars}
  ${text(pad, h - 8, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- E. Most common endings of the answers ---
function chartEndings({ w, narrow }, length) {
  const L = lengths.find((x) => x.length === length);
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: 58, r: 52 } : { t: 70, l: 84, r: 70 };
  const barH = narrow ? 18 : 22;
  const gapY = narrow ? 8 : 10;
  const iw = w - m.l - m.r;
  const max = L.topEndings[0].pct;
  const h = m.t + L.topEndings.length * (barH + gapY) - gapY + 40;
  let bars = '';
  L.topEndings.forEach((e, i) => {
    const y = m.t + i * (barH + gapY);
    const isTop = i === 0;
    const bw = iw * (e.pct / max);
    bars += rect(m.l, y, bw, barH, { fill: isTop ? C.green : C.grey, opacity: isTop ? 1 : 0.75, rx: 3 });
    bars += text(pad, y + barH / 2 + 5, `-${e.part}`, { size: narrow ? 12 : 13, weight: 700, mono: true });
    bars += text(m.l + bw + 8, y + barH / 2 + 5, `${e.pct.toFixed(1)}%`, { size: narrow ? 12 : 13, weight: isTop ? 700 : 600, opacity: isTop ? 1 : 0.8 });
  });
  return svg({
    w,
    h,
    title: `Most common endings of ${length}-letter answers`,
    desc: `Horizontal bars for the eight most common three-letter endings: ${L.topEndings.map((e) => `-${e.part} ${e.pct}%`).join(', ')}.`,
    body: `
  ${text(pad, 26, `How ${length}-letter answers end`, { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Most common last three letters' : `Most common last three letters across ${L.answers.toLocaleString('en-US')} answers`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${bars}
  ${text(pad, h - 10, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- F. How often the opener alone pins the answer down, 4 letters upward ---
const BANDS = [
  ['one', 'Exactly 1 left', C.green, 1],
  ['twoToThree', '2–3 left', '#a9cf9f', 1],
  ['fourToTen', '4–10 left', '#c8ccd0', 1],
  ['elevenPlus', '11 or more', C.grey, 0.85],
];

function chartPinned({ w, narrow }, upTo) {
  const rows = lengths.filter((L) => L.length >= 4 && L.length <= upTo);
  const pad = narrow ? 12 : 24;
  const labelW = narrow ? 0 : 96;
  const x0 = pad + labelW;
  const iw = w - x0 - pad;
  const barH = narrow ? 18 : 22;
  const rowGap = narrow ? 30 : 14;
  const legendY = narrow ? 64 : 68;
  const top = narrow ? 112 : 96;

  let legend = '';
  let lx = pad;
  BANDS.forEach(([, label, fill, opacity], i) => {
    if (narrow && i === 2) lx = pad;
    const ly = legendY + (narrow && i >= 2 ? 18 : 0);
    legend += rect(lx, ly - 9, 10, 10, { fill, opacity, rx: 2 });
    legend += text(lx + 15, ly, label, { size: 11, opacity: 0.7 });
    lx += narrow ? 150 : 128;
  });

  let body = '';
  rows.forEach((L, i) => {
    const y = top + i * (barH + rowGap);
    const isHi = L.length === upTo;
    const weight = isHi ? 700 : 600;
    if (narrow) body += text(pad, y - 6, `${L.length} letters`, { size: 12, weight });
    else body += text(pad, y + barH / 2 + 5, `${L.length} letters`, { size: 13, weight });
    let x = x0;
    for (const [key, , fill, opacity] of BANDS) {
      const bw = iw * (L.afterOpener[key] / 100);
      body += rect(x, y, bw, barH, { fill, opacity });
      x += bw;
    }
    const one = L.afterOpener.one;
    const tx = x0 + iw * (one / 100);
    // The share pinned down, set just past the green segment.
    body += text(tx + 6, y + barH / 2 + 4, `${one.toFixed(1)}%`, { size: narrow ? 11 : 12, weight, fill: '#14140f' });
  });
  const h = top + rows.length * (barH + rowGap) - rowGap + 36;
  const games = rows.reduce((sum, L) => sum + L.answers, 0).toLocaleString('en-US');

  return svg({
    w,
    h,
    title: 'Answers left after one strong guess, by word length',
    desc: `For each length, the share of answers where the best opener leaves exactly one possible answer: ${rows.map((L) => `${L.length} letters ${L.afterOpener.one}%`).join(', ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'How often one guess pins it down' : 'How often one strong guess pins the answer down', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Answers left after the best opener' : 'Answers still possible after the best opener, as a share of each pool', { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${legend}
  ${body}
  ${text(pad, h - 10, `${games} answers · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- G. Five-letter answers hiding inside the 11-letter ones ---
function chartHiddenWords({ w, narrow }) {
  const { top } = out.words11.hidden;
  const rows = narrow ? top.slice(0, 8) : top;
  const L = lengths.find((x) => x.length === 11);
  const pad = narrow ? 12 : 24;
  const tile = 14;
  const tileGap = 2;
  const tilesW = 5 * tile + 4 * tileGap;
  const x0 = pad + tilesW + (narrow ? 10 : 16);
  const valueW = narrow ? 30 : 40;
  const iw = w - x0 - pad - valueW;
  const max = rows[0].count;
  const top0 = narrow ? 66 : 74;
  const rowH = narrow ? 40 : 42;
  const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  let body = '';
  rows.forEach((r, i) => {
    const y = top0 + i * rowH;
    const isTop = i === 0;
    for (let k = 0; k < 5; k++) {
      const tx = pad + k * (tile + tileGap);
      body += rect(tx, y, tile, tile, { fill: C.green, rx: 2 });
      body += text(tx + tile / 2, y + 11, r.word[k], { size: 10, weight: 700, anchor: 'middle', fill: '#fff' });
    }
    const bw = iw * (r.count / max);
    body += rect(x0, y + 1, bw, tile - 2, { fill: isTop ? C.green : C.grey, opacity: isTop ? 1 : 0.75, rx: 3 });
    body += text(x0 + bw + 8, y + 11, String(r.count), { size: narrow ? 12 : 13, weight: isTop ? 700 : 600, opacity: isTop ? 1 : 0.85 });
    // The example, with the hidden word set bold and the rest faded.
    const ex = r.example;
    const pre = ex.slice(0, r.at);
    const mid = ex.slice(r.at, r.at + 5);
    const post = ex.slice(r.at + 5);
    body += `<text x="${x0}" y="${y + tile + 14}" fill="currentColor" font-size="${narrow ? 10 : 11}" font-family="${mono}" letter-spacing="0.5">`;
    body += `<tspan opacity="0.45">${pre}</tspan><tspan font-weight="700">${mid}</tspan><tspan opacity="0.45">${post}</tspan></text>`;
  });
  const h = top0 + rows.length * rowH + 22;
  return svg({
    w,
    h,
    title: 'Five-letter words hiding inside 11-letter answers',
    desc: `How many 11-letter answers contain each five-letter answer, letter for letter: ${rows.map((r) => `${r.word} ${r.count} (for example ${r.example})`).join(', ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'Five-letter words inside 11-letter ones' : 'Five-letter words hiding inside 11-letter answers', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Answers that contain each word' : `How many of the ${L.answers.toLocaleString('en-US')} answers contain each word, letter for letter`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${text(pad, h - 12, `${L.answers.toLocaleString('en-US')} answers · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- H. Ending families of the 11-letter answers ---
function chartFamilies({ w, narrow }) {
  const { families } = out.words11;
  const L = lengths.find((x) => x.length === 11);
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: 118, r: 46 } : { t: 70, l: 150, r: 62 };
  const barH = narrow ? 18 : 22;
  const gapY = narrow ? 8 : 10;
  const iw = w - m.l - m.r;
  const max = families[0].pct;
  const h = m.t + families.length * (barH + gapY) - gapY + 40;
  let bars = '';
  families.forEach((f, i) => {
    const y = m.t + i * (barH + gapY);
    const isTop = i === 0;
    const bw = iw * (f.pct / max);
    bars += rect(m.l, y, bw, barH, { fill: isTop ? C.green : C.grey, opacity: isTop ? 1 : 0.75, rx: 3 });
    bars += text(pad, y + barH / 2 + 5, f.label, { size: narrow ? 11 : 13, weight: 700, mono: true });
    bars += text(m.l + bw + 8, y + barH / 2 + 5, `${f.pct.toFixed(1)}%`, { size: narrow ? 12 : 13, weight: isTop ? 700 : 600, opacity: isTop ? 1 : 0.8 });
  });
  return svg({
    w,
    h,
    title: 'Ending families of 11-letter answers',
    desc: `Horizontal bars for the share of 11-letter answers in each ending family: ${families.map((f) => `${f.label} ${f.pct}%`).join(', ')}.`,
    body: `
  ${text(pad, 26, 'How 11-letter answers end', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Share of answers in each ending family' : `Share of the ${L.answers.toLocaleString('en-US')} answers in each ending family, plurals included`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${bars}
  ${text(pad, h - 10, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- I. Share of games won within six guesses, by length ---
function chartWinRate({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const labelW = narrow ? 0 : 96;
  const x0 = pad + labelW;
  const valueW = narrow ? 0 : 56;
  const iw = w - x0 - pad - valueW;
  const barH = narrow ? 16 : 20;
  const rowGap = narrow ? 28 : 12;
  const legendY = narrow ? 64 : 68;
  const top = narrow ? 100 : 96;
  const HI = 3;

  let body = '';
  lengths.forEach((L, i) => {
    const y = top + i * (barH + rowGap);
    const isHi = L.length === HI;
    const weight = isHi ? 700 : 600;
    const won = L.randomWithinSixPct;
    if (narrow) body += text(pad, y - 6, `${L.length} letters`, { size: 12, weight });
    else body += text(pad, y + barH / 2 + 5, `${L.length} letters`, { size: 13, weight });
    body += rect(x0, y, iw * (won / 100), barH, { fill: C.green, opacity: isHi ? 1 : 0.85 });
    body += rect(x0 + iw * (won / 100), y, iw * (1 - won / 100), barH, { fill: C.grey, opacity: 0.85 });
    const label = `${won >= 99.95 ? '100' : won.toFixed(1)}%`;
    if (narrow) body += text(w - pad, y - 6, label, { size: 12, weight, anchor: 'end' });
    else body += text(x0 + iw + 10, y + barH / 2 + 5, label, { size: 13, weight, opacity: isHi ? 1 : 0.8 });
  });
  const h = top + lengths.length * (barH + rowGap) - rowGap + 36;
  const games = lengths.reduce((s, L) => s + L.answers * RANDOM_RUNS, 0).toLocaleString('en-US');
  const legend =
    rect(pad, legendY - 9, 10, 10, { fill: C.green, rx: 2 }) +
    text(pad + 15, legendY, 'Won in six', { size: 11, opacity: 0.7 }) +
    rect(pad + 110, legendY - 9, 10, 10, { fill: C.grey, opacity: 0.85, rx: 2 }) +
    text(pad + 125, legendY, 'Needed more', { size: 11, opacity: 0.7 });

  return svg({
    w,
    h,
    title: 'Games won within six guesses, by word length',
    desc: `For a player who always guesses a word that fits the clues, the share of games won within six guesses: ${lengths.map((L) => `${L.length} letters ${L.randomWithinSixPct}%`).join(', ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'Games won within six guesses' : 'The shortest word is the hardest to win in six', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Guessing any word that fits the clues' : 'Share of games won by a player who guesses any word that fits the clues', { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${legend}
  ${body}
  ${text(pad, h - 10, `${games} simulated games · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- J. The biggest trap families of the 3-letter answers ---
function chartTrapFamilies({ w, narrow }) {
  const rows = out.words3.families.top.slice(0, narrow ? 6 : 8);
  const L = lengths.find((x) => x.length === 3);
  const pad = narrow ? 12 : 24;
  // Desktop squares are larger: no family is long enough to fill the width.
  const tile = narrow ? 18 : 26;
  const tileGap = 3;
  const chip = narrow ? 14 : 24;
  const chipGap = narrow ? 3 : 4;
  const labelW = 3 * tile + 2 * tileGap;
  const x0 = pad + labelW + (narrow ? 12 : 20);
  const valueW = narrow ? 26 : 34;
  const perLine = Math.floor((w - x0 - pad - valueW + chipGap) / (chip + chipGap));
  const top0 = narrow ? 66 : 74;
  const rowGap = narrow ? 14 : 16;

  let body = '';
  let y = top0;
  for (const f of rows) {
    // The family label: a dashed square for the open letter, green for the two fixed ones.
    for (let k = 0; k < 3; k++) {
      const tx = pad + k * (tile + tileGap);
      if (f.pattern[k] === '_') {
        body += `<rect x="${tx + 0.75}" y="${y + 0.75}" width="${tile - 1.5}" height="${tile - 1.5}" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.6"/>`;
      } else {
        body += rect(tx, y, tile, tile, { fill: C.green, rx: 2.5 });
        body += text(tx + tile / 2, y + tile / 2 + (narrow ? 4 : 5.5), f.pattern[k], { size: narrow ? 11 : 15, weight: 700, anchor: 'middle', fill: '#fff' });
      }
    }
    // One small gray square per member, holding the letter that fills the gap.
    const open = f.pattern.indexOf('_');
    const lines = Math.ceil(f.members.length / perLine);
    f.members.forEach((m, j) => {
      const cx = x0 + (j % perLine) * (chip + chipGap);
      const cy = y + (tile - chip) / 2 + Math.floor(j / perLine) * (chip + chipGap);
      body += rect(cx, cy, chip, chip, { fill: C.absent, rx: narrow ? 2 : 3 });
      body += text(cx + chip / 2, cy + chip / 2 + (narrow ? 3.5 : 4.5), m[open], { size: narrow ? 9 : 13, weight: 700, anchor: 'middle', fill: '#fff' });
    });
    const lastCol = ((f.members.length - 1) % perLine) + 1;
    const lastY = y + (tile - chip) / 2 + (lines - 1) * (chip + chipGap);
    body += text(x0 + lastCol * (chip + chipGap) + 6, lastY + chip / 2 + 4.5, String(f.count), { size: narrow ? 12 : 14, weight: 700 });
    y += Math.max(tile, lines * (chip + chipGap) - chipGap + 2) + rowGap;
  }
  const h = y + 22;
  return svg({
    w,
    h,
    title: 'The trap families of 3 Letter Wordle',
    desc: `Groups of three-letter answers that share two letters in place and differ in one: ${rows.map((f) => `${f.pattern} ${f.count} (${f.members.join(', ')})`).join('; ')}.`,
    body: `
  ${text(pad, 26, 'The trap families of 3 Letter Wordle', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Two letters fixed, one square open' : `Answers that share two letters in place, out of ${L.answers.toLocaleString('en-US')}`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${text(pad, h - 12, `${L.answers.toLocaleString('en-US')} answers · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- K. Custom Wordle: guesses needed, by how many lookalikes a word has ---
function chartLookalikes({ w, narrow }) {
  const rows = out.custom.byLookalikes;
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: pad, r: pad } : { t: 70, l: 150, r: 150 };
  const barH = narrow ? 18 : 24;
  const rowGap = narrow ? 34 : 18;
  const iw = w - m.l - m.r;
  const max = Math.max(...rows.map((r) => r.avgGuesses));
  let body = '';
  rows.forEach((r, i) => {
    const y = m.t + (narrow ? 16 : 0) + i * (barH + rowGap);
    const isHi = i === rows.length - 1;
    const weight = isHi ? 700 : 600;
    const bw = iw * (r.avgGuesses / max);
    if (narrow) body += text(pad, y - 6, `${r.label} · ${r.answers.toLocaleString('en-US')}`, { size: 12, weight });
    else body += text(pad, y + barH / 2 + 5, r.label, { size: 13, weight });
    body += rect(m.l, y, bw, barH, { fill: isHi ? C.green : C.grey, opacity: isHi ? 1 : 0.75, rx: 3 });
    body += text(m.l + bw - 8, y + barH / 2 + 5, r.avgGuesses.toFixed(2), { size: narrow ? 11 : 12, weight: 700, anchor: 'end', fill: '#fff' });
    const over = `${r.overSixPct.toFixed(1)}% over six`;
    if (narrow) body += text(w - pad, y - 6, over, { size: 11, weight, anchor: 'end', opacity: isHi ? 1 : 0.75 });
    else body += text(m.l + iw + 14, y + barH / 2 + 5, over, { size: 12, weight, opacity: isHi ? 1 : 0.75 });
  });
  const h = m.t + (narrow ? 16 : 0) + rows.length * (barH + rowGap) - rowGap + 40;
  return svg({
    w,
    h,
    title: 'Guesses needed by how many lookalikes a word has',
    desc: `Average solver guesses for classic Wordle answers, grouped by one-letter lookalikes in the same square: ${rows.map((r) => `${r.label}: ${r.avgGuesses} guesses, ${r.overSixPct}% over six`).join('; ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'Lookalikes make a word hard' : 'Lookalikes make a word hard to guess', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Average guesses, opening with ' + out.custom.opener : `Average guesses for all ${out.custom.answers.toLocaleString('en-US')} classic answers, opening with ${out.custom.opener}`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${text(pad, h - 10, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- L. Custom Wordle: the four steps, drawn from a real example ---
function chartCustomSteps() {
  const { steps } = out.custom;
  const w = DESKTOP_W;
  const h = 210;
  const colW = 136;
  const gap = (w - 24 * 2 - colW * 4) / 3;
  const x = (i) => 24 + i * (colW + gap);
  const fill = { 2: '#6AAA64', 1: '#C9B458', 0: '#787C7E' };
  const LABEL = { easy: 'Easy', fair: 'Fair', tricky: 'Tricky', hard: 'Hard' };
  let body = '';
  const titles = ['1. Pick a word', '2. See how hard', '3. Send the link', '4. They play'];
  titles.forEach((t, i) => (body += text(x(i), 30, t, { size: 13, weight: 700 })));
  for (let i = 0; i < 3; i++) {
    const ax = x(i) + colW + 6;
    body += line(ax, 112, ax + gap - 12, 112, { opacity: 0.35, sw: 1.5 });
    body += `<path d="M${ax + gap - 16} 107 L${ax + gap - 10} 112 L${ax + gap - 16} 117" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.35"/>`;
  }
  // 1. The word, typed into tiles.
  const t1 = 24;
  [...steps.word].forEach((c, i) => {
    const tx = x(0) + i * (t1 + 4);
    body += `<rect x="${tx + 0.75}" y="${100 - t1 / 2 + 0.75}" width="${t1 - 1.5}" height="${t1 - 1.5}" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.55"/>`;
    body += text(tx + t1 / 2, 100 + 5, c, { size: 13, weight: 700, anchor: 'middle' });
  });
  // 2. The reading the checker gives for it.
  body += rect(x(1), 84, colW, 32, { fill: C.green, opacity: 0.14, rx: 16 });
  body += text(x(1) + colW / 2, 105, `${LABEL[steps.level]} · ${steps.guesses} guesses`, { size: 13, weight: 700, anchor: 'middle' });
  body += text(x(1), 140, steps.lookalikes ? `${steps.lookalikes} lookalike${steps.lookalikes === 1 ? '' : 's'}: ${steps.pattern}` : 'No lookalikes', { size: 11, opacity: 0.6, mono: true });
  // 3. The link.
  body += `<rect x="${x(2) + 0.75}" y="84.75" width="${colW - 1.5}" height="30.5" rx="15.25" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>`;
  body += text(x(2) + colW / 2, 104, '…/custom-wordle/?p=…', { size: 11, mono: true, anchor: 'middle', opacity: 0.8 });
  body += text(x(2), 140, 'The word stays hidden', { size: 11, opacity: 0.6 });
  // 4. A friend's board, the solver's own path.
  const t4 = 14;
  steps.path.slice(0, 5).forEach((p, r) => {
    [...p.guess].forEach((_, c) => {
      body += rect(x(3) + c * (t4 + 3), 62 + r * (t4 + 3), t4, t4, { fill: fill[p.feedback[c]], rx: 1.5 });
    });
  });
  body += text(x(3), 62 + 5 * (t4 + 3) + 14, `Solved in ${steps.path.length}`, { size: 11, opacity: 0.6 });
  return svg({
    w,
    h,
    title: 'How a custom Wordle works',
    desc: `Four steps: type a word (${steps.word}), see how hard it is (${LABEL[steps.level]}, ${steps.guesses} guesses), send the link, and a friend plays it, solving in ${steps.path.length} guesses.`,
    body: `
  ${body}
  ${text(24, h - 10, 'infinitewordle.net', { size: 11, opacity: 0.42 })}`,
  });
}

// --- M. Timed Wordle: answers pinned down by openings typed without thinking ---
function chartFixedOpenings({ w, narrow }) {
  const rows = out.timed.openings;
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: pad, r: pad } : { t: 70, l: 196, r: 120 };
  const barH = narrow ? 18 : 24;
  const rowGap = narrow ? 36 : 22;
  const iw = w - m.l - m.r;
  const label = (o) => (o.fixed ? o.words.join(' + ') : `${o.words[0]}, then think`);
  let body = '';
  rows.forEach((o, i) => {
    const y = m.t + (narrow ? 16 : 0) + i * (barH + rowGap);
    const isHi = i === 1;
    const weight = isHi ? 700 : 600;
    const bw = Math.max(2, iw * (o.onePct / 100));
    if (narrow) body += text(pad, y - 6, label(o), { size: 12, weight, mono: true });
    else body += text(pad, y + barH / 2 + 5, label(o), { size: 12, weight, mono: true });
    body += rect(m.l, y, iw, barH, { fill: 'currentColor', opacity: 0.07, rx: 3 });
    body += rect(m.l, y, bw, barH, { fill: isHi ? C.green : C.grey, opacity: isHi ? 1 : 0.75, rx: 3 });
    body += text(m.l + bw + 8, y + barH / 2 + 5, `${o.onePct.toFixed(1)}%`, { size: narrow ? 12 : 13, weight });
    const g = `${o.avgGuesses.toFixed(2)} guesses`;
    if (narrow) body += text(w - pad, y - 6, g, { size: 11, anchor: 'end', opacity: 0.7 });
    else body += text(w - pad, y + barH / 2 + 5, g, { size: 12, anchor: 'end', opacity: 0.75 });
  });
  const h = m.t + (narrow ? 16 : 0) + rows.length * (barH + rowGap) - rowGap + 40;
  return svg({
    w,
    h,
    title: 'Answers pinned down by fixed openings',
    desc: `Share of the ${out.timed.answers} classic answers left as the only possible word after each opening, with the average guesses to solve: ${rows.map((o) => `${label(o)}: ${o.onePct}% pinned, ${o.avgGuesses} guesses`).join('; ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'One answer left after the opening' : 'How often the opening leaves just one answer', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Share of answers, and average guesses' : `Share of ${out.timed.answers.toLocaleString('en-US')} classic answers, and the average guesses to solve`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${text(pad, h - 10, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- N. Timed Wordle: words a run can hold at each pace ---
function chartWordsPerRun({ w, narrow }) {
  const { paces, runSeconds, openings } = out.timed;
  const pad = narrow ? 12 : 24;
  const m = { t: narrow ? 70 : 76, b: 52, l: pad, r: pad };
  const plotH = narrow ? 150 : 180;
  const iw = w - m.l - m.r;
  const groupW = iw / paces.length;
  const barW = groupW * (narrow ? 0.5 : 0.42);
  const max = Math.max(...paces.map((p) => p.words));
  const base = m.t + plotH;
  let bars = line(m.l, base, m.l + iw, base, { opacity: 0.25 });
  paces.forEach((p, i) => {
    const cx = m.l + groupW * i + groupW / 2;
    const bh = (p.words / max) * plotH;
    const isHi = p.seconds === 5;
    bars += rect(cx - barW / 2, base - bh, barW, bh, { fill: isHi ? C.green : C.grey, opacity: isHi ? 1 : 0.75, rx: 3 });
    bars += text(cx, base - bh - 8, String(Math.round(p.words)), { size: narrow ? 13 : 15, weight: 700, anchor: 'middle' });
    bars += text(cx, base + 20, `${p.seconds} s`, { size: narrow ? 12 : 13, weight: 600, anchor: 'middle' });
  });
  bars += text(m.l + iw / 2, base + 40, 'Seconds per guess, flip included', { size: narrow ? 11 : 12, anchor: 'middle', opacity: 0.55 });
  const h = base + 52 + 18;
  const avg = openings[1].avgGuesses.toFixed(2);
  return svg({
    w,
    h,
    title: `Words solved in a ${runSeconds / 60}-minute run, by pace`,
    desc: `Estimated words solved in ${runSeconds} seconds at ${avg} guesses per word: ${paces.map((p) => `${p.seconds} seconds per guess, about ${Math.round(p.words)} words`).join('; ')}.`,
    body: `
  ${text(pad, 26, narrow ? `Words in ${runSeconds / 60} minutes` : `Words you can solve in ${runSeconds / 60} minutes`, { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? `At ${avg} guesses per word` : `At ${avg} guesses per word, the average with a fixed two-word opening`, { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${bars}
  ${text(pad, h - 8, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];

// --- A. A walkthrough board, in the style of the other N-letter examples ---
function exampleBoard(length, walk = out[`walkthrough${length}`], title = `A solved ${length} Letter Wordle board`) {
  const walkSteps = walk.steps;
  const cell = 44;
  const gap = 5;
  const pad = 8;
  const cols = length;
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
  <title id="t">${title}</title>
  <desc id="d">${NUMBER_WORDS[words.length]} guesses - ${words.join(', ')} - solving the hidden word ${walk.answer} in ${words.length} of ${MAX_GUESSES} tries.</desc>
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
  example8: ['public/8-letter-wordle-example.svg', exampleBoard(8)],
  example9: ['public/9-letter-wordle-example.svg', exampleBoard(9)],
  guesses9: ['public/charts/guesses-9-letter.svg', chartGuesses({ w: DESKTOP_W }, 9)],
  guesses9Mobile: ['public/charts/guesses-9-letter-mobile.svg', chartGuesses({ w: MOBILE_W, narrow: true }, 9)],
  endings9: ['public/charts/endings-9-letter.svg', chartEndings({ w: DESKTOP_W }, 9)],
  endings9Mobile: ['public/charts/endings-9-letter-mobile.svg', chartEndings({ w: MOBILE_W, narrow: true }, 9)],
  example10: ['public/10-letter-wordle-example.svg', exampleBoard(10)],
  pinned10: ['public/charts/pinned-by-length.svg', chartPinned({ w: DESKTOP_W }, 10)],
  pinned10Mobile: ['public/charts/pinned-by-length-mobile.svg', chartPinned({ w: MOBILE_W, narrow: true }, 10)],
  endings10: ['public/charts/endings-10-letter.svg', chartEndings({ w: DESKTOP_W }, 10)],
  endings10Mobile: ['public/charts/endings-10-letter-mobile.svg', chartEndings({ w: MOBILE_W, narrow: true }, 10)],
  example11: ['public/11-letter-wordle-example.svg', exampleBoard(11)],
  example3: ['public/3-letter-wordle-example.svg', exampleBoard(3)],
  winRate: ['public/charts/win-rate-by-length.svg', chartWinRate({ w: DESKTOP_W })],
  winRateMobile: ['public/charts/win-rate-by-length-mobile.svg', chartWinRate({ w: MOBILE_W, narrow: true })],
  trap3: ['public/charts/trap-families-3-letter.svg', chartTrapFamilies({ w: DESKTOP_W })],
  trap3Mobile: ['public/charts/trap-families-3-letter-mobile.svg', chartTrapFamilies({ w: MOBILE_W, narrow: true })],
  lookalikes: ['public/charts/lookalikes-difficulty.svg', chartLookalikes({ w: DESKTOP_W })],
  lookalikesMobile: ['public/charts/lookalikes-difficulty-mobile.svg', chartLookalikes({ w: MOBILE_W, narrow: true })],
  customSteps: ['public/custom-wordle-steps.svg', chartCustomSteps()],
  fixedOpenings: ['public/charts/fixed-openings.svg', chartFixedOpenings({ w: DESKTOP_W })],
  fixedOpeningsMobile: ['public/charts/fixed-openings-mobile.svg', chartFixedOpenings({ w: MOBILE_W, narrow: true })],
  wordsPerRun: ['public/charts/words-per-run.svg', chartWordsPerRun({ w: DESKTOP_W })],
  wordsPerRunMobile: ['public/charts/words-per-run-mobile.svg', chartWordsPerRun({ w: MOBILE_W, narrow: true })],
  exampleTimed: ['public/timed-wordle-example.svg', exampleBoard(5, out.timed.walkthrough, 'A Timed Wordle word solved in three guesses')],
  hidden11: ['public/charts/hidden-words-11-letter.svg', chartHiddenWords({ w: DESKTOP_W })],
  hidden11Mobile: ['public/charts/hidden-words-11-letter-mobile.svg', chartHiddenWords({ w: MOBILE_W, narrow: true })],
  families11: ['public/charts/families-11-letter.svg', chartFamilies({ w: DESKTOP_W })],
  families11Mobile: ['public/charts/families-11-letter-mobile.svg', chartFamilies({ w: MOBILE_W, narrow: true })],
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
console.log(`\nWrote src/data/length-stats.json (${lengths.map((L) => L.length).join(', ')} letters)`);
