// Live figures for blog posts.
//
// Posts import from here instead of hard-coding numbers, so when the daily bots
// append an answer every morning the prose, the tables and the charts all move
// together. A blog post that quietly goes stale is worse than no post: it is a
// visible accuracy failure on the exact pages meant to demonstrate rigour.
//
// Build-time only — never shipped to the client.

import answersData from '../data/wordle-answers.json';
import poolData from '../data/answers.json';
import validData from '../data/valid-guesses.json';
import rhymeData from '../data/rhymes.json';
import pronData from '../data/pronunciations.json';
import silentData from '../data/silent-letters.json';

export interface AnswerRow {
  n: number;
  d: string;
  w: string;
  m?: string;
}

const ANSWERS = answersData as AnswerRow[];
const POOL = (poolData as string[]).map((w) => w.toUpperCase());
const VALID = (validData as string[]).map((w) => w.toUpperCase());

const usedSet = new Set(ANSWERS.map((r) => r.w.toUpperCase()));

/** Answer-pool words the puzzle has never used. */
export const UNUSED: string[] = POOL.filter((w) => !usedSet.has(w));

export const LATEST: AnswerRow = ANSWERS[ANSWERS.length - 1]!;
export const FIRST: AnswerRow = ANSWERS[0]!;

export interface Repeat {
  w: string;
  first: AnswerRow;
  again: AnswerRow;
  gap: number;
}

function computeRepeats(): Repeat[] {
  const seen = new Map<string, AnswerRow>();
  const out: Repeat[] = [];
  for (const r of ANSWERS) {
    const w = r.w.toUpperCase();
    const prior = seen.get(w);
    if (prior) out.push({ w, first: prior, again: r, gap: r.n - prior.n });
    else seen.set(w, r);
  }
  return out.sort((a, b) => a.again.n - b.again.n);
}

export const REPEATS: Repeat[] = computeRepeats();

const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

const fmtMonth = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

const endsInS = (list: string[]) => list.filter((w) => w.endsWith('S')).length;
const pct = (a: number, b: number, dp = 1) => ((a / b) * 100).toFixed(dp);

/** Everything the posts quote, in one object. */
export const STATS = {
  // --- archive ---
  archiveSize: ANSWERS.length,
  latestNumber: LATEST.n,
  latestDate: fmtDate(LATEST.d),
  firstDate: fmtDate(FIRST.d),

  // --- pool depletion ---
  poolSize: POOL.length,
  poolUsed: POOL.length - UNUSED.length,
  poolRemaining: UNUSED.length,
  /** Years of daily puzzles left in the untouched pool. */
  yearsLeft: (UNUSED.length / 365).toFixed(1),
  /** Calendar year the pool empties at one per day, ignoring repeats. */
  exhaustionYear: new Date(
    Date.parse(LATEST.d + 'T00:00:00Z') + UNUSED.length * 86400000
  ).getUTCFullYear(),

  // --- repeats ---
  repeatCount: REPEATS.length,
  repeatFirstWord: REPEATS[0]?.w ?? null,
  repeatFirstDate: REPEATS[0] ? fmtDate(REPEATS[0].again.d) : null,
  repeatSinceMonth: REPEATS[0] ? fmtMonth(REPEATS[0].again.d) : null,
  /** Puzzles that ran before the first repeat ever happened. */
  puzzlesBeforeFirstRepeat: REPEATS[0]?.again.n ?? ANSWERS.length,
  meanRepeatGap: REPEATS.length
    ? Math.round(REPEATS.reduce((a, r) => a + r.gap, 0) / REPEATS.length)
    : 0,
  longestRepeatGap: REPEATS.length ? Math.max(...REPEATS.map((r) => r.gap)) : 0,
  shortestRepeatGap: REPEATS.length ? Math.min(...REPEATS.map((r) => r.gap)) : 0,
  /** How many reused words originally ran in Wordle's first calendar year. */
  repeatsFromFirstYear: REPEATS.filter((r) => r.first.d < '2022-01-01').length,
  /** Share of this calendar year's puzzles that were repeats. */
  repeatShareThisYear: (() => {
    const y = LATEST.d.slice(0, 4);
    const total = ANSWERS.filter((r) => r.d.startsWith(y)).length;
    const reps = REPEATS.filter((r) => r.again.d.startsWith(y)).length;
    return total ? pct(reps, total) : '0.0';
  })(),

  // --- the plural trap ---
  validSize: VALID.length,
  validEndingS: endsInS(VALID),
  validEndingSPct: pct(endsInS(VALID), VALID.length),
  poolEndingS: endsInS(POOL),
  poolEndingSPct: pct(endsInS(POOL), POOL.length),
  answersEndingS: ANSWERS.filter((r) => r.w.toUpperCase().endsWith('S')).length,
  answersEndingSPct: pct(
    ANSWERS.filter((r) => r.w.toUpperCase().endsWith('S')).length,
    ANSWERS.length
  ),
};

/** Answers that did end in S — small enough to list in full. */
export const S_ENDING_ANSWERS: AnswerRow[] = ANSWERS.filter((r) =>
  r.w.toUpperCase().endsWith('S')
).sort((a, b) => a.n - b.n);

/** Pool words ending in S that have never been the answer. Because the pool is
 *  so thin here, this doubles as the complete candidate set for any future
 *  S-ending puzzle. */
export const S_ENDING_UNUSED: string[] = POOL.filter(
  (w) => w.endsWith('S') && !usedSet.has(w)
).sort();

/** Frequency of each letter in a given 0-indexed slot, across all answers. */
export function letterFrequencyAt(slot: number): { letter: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of ANSWERS) {
    const c = r.w.toUpperCase()[slot]!;
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([letter, count]) => ({ letter, count }))
    .sort((a, b) => b.count - a.count);
}

/** Unused pool words grouped by first letter, largest group first. */
export function unusedByFirstLetter(): { letter: string; words: string[] }[] {
  const g = new Map<string, string[]>();
  for (const w of UNUSED) {
    const k = w[0]!;
    if (!g.has(k)) g.set(k, []);
    g.get(k)!.push(w);
  }
  return [...g.entries()]
    .map(([letter, words]) => ({ letter, words: words.sort() }))
    .sort((a, b) => b.words.length - a.words.length);
}

/** How often answers end in `suffix`, against the guess list. Counts puzzles,
 *  so a repeated answer counts twice — same basis as every other share here. */
export function endingShare(suffix: string): { n: number; pct: string; guessPct: string } {
  const n = ANSWERS.filter((r) => r.w.toUpperCase().endsWith(suffix)).length;
  const guesses = VALID.filter((w) => w.endsWith(suffix)).length;
  return { n, pct: pct(n, ANSWERS.length), guessPct: pct(guesses, VALID.length) };
}

/** Distinct answers ending in -ED, in order of first appearance. */
export const ED_ANSWERS: string[] = [
  ...new Set(ANSWERS.map((r) => r.w.toUpperCase()).filter((w) => w.endsWith('ED'))),
];

interface PoolTraits {
  repeatedPct: string;
  endsEPct: string;
  endsYPct: string;
  avgVowels: string;
}

function traits(words: string[]): PoolTraits {
  const vowels = words.reduce((a, w) => a + [...w].filter((c) => 'AEIOU'.includes(c)).length, 0);
  return {
    repeatedPct: pct(words.filter((w) => new Set(w).size < w.length).length, words.length),
    endsEPct: pct(words.filter((w) => w.endsWith('E')).length, words.length),
    endsYPct: pct(words.filter((w) => w.endsWith('Y')).length, words.length),
    avgVowels: (vowels / words.length).toFixed(2),
  };
}

/** Used vs never-used parts of the answer pool, compared trait by trait. */
export const POOL_TRAITS = {
  used: traits(POOL.filter((w) => usedSet.has(w))),
  unused: traits(UNUSED),
};

// ---------------------------------------------------------------------------
// Rhymes. Keys come from the CMU Pronouncing Dictionary via
// scripts/generate-pronunciations.mjs; two pool words rhyme when their keys match.
// The grouping is static (the pool is), the used/unused split is live.
// ---------------------------------------------------------------------------

const RHYME_KEY = rhymeData.keys as Record<string, string>;
/** Pool words with a second pronunciation that rhymes differently (WOUND). */
export const RHYME_ALT = rhymeData.alt as Record<string, string[]>;
/** Pool words cmudict has no entry for — left out of every rhyme figure. */
export const RHYME_MISSING = rhymeData.missing as string[];

export interface RhymeSet {
  /** ARPAbet phonemes of the rhyming part, e.g. "AY T". */
  key: string;
  words: string[];
  used: string[];
  unused: string[];
  /** Distinct spellings of the last three letters — >1 means the set crosses
   *  spellings, as -IGHT / -ITE do. */
  spellings: string[];
}

const KEYED = POOL.filter((w) => RHYME_KEY[w]);

function groupRhymes(): RhymeSet[] {
  const by = new Map<string, string[]>();
  for (const w of KEYED) {
    const k = RHYME_KEY[w]!;
    if (!by.has(k)) by.set(k, []);
    by.get(k)!.push(w);
  }
  return [...by.entries()]
    .map(([key, words]) => {
      const sorted = words.sort();
      return {
        key,
        words: sorted,
        used: sorted.filter((w) => usedSet.has(w)),
        unused: sorted.filter((w) => !usedSet.has(w)),
        spellings: [...new Set(sorted.map((w) => w.slice(-3)))].sort(),
      };
    })
    .sort((a, b) => b.words.length - a.words.length || a.key.localeCompare(b.key));
}

const ALL_RHYME_GROUPS = groupRhymes();
/** Perfect-rhyme sets in the answer pool (2+ words), largest first. */
export const RHYME_SETS: RhymeSet[] = ALL_RHYME_GROUPS.filter((s) => s.words.length > 1);
/** Pool words with a pronunciation but no rhyme anywhere else in the pool. */
export const RHYME_LONERS: string[] = ALL_RHYME_GROUPS.filter((s) => s.words.length === 1)
  .map((s) => s.words[0]!)
  .sort();

export interface SpellingFamily {
  /** The shared last four letters, e.g. "OUGH". */
  tail: string;
  words: string[];
  /** The family split by sound. One entry = a true rhyme family. */
  sounds: { key: string; words: string[] }[];
}

/** Pool words that differ only in their first letter — the families that look
 *  like rhymes on the page (and are Wordle's classic traps). */
function groupSpellings(): SpellingFamily[] {
  const by = new Map<string, string[]>();
  for (const w of KEYED) {
    const t = w.slice(1);
    if (!by.has(t)) by.set(t, []);
    by.get(t)!.push(w);
  }
  return [...by.entries()]
    .filter(([, ws]) => ws.length > 1)
    .map(([tail, ws]) => {
      const sounds = new Map<string, string[]>();
      for (const w of ws.sort()) {
        const k = RHYME_KEY[w]!;
        if (!sounds.has(k)) sounds.set(k, []);
        sounds.get(k)!.push(w);
      }
      return {
        tail,
        words: ws,
        sounds: [...sounds.entries()]
          .map(([key, words]) => ({ key, words }))
          .sort((a, b) => b.words.length - a.words.length),
      };
    })
    .sort((a, b) => b.words.length - a.words.length || a.tail.localeCompare(b.tail));
}

export const SPELLING_FAMILIES: SpellingFamily[] = groupSpellings();
/** Spelling families that don't all rhyme: eye rhymes. */
export const EYE_RHYME_FAMILIES: SpellingFamily[] = SPELLING_FAMILIES.filter(
  (f) => f.sounds.length > 1
);

const rhymedWords = RHYME_SETS.reduce((a, s) => a + s.words.length, 0);
const VOWEL = /^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$/;
/** Loners whose rhyming part spans two or more vowels — stress lands before
 *  the last syllable, so a rhyme would have to match most of the word. */
const earlyStressLoners = RHYME_LONERS.filter(
  (w) => RHYME_KEY[w]!.split(' ').filter((p) => VOWEL.test(p)).length >= 2
).length;
/** Puzzles whose answer had at least one perfect rhyme in the pool. */
const rhymedSet = new Set(RHYME_SETS.flatMap((s) => s.words));
const keyedPuzzles = ANSWERS.filter((r) => RHYME_KEY[r.w.toUpperCase()]);
const rhymedPuzzles = keyedPuzzles.filter((r) => rhymedSet.has(r.w.toUpperCase())).length;

export const RHYME_STATS = {
  keyed: KEYED.length,
  missing: RHYME_MISSING.length,
  rhymed: rhymedWords,
  rhymedPct: pct(rhymedWords, KEYED.length),
  loners: RHYME_LONERS.length,
  earlyStressLoners,
  pairs: RHYME_SETS.filter((s) => s.words.length === 2).length,
  heteronyms: Object.keys(RHYME_ALT).length,
  sets: RHYME_SETS.length,
  biggest: RHYME_SETS[0]!.words.length,
  crossSpelling: RHYME_SETS.filter((s) => s.spellings.length > 1).length,
  spellingFamilies: SPELLING_FAMILIES.length,
  eyeFamilies: EYE_RHYME_FAMILIES.length,
  eyeFamiliesPct: pct(EYE_RHYME_FAMILIES.length, SPELLING_FAMILIES.length),
  rhymedPuzzlesPct: pct(rhymedPuzzles, keyedPuzzles.length),
};

// ---------------------------------------------------------------------------
// Homophones: pool words with identical first-listed pronunciations
// (src/data/pronunciations.json, from cmudict). Grouping is static; which
// spellings have been played is live.
// ---------------------------------------------------------------------------

const PRON = pronData.prons as Record<string, string>;

/** Pairs that sound alike only in some accents. cmudict records one General
 *  American pronunciation, where all of these merge, so it can't tell them
 *  apart from true homophones — this list is hand-classified from the
 *  well-documented mergers. */
const ACCENT_NOTES: Record<string, string> = {
  'MARRY/MERRY': 'Mary–marry–merry merger',
  'HAIRY/HARRY': 'Mary–marry–merry merger',
  'FAIRY/FERRY': 'Mary–marry–merry merger',
  'WHICH/WITCH': 'wine–whine merger',
  'WHITE/WIGHT': 'wine–whine merger',
  'CHALK/CHOCK': 'cot–caught merger',
  'SHONE/SHOWN': 'British SHONE rhymes with "gone"',
  'PLAIT/PLATE': 'British PLAIT sounds like "plat"',
  'CREAM/CREME': 'many say crème as "krem"',
};
/** One word in two spellings rather than two words that sound alike. */
const VARIANT_NOTES: Record<string, string> = {
  'FIBER/FIBRE': 'American vs British spelling',
  'FLIER/FLYER': 'accepted variants of each other',
};

export interface HomophonePair {
  words: [string, string];
  kind: 'universal' | 'accent' | 'variant';
  note: string | null;
  /** First date each spelling was the answer, or null if never. */
  played: [string | null, string | null];
  /** Squares where the two spellings carry the same letter. */
  sameSquares: number;
}

const firstPlayed = new Map<string, string>();
for (const r of ANSWERS) {
  const w = r.w.toUpperCase();
  if (!firstPlayed.has(w)) firstPlayed.set(w, r.d);
}

function pairHomophones(): HomophonePair[] {
  const by = new Map<string, string[]>();
  for (const w of POOL) {
    const p = PRON[w];
    if (!p) continue;
    if (!by.has(p)) by.set(p, []);
    by.get(p)!.push(w);
  }
  return [...by.values()]
    .filter((ws) => ws.length === 2)
    .map((ws) => {
      const [a, b] = ws.sort() as [string, string];
      const id = `${a}/${b}`;
      const kind = ACCENT_NOTES[id] ? 'accent' : VARIANT_NOTES[id] ? 'variant' : 'universal';
      return {
        words: [a, b] as [string, string],
        kind,
        note: ACCENT_NOTES[id] ?? VARIANT_NOTES[id] ?? null,
        played: [firstPlayed.get(a) ?? null, firstPlayed.get(b) ?? null] as [string | null, string | null],
        sameSquares: [...a].filter((c, i) => b[i] === c).length,
      } satisfies HomophonePair;
    })
    .sort((x, y) => x.words[0].localeCompare(y.words[0]));
}

/** Every homophone pair in the answer pool, alphabetical. */
export const HOMOPHONE_PAIRS: HomophonePair[] = pairHomophones();
/** Hand-classified entries — a test checks each one matched a real pair. */
export const HOMOPHONE_CLASSIFIED =
  Object.keys(ACCENT_NOTES).length + Object.keys(VARIANT_NOTES).length;
const sameLetters = (a: string, b: string) => [...a].sort().join() === [...b].sort().join();
/** How often each square (0-4) differs between the two spellings. */
export const HOMOPHONE_DIFF_BY_SQUARE: number[] = [0, 1, 2, 3, 4].map(
  (i) => HOMOPHONE_PAIRS.filter((p) => p.words[0][i] !== p.words[1][i]).length
);

const homophoneWords = new Set(HOMOPHONE_PAIRS.flatMap((p) => p.words));
const diffTotal = HOMOPHONE_DIFF_BY_SQUARE.reduce((a, n) => a + n, 0);

export const HOMOPHONE_STATS = {
  pairs: HOMOPHONE_PAIRS.length,
  universal: HOMOPHONE_PAIRS.filter((p) => p.kind === 'universal').length,
  accent: HOMOPHONE_PAIRS.filter((p) => p.kind === 'accent').length,
  variant: HOMOPHONE_PAIRS.filter((p) => p.kind === 'variant').length,
  bothPlayed: HOMOPHONE_PAIRS.filter((p) => p.played[0] && p.played[1]).length,
  onePlayed: HOMOPHONE_PAIRS.filter((p) => !p.played[0] !== !p.played[1]).length,
  neverPlayed: HOMOPHONE_PAIRS.filter((p) => !p.played[0] && !p.played[1]).length,
  /** Pairs that differ in exactly one square. */
  oneSquareApart: HOMOPHONE_PAIRS.filter((p) => p.sameSquares === 4).length,
  /** Pairs that are anagrams: the same five letters, rearranged. */
  anagrams: HOMOPHONE_PAIRS.filter((p) => sameLetters(...p.words)).length,
  /** Share of all differing squares that fall in squares 3 and 4. */
  middlePct: pct(HOMOPHONE_DIFF_BY_SQUARE[2]! + HOMOPHONE_DIFF_BY_SQUARE[3]!, diffTotal, 0),
  /** Puzzles whose answer has a homophone elsewhere in the pool. */
  puzzlesPct: pct(ANSWERS.filter((r) => homophoneWords.has(r.w.toUpperCase())).length, ANSWERS.length),
};

// ---------------------------------------------------------------------------
// Silent letters and other spelling/sound mismatches. The silent-letter rules
// live in scripts/generate-pronunciations.mjs (so the charts share them);
// which of those words have been played is worked out here, live.
// ---------------------------------------------------------------------------

const PRON_VARIANTS = pronData.variants as Record<string, string[]>;
const phones = (w: string) => PRON[w]!.split(' ');

export interface SilentFamily {
  /** The silent letter(s). */
  letter: string;
  /** Where it hides, e.g. "K before N". */
  pattern: string;
  words: string[];
  used: string[];
}

export const SILENT_FAMILIES: SilentFamily[] = (
  silentData.families as Omit<SilentFamily, 'used'>[]
).map((f) => ({ ...f, used: f.words.filter((w) => usedSet.has(w)) }));

const silentWords = new Set(SILENT_FAMILIES.flatMap((f) => f.words));
/** Pool words whose first letter is silent: the first sound you hear is not
 *  the letter in square 1. */
export const SILENT_START = silentData.silentStart as string[];

/** Sounds per word: how many phonemes each answer word is pronounced with. */
export const SOUND_COUNTS: Record<number, string[]> = {};
for (const w of KEYED) (SOUND_COUNTS[phones(w).length] ??= []).push(w);

export const SILENT_STATS = {
  words: silentWords.size,
  used: [...silentWords].filter((w) => usedSet.has(w)).length,
  families: SILENT_FAMILIES.length,
  silentStart: SILENT_START.length,
  /** Puzzles whose answer has at least one silent consonant (or U). */
  puzzlesPct: pct(ANSWERS.filter((r) => silentWords.has(r.w.toUpperCase())).length, ANSWERS.length),
  /** Answer words cmudict lists more than one way to say. */
  multiPron: Object.keys(PRON_VARIANTS).length,
  fewestSounds: Math.min(...Object.keys(SOUND_COUNTS).map(Number)),
  mostSounds: Math.max(...Object.keys(SOUND_COUNTS).map(Number)),
};

// ---------------------------------------------------------------------------
// First rows: how a starting word would have scored against every answer in
// the archive. Live — every new puzzle adds a row to each opener's record.
// ---------------------------------------------------------------------------

/** 0 = grey, 1 = yellow, 2 = green, scored the way Wordle does: greens first,
 *  then yellows from the letters left over (so a doubled letter in the guess
 *  can't claim more yellows than the answer has copies). */
export function scoreGuess(guess: string, answer: string): (0 | 1 | 2)[] {
  const res: (0 | 1 | 2)[] = [0, 0, 0, 0, 0];
  const left: Record<string, number> = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) res[i] = 2;
    else left[answer[i]!] = (left[answer[i]!] ?? 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] !== 2 && (left[guess[i]!] ?? 0) > 0) {
      res[i] = 1;
      left[guess[i]!]!--;
    }
  }
  return res;
}

const ROW_EMOJI = ['⬜', '🟨', '🟩'] as const;
export const rowEmoji = (row: (0 | 1 | 2)[]) => row.map((c) => ROW_EMOJI[c]).join('');

/** Popular openers: consonant-heavy and vowel-heavy, for contrast. */
export const OPENERS = ['SLATE', 'CRANE', 'STARE', 'RAISE', 'ADIEU', 'AUDIO'] as const;

export interface OpenerRows {
  word: string;
  anyGreenPct: string;
  allGreyPct: string;
  avgGreens: string;
  avgYellows: string;
  /** Distinct first rows this opener has produced, of 238 possible. */
  distinct: number;
  /** Most common first rows, as emoji, with their share of puzzles. */
  top: { row: string; pct: string }[];
  /** How often each square turned green, as a percentage. */
  greenBySquare: string[];
  /** Times each square turned green (raw counts, for "only twice" claims). */
  greenCounts: number[];
}

function openerRows(word: string): OpenerRows {
  const rows = ANSWERS.map((r) => scoreGuess(word, r.w.toUpperCase()));
  const n = rows.length;
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(rowEmoji(r), (counts.get(rowEmoji(r)) ?? 0) + 1);
  const greenCounts = [0, 1, 2, 3, 4].map((i) => rows.filter((r) => r[i] === 2).length);
  return {
    word,
    anyGreenPct: pct(rows.filter((r) => r.includes(2)).length, n),
    allGreyPct: pct(rows.filter((r) => r.every((c) => c === 0)).length, n),
    avgGreens: (rows.reduce((s, r) => s + r.filter((c) => c === 2).length, 0) / n).toFixed(2),
    avgYellows: (rows.reduce((s, r) => s + r.filter((c) => c === 1).length, 0) / n).toFixed(2),
    distinct: counts.size,
    top: [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([row, c]) => ({ row, pct: pct(c, n) })),
    greenBySquare: greenCounts.map((c) => pct(c, n, 0)),
    greenCounts,
  };
}

export const OPENER_ROWS: OpenerRows[] = OPENERS.map(openerRows);

export const GRID_STATS = {
  /** 3 colours in 5 squares. */
  rowsInTheory: 3 ** 5,
  /** Four greens and one yellow can't happen: the yellow letter would need a
   *  spot elsewhere in the answer, and every other spot is already green. */
  rowsPossible: 3 ** 5 - 5,
};

const endings = letterFrequencyAt(4);
const countOf = (table: { letter: string; count: number }[], letter: string) =>
  table.find((x) => x.letter === letter)?.count ?? 0;

/** Values post frontmatter can quote as {{key}} — STATS plus a few figures the
 *  title, description or FAQ need that the body computes inline. */
const FIGURES: Record<string, string | number | null> = {
  ...STATS,
  endE: countOf(endings, 'E'),
  endEPct: pct(countOf(endings, 'E'), ANSWERS.length),
  endY: countOf(endings, 'Y'),
  endT: countOf(endings, 'T'),
  endR: countOf(endings, 'R'),
  sOpens: countOf(letterFrequencyAt(0), 'S'),
  rhymeKeyed: RHYME_STATS.keyed,
  rhymedWords: RHYME_STATS.rhymed,
  rhymedPct: RHYME_STATS.rhymedPct,
  rhymeLoners: RHYME_STATS.loners,
  rhymeSets: RHYME_STATS.sets,
  biggestRhymeSet: RHYME_STATS.biggest,
  eyeFamilies: RHYME_STATS.eyeFamilies,
  spellingFamilies: RHYME_STATS.spellingFamilies,
  homophonePairs: HOMOPHONE_STATS.pairs,
  homophoneBothPlayed: HOMOPHONE_STATS.bothPlayed,
  homophoneUniversal: HOMOPHONE_STATS.universal,
  homophoneAccent: HOMOPHONE_STATS.accent,
  silentWords: SILENT_STATS.words,
  silentFamilies: SILENT_STATS.families,
  multiPron: SILENT_STATS.multiPron,
  silentStart: SILENT_STATS.silentStart,
  slateAnyGreenPct: OPENER_ROWS.find((o) => o.word === 'SLATE')!.anyGreenPct,
  slateAllGreyPct: OPENER_ROWS.find((o) => o.word === 'SLATE')!.allGreyPct,
  adieuAnyGreenPct: OPENER_ROWS.find((o) => o.word === 'ADIEU')!.anyGreenPct,
  rowsPossible: GRID_STATS.rowsPossible,
};

/** Fill {{key}} placeholders in post frontmatter from FIGURES.
 *
 *  Frontmatter is static YAML and can't hold an expression, so its numbers
 *  used to freeze on publish day while the body stayed live — the same page
 *  then contradicted itself, title and FAQ schema included. Applied where the
 *  frontmatter is rendered (post page, blog index, RSS), not in the collection
 *  schema: Astro caches transformed entries, and an unchanged post would keep
 *  stale numbers. An unknown key throws — that is an authoring typo, and it
 *  should fail the build rather than ship "{{x}}". */
export function fillStats(text: string): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    const v = FIGURES[key];
    if (v === undefined || v === null) {
      throw new Error(`Unknown or empty blog figure {{${key}}} in: ${text.slice(0, 80)}`);
    }
    return typeof v === 'number' ? v.toLocaleString('en-US') : v;
  });
}

interface PostText {
  title: string;
  metaTitle?: string;
  description: string;
  faqs: { q: string; a: string }[];
}

/** A post's frontmatter with every quotable field filled. */
export function filledPost<T extends PostText>(data: T): T {
  return {
    ...data,
    title: fillStats(data.title),
    metaTitle: data.metaTitle && fillStats(data.metaTitle),
    description: fillStats(data.description),
    faqs: data.faqs.map((f) => ({ q: fillStats(f.q), a: fillStats(f.a) })),
  };
}
