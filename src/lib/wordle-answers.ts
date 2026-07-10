// Archive data access + build-time statistics for the Wordle answer cluster.
// Reads the lean src/data/wordle-answers.json ({ n, d, w, m? }) and derives the
// analytics that power /wordle-answers/ (the unique "Answer Statistics" asset)
// and the "today / recent" slices used by the daily pages.

import raw from '../data/wordle-answers.json';

export interface AnswerRow {
  /** puzzle number (days_since_launch) */
  n: number;
  /** print date, YYYY-MM-DD */
  d: string;
  /** answer, uppercase */
  w: string;
  /** optional short definition (best-effort, only on some rows) */
  m?: string;
}

/** All answers, ascending by puzzle number (the JSON is written pre-sorted). */
export const ANSWERS: AnswerRow[] = (raw as AnswerRow[])
  .slice()
  .sort((a, b) => a.n - b.n);

/** The most recent answer (highest puzzle number). */
export function latestAnswer(): AnswerRow {
  return ANSWERS[ANSWERS.length - 1]!;
}

/** The row immediately before `n`, or null. */
export function previousAnswer(n: number): AnswerRow | null {
  let prev: AnswerRow | null = null;
  for (const r of ANSWERS) {
    if (r.n >= n) break;
    prev = r;
  }
  return prev;
}

/** The `count` most recent answers, newest first. */
export function recentAnswers(count: number): AnswerRow[] {
  return ANSWERS.slice(-count).reverse();
}

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export interface LetterStat {
  letter: string;
  count: number;
  pct: number;
}
export interface VowelBucket {
  vowels: number;
  words: number;
  pct: number;
}
export interface ArchiveStats {
  total: number;
  firstDate: string;
  latestDate: string;
  /** Frequency of the FIRST letter across all answers, desc. */
  startFreq: LetterStat[];
  /** Frequency of the LAST letter across all answers, desc. */
  endFreq: LetterStat[];
  /** Overall letter frequency (every position), desc. */
  letterFreq: LetterStat[];
  /** Distribution by number of vowel positions (0–5). */
  vowelDist: VowelBucket[];
  /** Share of answers that repeat at least one letter. */
  repeatCount: number;
  repeatPct: number;
  mostCommonStart: LetterStat;
  mostCommonEnd: LetterStat;
  /** Letters that have NEVER started an answer (a genuine Wordle-trivia asset). */
  neverStarted: string[];
}

function freq(counts: Map<string, number>, total: number): LetterStat[] {
  return ALPHA.map((letter) => {
    const count = counts.get(letter) ?? 0;
    return { letter, count, pct: total ? Math.round((count / total) * 1000) / 10 : 0 };
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));
}

export interface RepeatEntry {
  word: string;
  /** The immediately-previous time this word was the answer. */
  prevNum: number;
  prevDate: string;
  /** The puzzle number where it came back. */
  repeatNum: number;
  repeatDate: string;
  /** Puzzles between the two appearances. */
  gap: number;
}

/**
 * Every answer that has appeared more than once, in order of the repeat.
 * The NYT began recycling solutions on 2026-02-02 (#1689) after the original
 * ~2,300-word pool ran low — this powers /wordle-repeated-answers/.
 */
export function computeRepeats(): RepeatEntry[] {
  const seen = new Map<string, { n: number; d: string }>();
  const out: RepeatEntry[] = [];
  for (const r of ANSWERS) {
    const prev = seen.get(r.w);
    if (prev) {
      out.push({
        word: r.w,
        prevNum: prev.n,
        prevDate: prev.d,
        repeatNum: r.n,
        repeatDate: r.d,
        gap: r.n - prev.n,
      });
    }
    seen.set(r.w, { n: r.n, d: r.d }); // update to latest so 3rd+ repeats gap correctly
  }
  return out;
}

/** Compute all archive-wide statistics. Cheap; run once at build. */
export function computeArchiveStats(): ArchiveStats {
  const total = ANSWERS.length;
  const start = new Map<string, number>();
  const end = new Map<string, number>();
  const all = new Map<string, number>();
  const vowelBuckets = new Map<number, number>();
  let repeatCount = 0;

  for (const { w } of ANSWERS) {
    const letters = w.split('');
    const first = letters[0]!;
    const last = letters[letters.length - 1]!;
    start.set(first, (start.get(first) ?? 0) + 1);
    end.set(last, (end.get(last) ?? 0) + 1);
    let vc = 0;
    for (const ch of letters) {
      all.set(ch, (all.get(ch) ?? 0) + 1);
      if (VOWELS.has(ch)) vc++;
    }
    vowelBuckets.set(vc, (vowelBuckets.get(vc) ?? 0) + 1);
    if (new Set(letters).size < letters.length) repeatCount++;
  }

  const startFreq = freq(start, total);
  const endFreq = freq(end, total);
  const vowelDist: VowelBucket[] = [];
  for (let v = 0; v <= 5; v++) {
    const words = vowelBuckets.get(v) ?? 0;
    if (words > 0) {
      vowelDist.push({ vowels: v, words, pct: Math.round((words / total) * 1000) / 10 });
    }
  }

  return {
    total,
    firstDate: ANSWERS[0]?.d ?? '',
    latestDate: latestAnswer().d,
    startFreq,
    endFreq,
    letterFreq: freq(all, total),
    vowelDist,
    repeatCount,
    repeatPct: total ? Math.round((repeatCount / total) * 1000) / 10 : 0,
    mostCommonStart: startFreq[0]!,
    mostCommonEnd: endFreq[0]!,
    neverStarted: ALPHA.filter((l) => !start.has(l)),
  };
}
