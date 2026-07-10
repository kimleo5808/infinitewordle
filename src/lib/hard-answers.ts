// Objective "hardness" analysis of the Wordle answer pool for
// /hardest-wordle-answers/. Everything here is computed from the real answer
// list (answers.json), not a subjective ranking — the differentiator is the
// "trap family" analysis: groups of answers that share a rhyme, where locking
// the ending still leaves many possible words and too few guesses to try them.

import answersRaw from '../data/answers.json';

const ANSWERS: string[] = (answersRaw as string[]).map((w) => w.toUpperCase());

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const RARE = ['J', 'Q', 'X', 'Z'] as const;

export interface TrapFamily {
  /** The shared ending, e.g. "IGHT" (last four letters). */
  ending: string;
  words: string[];
  /** The distinguishing first letters you must tell apart, e.g. F,L,M,N,R,S,T. */
  distinguishers: string[];
}

/**
 * Answer groups that share their last four letters, with ≥minSize members.
 * These are the genuine streak-killers: once the ending is green, you may have
 * 5–9 candidate words and only a couple of guesses left.
 */
export function trapFamilies(minSize = 5): TrapFamily[] {
  const groups = new Map<string, string[]>();
  for (const w of ANSWERS) {
    const key = w.slice(1); // last four letters
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(w);
  }
  return [...groups.entries()]
    .filter(([, v]) => v.length >= minSize)
    .map(([ending, words]) => ({
      ending,
      words: words.slice().sort(),
      distinguishers: words
        .map((w) => w[0]!)
        .filter((c, i, a) => a.indexOf(c) === i)
        .sort(),
    }))
    .sort((a, b) => b.words.length - a.words.length || a.ending.localeCompare(b.ending));
}

export interface RareLetterGroup {
  letter: string;
  count: number;
  examples: string[];
}

/** Answers containing each of the rarest letters (J, Q, X, Z). */
export function rareLetterGroups(): RareLetterGroup[] {
  return RARE.map((letter) => {
    const list = ANSWERS.filter((w) => w.includes(letter)).sort();
    return { letter, count: list.length, examples: list };
  });
}

export interface HardCounts {
  total: number;
  oneVowel: number;
  oneVowelExamples: string[];
  repeated: number;
  repeatedExamples: string[];
  noRareTotalJQXZ: number;
}

/** Headline counts for the intro + category sections. */
export function hardCounts(): HardCounts {
  const oneVowelList = ANSWERS.filter(
    (w) => [...w].filter((c) => VOWELS.has(c)).length <= 1
  );
  const repeatedList = ANSWERS.filter((w) => new Set(w).size < w.length);
  const rareTotal = ANSWERS.filter((w) =>
    [...w].some((c) => (RARE as readonly string[]).includes(c))
  ).length;
  return {
    total: ANSWERS.length,
    oneVowel: oneVowelList.length,
    oneVowelExamples: oneVowelList.slice(0, 12),
    repeated: repeatedList.length,
    repeatedExamples: repeatedList.slice(0, 12),
    noRareTotalJQXZ: rareTotal,
  };
}
