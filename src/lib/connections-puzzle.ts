// The parts of Connections that the in-browser game needs: the puzzle shape,
// difficulty labels, and the card shuffle.
//
// Kept apart from connections.ts on purpose. That module imports the whole
// archive JSON, and anything a client component imports from it gets bundled
// for the browser — which shipped all ~1,200 puzzles (360 KB) to the game page
// on top of the 200 it is actually given as props. Nothing here may import
// data.
//
// Each puzzle has 4 groups in difficulty order (0 = yellow/easiest,
// 3 = purple/trickiest). Group colours are derived from that index, never
// stored — the array order IS the difficulty, exactly as the NYT feed provides.

export interface Group {
  /** Category title, e.g. "SMARTPHONE SETTINGS". */
  t: string;
  /** The 4 member words. */
  w: string[];
}
export interface Puzzle {
  /** NYT's internal id — NOT the number players see, and not chronological.
   *  Only a stable key (and the shuffle seed). Never display it. */
  id: number;
  /** Public puzzle number, the one NYT shows ("Puzzle #1233"). Derived from
   *  the date, not stored — see puzzleNumber() in connections.ts. */
  n: number;
  /** Print date, YYYY-MM-DD. */
  d: string;
  /** 4 groups, index 0–3 = difficulty (yellow → purple). */
  groups: Group[];
}

/** The four Connections difficulty colours, by group index. */
export const LEVELS = ['yellow', 'green', 'blue', 'purple'] as const;
export const LEVEL_LABELS = ['Straightforward', 'Medium', 'Tricky', 'Trickiest'] as const;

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
