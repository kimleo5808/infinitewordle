// Custom Wordle: the link format, the checks on a creator's word, and the
// difficulty reading shown while they type.
//
// The link only obfuscates the word (XOR + base64url) so it cannot be read at
// a glance; anyone who wants to can still decode it. The page says so.
//
// The difficulty solver is the same one scripts/generate-length-stats.mjs
// runs, so the readings agree with the numbers quoted on the page.

export const MIN_LETTERS = 3;
export const MAX_LETTERS = 11;
export const MIN_GUESSES = 4;
export const MAX_GUESSES = 8;
export const DEFAULT_GUESSES = 6;
export const HINT_MAX = 60;

export interface CustomPuzzle {
  word: string;
  guesses: number;
  hint: string;
}

const KEY = 'infinitewordle';

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function xor(bytes: Uint8Array): Uint8Array {
  return bytes.map((b, i) => b ^ KEY.charCodeAt(i % KEY.length));
}

export function encodePuzzle({ word, guesses, hint }: CustomPuzzle): string {
  const payload: { w: string; g: number; h?: string } = { w: word, g: guesses };
  if (hint) payload.h = hint;
  return toBase64Url(xor(new TextEncoder().encode(JSON.stringify(payload))));
}

/** The puzzle in a link, or null if the link is broken or out of range. */
export function decodePuzzle(code: string): CustomPuzzle | null {
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(code)) return null;
    const raw = JSON.parse(new TextDecoder().decode(xor(fromBase64Url(code)))) as {
      w?: unknown;
      g?: unknown;
      h?: unknown;
    };
    const word = typeof raw.w === 'string' ? raw.w : '';
    const guesses = typeof raw.g === 'number' ? raw.g : NaN;
    const hint = typeof raw.h === 'string' ? raw.h.slice(0, HINT_MAX) : '';
    if (checkShape(word) !== null) return null;
    if (!Number.isInteger(guesses) || guesses < MIN_GUESSES || guesses > MAX_GUESSES) return null;
    return { word, guesses, hint };
  } catch {
    return null;
  }
}

/** Upper-case letters only, at most MAX_LETTERS of them. */
export function normalizeWord(input: string): string {
  return input.toUpperCase().replace(/[^A-Z]/g, '').slice(0, MAX_LETTERS);
}

export type WordProblem = 'short' | 'long' | 'letters' | 'blocked';

function checkShape(word: string): WordProblem | null {
  if (!/^[A-Z]*$/.test(word)) return 'letters';
  if (word.length < MIN_LETTERS) return 'short';
  if (word.length > MAX_LETTERS) return 'long';
  return null;
}

/** FNV-1a, so the blocklist ships as hashes rather than as the words. */
export function hashWord(word: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < word.length; i++) {
    h ^= word.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function checkWord(word: string, blocked: ReadonlySet<string>): WordProblem | null {
  return checkShape(word) ?? (blocked.has(hashWord(word)) ? 'blocked' : null);
}

// --- Difficulty ------------------------------------------------------------

/** Wordle colors as a string of 2 (green), 1 (yellow), 0 (gray). */
export function feedback(guess: string, answer: string): string {
  const n = guess.length;
  const res = new Array<number>(n).fill(0);
  const left: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    if (guess[i] === answer[i]) res[i] = 2;
    else left[answer[i]!] = (left[answer[i]!] ?? 0) + 1;
  }
  for (let i = 0; i < n; i++) {
    const c = guess[i]!;
    if (res[i] === 0 && (left[c] ?? 0) > 0) {
      res[i] = 1;
      left[c]!--;
    }
  }
  return res.join('');
}

/** The candidate that splits the others into the most color patterns. */
function bestGuess(cands: readonly string[]): string {
  if (cands.length <= 2) return cands[0]!;
  let best = cands[0]!;
  let bestSplits = -1;
  for (const g of cands) {
    const patterns = new Set<string>();
    for (const a of cands) patterns.add(feedback(g, a));
    if (patterns.size > bestSplits) {
      bestSplits = patterns.size;
      best = g;
      if (bestSplits === cands.length) break;
    }
  }
  return best;
}

/** Guesses the solver needs, opening with `opener`, if `pool` holds every possible answer. */
export function solverGuesses(answer: string, pool: readonly string[], opener: string): number {
  let cands = pool;
  let guess = opener;
  for (let n = 1; n <= 30; n++) {
    if (guess === answer) return n;
    const fb = feedback(guess, answer);
    cands = cands.filter((w) => feedback(guess, w) === fb);
    if (cands.length === 0) break;
    guess = bestGuess(cands);
  }
  return Infinity;
}

export interface Family {
  /** The word with its open square as "_", e.g. "_ATCH". */
  pattern: string;
  /** Every answer in the family, including the word itself. */
  members: string[];
}

/** The largest group of answers that differ from `word` in one square only. */
export function largestFamily(word: string, pool: readonly string[]): Family {
  let best: Family = { pattern: word, members: [word] };
  for (let i = 0; i < word.length; i++) {
    const pattern = word.slice(0, i) + '_' + word.slice(i + 1);
    const members = pool.filter(
      (w) => w.length === word.length && w.slice(0, i) === word.slice(0, i) && w.slice(i + 1) === word.slice(i + 1)
    );
    if (!members.includes(word)) members.push(word);
    if (members.length > best.members.length) best = { pattern, members };
  }
  return best;
}

export type Level = 'easy' | 'fair' | 'tricky' | 'hard';

export interface Difficulty {
  /** null for words outside the dictionary, which the solver cannot judge fairly. */
  level: Level | null;
  solverGuesses: number;
  family: Family;
  inDictionary: boolean;
  /** In the answer pool, i.e. a word most players know. */
  common: boolean;
  /** The solver needs more guesses than the puzzle allows. */
  overLimit: boolean;
}

/** A family this size can outlast six guesses tried one at a time. */
export const TRAP_FAMILY = 6;

export function levelFor(guesses: number, familySize: number): Level {
  const byGuesses: Level = guesses <= 3 ? 'easy' : guesses === 4 ? 'fair' : guesses === 5 ? 'tricky' : 'hard';
  if (familySize >= TRAP_FAMILY && (byGuesses === 'easy' || byGuesses === 'fair')) return 'tricky';
  return byGuesses;
}

export function rateWord(
  word: string,
  { pool, dictionary, opener, maxGuesses }: { pool: readonly string[]; dictionary: ReadonlySet<string>; opener: string; maxGuesses: number }
): Difficulty {
  const common = pool.includes(word);
  const inDictionary = common || dictionary.has(word);
  const candidates = common ? pool : [...pool, word];
  const guesses = solverGuesses(word, candidates, opener);
  const family = largestFamily(word, candidates);
  return {
    level: inDictionary ? levelFor(guesses, family.members.length) : null,
    solverGuesses: guesses,
    family,
    inDictionary,
    common,
    overLimit: guesses > maxGuesses,
  };
}
