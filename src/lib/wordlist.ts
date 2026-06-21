// Shared data access for the programmatic word-list cluster
// (T1: "5 letter words starting with [X]"). Used by the page template's
// getStaticPaths and by the /words/ hub.

import data from '../data/wordlist-starting.json';
import endData from '../data/wordlist-ending.json';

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
export interface EndingLetterData {
  n: number;
  m: number;
  rank: number;
  openers: { w: string; pct: number }[];
  vowels: Record<string, number>;
  penults: { l: string; count: number }[];
  words: WordEntry[];
}

export const ALL_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** Rollout batch — letters live now. Full A–Z: every page carries the same
 *  ~1,500-word templated body plus its own per-letter data, so even the thin
 *  letters (q/x/z/…) clear the content floor. */
export const ROLLOUT: string[] = 'abcdefghijklmnopqrstuvwxyz'.split('');

export const LIVE = new Set(ROLLOUT);

const LETTERS = data.letters as Record<string, LetterData>;

export function getLetterData(letter: string): LetterData {
  const d = LETTERS[letter.toLowerCase()];
  if (!d) throw new Error(`No word-list data for letter "${letter}"`);
  return d;
}

export const POOL_ANSWERS = data.poolAnswers as number;
export const POOL_VALID = data.poolValid as number;

// === Ending-in (T2) ===
const LETTERS_END = endData.letters as Record<string, EndingLetterData>;

export function getEndingLetterData(letter: string): EndingLetterData {
  const d = LETTERS_END[letter.toLowerCase()];
  if (!d) throw new Error(`No ending word-list data for letter "${letter}"`);
  return d;
}

/** Global ending-frequency ranking (e.g. S is the #1 ending). */
export const ENDING_RANKING = endData.endingRanking as { l: string; count: number }[];
