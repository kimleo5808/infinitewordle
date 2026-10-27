// NYT Connections puzzle data access. Reads src/data/connections.json, the
// archive of past puzzles that doubles as the "unlimited" practice bank.
//
// Build-time only: this imports the whole archive. Client components must
// import from connections-puzzle.ts instead (re-exported below for pages).

import raw from '../data/connections.json';
import type { Puzzle } from './connections-puzzle';

export { LEVELS, LEVEL_LABELS, shuffledCards } from './connections-puzzle';
export type { Group, Puzzle } from './connections-puzzle';

// Connections #1 ran 2023-06-12, one puzzle a day since. The feed carries no
// puzzle number, so it comes from the date — the count answer sites publish
// under (checked: #1214 = 2026-10-07, #1217 = 10-10, #1224 = 10-17).
const LAUNCH = Date.UTC(2023, 5, 12);

export function puzzleNumber(date: string): number {
  return Math.round((Date.parse(date + 'T00:00:00Z') - LAUNCH) / 86400000) + 1;
}

// Ordered by PRINT DATE — the NYT `id` field is an internal counter that is
// not chronological (it has ~400 date/id inversions across the archive), so
// date is the only reliable ordering key. `id` stays as a stable unique key.
export const PUZZLES: Puzzle[] = (raw as Omit<Puzzle, 'n'>[])
  .map((p) => ({ ...p, n: puzzleNumber(p.d) }))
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
