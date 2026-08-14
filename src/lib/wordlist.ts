// Shared data access for the programmatic word-list cluster
// (T1: "5 letter words starting with [X]"). Used by the page template's
// getStaticPaths and by the /words/ hub.

import data from '../data/wordlist-starting.json';
import endData from '../data/wordlist-ending.json';
import withData from '../data/wordlist-contains.json';
import comboData from '../data/wordlist-combo.json';
import pairData from '../data/wordlist-pair.json';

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

// === Contains / with (T3) ===
export interface ContainsLetterData {
  n: number;
  m: number;
  openers: { w: string; pct: number }[];
  vowels: Record<string, number>;
  /** position-frequency: how often the letter sits in each slot (1–5);
   *  counts each occurrence, so double-letter words contribute twice. */
  posDist: Record<string, number>;
  /** count of words containing the letter at least twice. */
  doubles: number;
  words: WordEntry[];
}

const LETTERS_WITH = withData.letters as Record<string, ContainsLetterData>;

export function getContainsLetterData(letter: string): ContainsLetterData {
  const d = LETTERS_WITH[letter.toLowerCase()];
  if (!d) throw new Error(`No contains word-list data for letter "${letter}"`);
  return d;
}

// === Combination start+end (T4) — words that start with X AND end with Y ===
// First and last tiles are fixed (two green squares), so the variable axis is
// the middle three letters. Grouped/labelled by the 2nd letter.
export interface ComboData {
  start: string;
  end: string;
  n: number;
  m: number;
  openers: { w: string; pct: number }[];
  vowels: Record<string, number>;
  /** 2nd-letter frequency — the slot right after the fixed start. */
  seconds: { l: string; count: number }[];
  words: WordEntry[];
}

const COMBOS = comboData.combos as Record<string, ComboData>;

export function getComboData(start: string, end: string): ComboData {
  const d = COMBOS[`${start.toLowerCase()}-${end.toLowerCase()}`];
  if (!d) throw new Error(`No combo word-list data for "${start}-${end}"`);
  return d;
}

/** Every (start,end) pair that cleared the word-count floor and gets a page. */
export const ALL_COMBOS: { start: string; end: string }[] = Object.values(COMBOS)
  .map((c) => ({ start: c.start, end: c.end }))
  .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

/** Full records for every combo — see ALL_PAIR_DATA. Build-time only. */
export const ALL_COMBO_DATA: ComboData[] = Object.values(COMBOS);

/** Which (start,end) pairs are built now — the full pruned set (>= 8 words). */
export const COMBO_ROLLOUT: { start: string; end: string }[] = ALL_COMBOS;

/** Pairs that are actually built right now — cross-links must only point here,
 *  or they 404 until the full rollout. */
const LIVE_COMBO_SET = new Set(COMBO_ROLLOUT.map((c) => `${c.start}-${c.end}`));

/** For a fixed start, the other *built* endings (for cross-links). */
export function endingsForStart(start: string): string[] {
  return ALL_COMBOS.filter(
    (c) => c.start === start.toLowerCase() && LIVE_COMBO_SET.has(`${c.start}-${c.end}`)
  ).map((c) => c.end);
}

/** For a fixed end, the other *built* starts (for cross-links). */
export function startsForEnding(end: string): string[] {
  return ALL_COMBOS.filter(
    (c) => c.end === end.toLowerCase() && LIVE_COMBO_SET.has(`${c.start}-${c.end}`)
  ).map((c) => c.start);
}

/** Is there a built/known page for this pair? (gate cross-links to live pages) */
export function hasComboPage(start: string, end: string): boolean {
  return `${start.toLowerCase()}-${end.toLowerCase()}` in COMBOS;
}

// === Two-letter combination (T5) — words containing BOTH X and Y, any position ===
// The "two yellow tiles" scenario. Unordered pair, keyed x-y with x < y.
export interface PairData {
  x: string;
  y: string;
  n: number;
  m: number;
  openers: { w: string; pct: number }[];
  vowels: Record<string, number>;
  /** position frequency (slots 1-5) of X across the set. */
  posX: Record<string, number>;
  /** position frequency (slots 1-5) of Y across the set. */
  posY: Record<string, number>;
  words: WordEntry[];
}

const PAIRS = pairData.pairs as Record<string, PairData>;

/** Normalise a pair to its canonical x-y key (alphabetical order). */
export function pairKey(a: string, b: string): string {
  const [x, y] = [a.toLowerCase(), b.toLowerCase()].sort();
  return `${x}-${y}`;
}

export function getPairData(a: string, b: string): PairData {
  const d = PAIRS[pairKey(a, b)];
  if (!d) throw new Error(`No pair word-list data for "${a}-${b}"`);
  return d;
}

/** Every letter pair that cleared the floor and gets a page (x < y). */
export const ALL_PAIRS: { x: string; y: string }[] = Object.values(PAIRS)
  .map((p) => ({ x: p.x, y: p.y }))
  .sort((a, b) => a.x.localeCompare(b.x) || a.y.localeCompare(b.y));

/** Full records for every pair — the narrative layer needs the whole set to
 *  work out where a given pair sits in the size distribution. Build-time only. */
export const ALL_PAIR_DATA: PairData[] = Object.values(PAIRS);

/** Which pairs are built now — the full pruned set. */
export const PAIR_ROLLOUT: { x: string; y: string }[] = ALL_PAIRS;

const LIVE_PAIR_SET = new Set(PAIR_ROLLOUT.map((p) => `${p.x}-${p.y}`));

/** The other *built* letters that pair with the given letter (for cross-links). */
export function partnersForLetter(letter: string): string[] {
  const l = letter.toLowerCase();
  return ALL_PAIRS.filter(
    (p) => (p.x === l || p.y === l) && LIVE_PAIR_SET.has(`${p.x}-${p.y}`)
  ).map((p) => (p.x === l ? p.y : p.x));
}

export function hasPairPage(a: string, b: string): boolean {
  return pairKey(a, b) in PAIRS;
}
