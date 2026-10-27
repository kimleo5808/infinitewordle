import { describe, it, expect } from 'vitest';
import { PUZZLES, latestPuzzle, puzzleNumber } from './connections';

describe('puzzleNumber', () => {
  it('matches the public numbers NYT and answer sites use', () => {
    expect(puzzleNumber('2023-06-12')).toBe(1);
    expect(puzzleNumber('2026-10-07')).toBe(1214);
    expect(puzzleNumber('2026-10-10')).toBe(1217);
    expect(puzzleNumber('2026-10-17')).toBe(1224);
  });

  it('counts across a leap day', () => {
    expect(puzzleNumber('2024-03-01') - puzzleNumber('2024-02-28')).toBe(2);
  });
});

describe('PUZZLES', () => {
  it('numbers every day once, with no gaps', () => {
    PUZZLES.forEach((p, i) => expect(p.n).toBe(i + 1));
  });

  it('does not take the number from the NYT id', () => {
    // The id is an internal counter and drifts far from the public number;
    // this is the bug the derived number replaced.
    expect(PUZZLES.some((p) => p.id !== p.n)).toBe(true);
    expect(latestPuzzle().n).toBe(PUZZLES.length);
  });
});
