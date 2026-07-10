// NYT Connections puzzle data access. Reads src/data/connections.json, the
// archive of past puzzles that doubles as the "unlimited" practice bank.
//
// Each puzzle has 4 groups in difficulty order (0 = yellow/easiest,
// 3 = purple/trickiest). Group colours are derived from that index, never
// stored — the array order IS the difficulty, exactly as the NYT feed provides.

import raw from '../data/connections.json';

export interface Group {
  /** Category title, e.g. "SMARTPHONE SETTINGS". */
  t: string;
  /** The 4 member words. */
  w: string[];
}
export interface Puzzle {
  /** Puzzle number (NYT id). */
  id: number;
  /** Print date, YYYY-MM-DD. */
  d: string;
  /** 4 groups, index 0–3 = difficulty (yellow → purple). */
  groups: Group[];
}

/** The four Connections difficulty colours, by group index. */
export const LEVELS = ['yellow', 'green', 'blue', 'purple'] as const;
export const LEVEL_LABELS = ['Straightforward', 'Medium', 'Tricky', 'Trickiest'] as const;

// Ordered by PRINT DATE — the NYT `id` field is an internal counter that is
// not chronological (it has ~400 date/id inversions across the archive), so
// date is the only reliable ordering key. `id` stays as a stable unique key.
export const PUZZLES: Puzzle[] = (raw as Puzzle[])
  .slice()
  .sort((a, b) => a.d.localeCompare(b.d));

export function latestPuzzle(): Puzzle {
  return PUZZLES[PUZZLES.length - 1]!;
}

export function previousPuzzle(dateOrId: string): Puzzle | null {
  let prev: Puzzle | null = null;
  for (const p of PUZZLES) {
    if (p.d >= dateOrId) break;
    prev = p;
  }
  return prev;
}

export function recentPuzzles(count: number): Puzzle[] {
  return PUZZLES.slice(-count).reverse();
}

/** All 16 words of a puzzle in a fixed pseudo-shuffle (seeded by id, so SSR and
 *  client agree and there's no hydration flash). */
export function shuffledCards(p: Puzzle): { word: string; level: number }[] {
  const cards = p.groups.flatMap((g, level) => g.w.map((word) => ({ word, level })));
  // Deterministic shuffle: sort by a hash of (id, word) so it's stable per puzzle.
  return cards
    .map((c) => ({ c, k: hash(`${p.id}:${c.word}`) }))
    .sort((a, b) => a.k - b.k)
    .map(({ c }) => c);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
