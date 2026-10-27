// Word search generation.
//
// Seeded, so a puzzle number always rebuilds the same grid: the first puzzle
// on each page is rendered at build time and hydrates unchanged, and a shared
// link (?p=classic-hard-1042) opens exactly the grid it names.
//
// Every grid is checked before it is used: each hidden word must appear
// exactly once, reading in any of the eight directions. Random filler spells
// short words like DEW or OAK a second time more often than you'd guess
// (several percent of hard grids — scripts/generate-wordsearch-stats.mjs
// measures it), and a word "found" in the wrong place feels like a bug.
//
// No imports: scripts/generate-wordsearch-stats.mjs loads this file directly
// with Node's type stripping, so the published figures come from this code.

export type Level = 'easy' | 'medium' | 'hard';
export type Direction = readonly [dr: number, dc: number];

export interface Cell {
  row: number;
  col: number;
}

export interface Placement {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
}

export interface Puzzle {
  level: Level;
  seed: number;
  size: number;
  /** One string per row, `size` letters each. */
  grid: string[];
  /** Hidden words, longest first. */
  placements: Placement[];
}

export interface LevelRules {
  size: number;
  words: number;
  maxLength: number;
  directions: readonly Direction[];
}

export const ALL_DIRECTIONS: readonly Direction[] = [
  [0, 1], [1, 0], [1, 1], [-1, 1],
  [0, -1], [-1, 0], [-1, -1], [1, -1],
];

export const LEVELS: Record<Level, LevelRules> = {
  // Across and down only, the way early readers scan a page.
  easy: { size: 10, words: 8, maxLength: 8, directions: [[0, 1], [1, 0]] },
  // Adds both forward diagonals; nothing reads backwards yet.
  medium: { size: 12, words: 12, maxLength: 10, directions: [[0, 1], [1, 0], [1, 1], [-1, 1]] },
  hard: { size: 15, words: 16, maxLength: 12, directions: ALL_DIRECTIONS },
};

export const LEVEL_ORDER: readonly Level[] = ['easy', 'medium', 'hard'];

export const MIN_WORD_LENGTH = 3;
export const MAX_SEED = 9999;

// Rough English letter frequencies, per ~100 letters. Filler drawn this way
// reads like text and hides words the way real letters do; uniform A–Z
// filler is thick with Q, X and Z, which makes every real word stand out.
const LETTER_WEIGHTS: Record<string, number> = {
  E: 12, T: 9, A: 8, O: 7, I: 7, N: 7, S: 6, H: 6, R: 6, D: 4, L: 4, C: 3, U: 3,
  M: 3, W: 2, F: 2, G: 2, Y: 2, P: 2, B: 2, V: 1, K: 1, J: 1, X: 1, Q: 1, Z: 1,
};
const FILL_LETTERS = Object.entries(LETTER_WEIGHTS)
  .map(([letter, weight]) => letter.repeat(weight))
  .join('');

// Filler is random, so it can spell something nobody wants on a classroom
// worksheet. Grids containing any of these, in any direction, are refilled.
const UNWANTED = [
  'ASS', 'CUM', 'FAG', 'SEX', 'TIT', 'COCK', 'CUNT', 'DICK', 'FUCK', 'JIZZ', 'NAZI',
  'PISS', 'PORN', 'RAPE', 'SHIT', 'SLUT', 'TITS', 'TWAT', 'WANK', 'BOOB', 'PENIS', 'WHORE',
];

const PLACE_TRIES = 300;
const FILL_TRIES = 40;
const LAYOUT_TRIES = 60;

/** mulberry32: small, fast, and good enough for shuffling letters. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a, so the same puzzle number differs between themes and levels. */
function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const reverse = (w: string) => [...w].reverse().join('');

/** True if either word, read either way, sits inside the other. */
function nested(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return long.includes(short) || long.includes(reverse(short));
}

/** Words of a theme that fit a level, uppercased and de-duplicated. */
export function eligibleWords(words: readonly string[], level: Level): string[] {
  const { maxLength } = LEVELS[level];
  const seen = new Set<string>();
  for (const w of words) {
    const word = w.toUpperCase();
    if (/^[A-Z]+$/.test(word) && word.length >= MIN_WORD_LENGTH && word.length <= maxLength) {
      seen.add(word);
    }
  }
  return [...seen];
}

function pickWords(pool: readonly string[], count: number, rand: () => number): string[] | null {
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  // A word inside another (SNOW in SNOWMAN) would be found twice, so never
  // pick both.
  const chosen: string[] = [];
  for (const w of shuffled) {
    if (chosen.some((c) => nested(c, w))) continue;
    chosen.push(w);
    if (chosen.length === count) return chosen;
  }
  return null;
}

function placeWords(
  words: readonly string[],
  rules: LevelRules,
  rand: () => number
): { cells: string[][]; placements: Placement[] } | null {
  const { size, directions } = rules;
  const cells = Array.from({ length: size }, () => Array<string>(size).fill(''));
  const placements: Placement[] = [];
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    let placed = false;
    for (let t = 0; t < PLACE_TRIES && !placed; t++) {
      const [dr, dc] = directions[Math.floor(rand() * directions.length)]!;
      const row = Math.floor(rand() * size);
      const col = Math.floor(rand() * size);
      const endRow = row + dr * (word.length - 1);
      const endCol = col + dc * (word.length - 1);
      if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue;
      let fits = true;
      for (let i = 0; i < word.length && fits; i++) {
        const ch = cells[row + dr * i]![col + dc * i]!;
        if (ch && ch !== word[i]) fits = false;
      }
      if (!fits) continue;
      for (let i = 0; i < word.length; i++) cells[row + dr * i]![col + dc * i] = word[i]!;
      placements.push({ word, row, col, dr, dc });
      placed = true;
    }
    if (!placed) return null;
  }
  return { cells, placements };
}

function fillGrid(cells: readonly string[][], rand: () => number): string[] {
  return cells.map((row) =>
    row.map((ch) => ch || FILL_LETTERS[Math.floor(rand() * FILL_LETTERS.length)]!).join('')
  );
}

/** How many times `word` can be read in the grid, in any of the 8 directions. */
export function countOccurrences(grid: readonly string[], word: string): number {
  const size = grid.length;
  let n = 0;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (grid[row]![col] !== word[0]) continue;
      for (const [dr, dc] of ALL_DIRECTIONS) {
        const endRow = row + dr * (word.length - 1);
        const endCol = col + dc * (word.length - 1);
        if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue;
        let match = true;
        for (let i = 1; i < word.length && match; i++) {
          if (grid[row + dr * i]![col + dc * i] !== word[i]) match = false;
        }
        if (match) n++;
      }
    }
  }
  // A palindrome reads the same both ways along one line: count the line once.
  return word === reverse(word) ? n / 2 : n;
}

function isClean(grid: readonly string[], placements: readonly Placement[]): boolean {
  // An unwanted string inside a real hidden word (the ASS in GRASS) is part
  // of the puzzle, not an accident, so only check the others.
  const unwanted = UNWANTED.filter((u) => !placements.some((p) => nested(u, p.word)));
  return (
    placements.every((p) => countOccurrences(grid, p.word) === 1) &&
    unwanted.every((w) => countOccurrences(grid, w) === 0)
  );
}

/**
 * Build the puzzle for (theme words, level, seed). `salt` should be the theme
 * id, so puzzle No. 1 of two themes are different grids. Throws if the theme
 * has too few usable words for the level; the theme tests guard against that.
 *
 * `check: false` returns the first filled grid without the duplicate and
 * rude-word checks. Only the stats script uses it, to measure what the check
 * prevents; never show such a grid to a player.
 */
export function generatePuzzle(
  words: readonly string[],
  level: Level,
  seed: number,
  salt = '',
  { check = true }: { check?: boolean } = {}
): Puzzle {
  const rules = LEVELS[level];
  const pool = eligibleWords(words, level);
  const rand = seededRandom(hashString(`${salt}:${level}:${seed}`));
  for (let attempt = 0; attempt < LAYOUT_TRIES; attempt++) {
    const chosen = pickWords(pool, rules.words, rand);
    if (!chosen) break;
    const layout = placeWords(chosen, rules, rand);
    if (!layout) continue;
    for (let f = 0; f < FILL_TRIES; f++) {
      const grid = fillGrid(layout.cells, rand);
      if (!check || isClean(grid, layout.placements)) {
        return { level, seed, size: rules.size, grid, placements: layout.placements };
      }
    }
  }
  throw new Error(`Could not build a ${level} word search from ${pool.length} words (seed ${seed})`);
}

/** Last cell of a placement. */
export function endOf(p: Placement): Cell {
  return { row: p.row + p.dr * (p.word.length - 1), col: p.col + p.dc * (p.word.length - 1) };
}

/** Cells from a to b if they lie on one of the 8 lines, else null. */
export function lineBetween(a: Cell, b: Cell): Cell[] | null {
  const dRow = b.row - a.row;
  const dCol = b.col - a.col;
  if (dRow === 0 && dCol === 0) return null;
  if (dRow !== 0 && dCol !== 0 && Math.abs(dRow) !== Math.abs(dCol)) return null;
  const steps = Math.max(Math.abs(dRow), Math.abs(dCol));
  const sr = Math.sign(dRow);
  const sc = Math.sign(dCol);
  return Array.from({ length: steps + 1 }, (_, i) => ({ row: a.row + sr * i, col: a.col + sc * i }));
}

/**
 * Index of the placement the selection a→b covers, read either way, or -1.
 * Works for a word in any direction, so selecting backwards still counts.
 */
export function matchSelection(puzzle: Puzzle, a: Cell, b: Cell): number {
  return puzzle.placements.findIndex((p) => {
    const end = endOf(p);
    const forward = p.row === a.row && p.col === a.col && end.row === b.row && end.col === b.col;
    const backward = p.row === b.row && p.col === b.col && end.row === a.row && end.col === a.col;
    return forward || backward;
  });
}

/**
 * Where a drag from `start` ends, given the pointer position in cell units
 * (row and column as fractions). Snaps to the nearest of the 8 directions and
 * clamps to the grid, so a slightly wobbly diagonal drag still works.
 */
export function snapDrag(start: Cell, pointerRow: number, pointerCol: number, size: number): Cell {
  const dy = pointerRow - (start.row + 0.5);
  const dx = pointerCol - (start.col + 0.5);
  if (Math.hypot(dx, dy) < 0.5) return start;
  const octant = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const dr = Math.round(Math.sin((octant * Math.PI) / 4));
  const dc = Math.round(Math.cos((octant * Math.PI) / 4));
  // Project the pointer onto the chosen direction to get the step count.
  const steps = Math.round((dx * dc + dy * dr) / (dr !== 0 && dc !== 0 ? 2 : 1));
  let n = Math.max(0, steps);
  while (n > 0) {
    const row = start.row + dr * n;
    const col = start.col + dc * n;
    if (row >= 0 && row < size && col >= 0 && col < size) break;
    n--;
  }
  return { row: start.row + dr * n, col: start.col + dc * n };
}

/** `classic-hard-1042` — the shareable name of one puzzle. */
export function formatPuzzleId(themeId: string, level: Level, seed: number): string {
  return `${themeId}-${level}-${seed}`;
}

export function parsePuzzleId(
  id: string
): { themeId: string; level: Level; seed: number } | null {
  const m = /^([a-z0-9-]+)-(easy|medium|hard)-(\d{1,4})$/.exec(id);
  if (!m) return null;
  const seed = Number(m[3]);
  if (seed < 1 || seed > MAX_SEED) return null;
  return { themeId: m[1]!, level: m[2] as Level, seed };
}
