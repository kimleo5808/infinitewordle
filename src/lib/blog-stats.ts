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
