// Shared data access for the programmatic word-list cluster
// (T1: "5 letter words starting with [X]"). Used by the page template's
// getStaticPaths and by the /words/ hub.

import data from '../data/wordlist-starting.json';

export interface WordEntry {
  w: string;
  a: boolean;
}
export interface LetterData {
  n: number;
  m: number;
  openers: { w: string; pct: number }[];
  vowels: Record<string, number>;
  endings: { l: string; count: number }[];
  words: WordEntry[];
}

export const ALL_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** Rollout batch — letters live now. Rule: answer-eligible count (m) ≥ 80,
 *  i.e. enough real answer words to carry a substantive page. Scale by adding
 *  letters here as each batch is reviewed. Thin letters (j/k/q/u/x/y/z/…) are
 *  deferred until their template content is fleshed out. */
export const ROLLOUT: string[] = [
  's', 'c', 'b', 't', 'p', 'a', 'f', 'g', 'd', 'm', 'r', 'l', 'w',
];

export const LIVE = new Set(ROLLOUT);

const LETTERS = data.letters as Record<string, LetterData>;

export function getLetterData(letter: string): LetterData {
  const d = LETTERS[letter.toLowerCase()];
  if (!d) throw new Error(`No word-list data for letter "${letter}"`);
  return d;
}

export const POOL_ANSWERS = data.poolAnswers as number;
export const POOL_VALID = data.poolValid as number;
