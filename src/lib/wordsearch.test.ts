import { describe, it, expect } from 'vitest';
import {
  LEVELS,
  LEVEL_ORDER,
  countOccurrences,
  eligibleWords,
  endOf,
  formatPuzzleId,
  generatePuzzle,
  lineBetween,
  matchSelection,
  parsePuzzleId,
  snapDrag,
  type Level,
} from './wordsearch';
import themes from '../data/wordsearch-themes.json';
import { ANSWER_BLOCKED } from '../../scripts/_blocklist.mjs';

const allThemes = [...themes.general, ...themes.christmas];
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

describe('themes', () => {
  it('have unique ids across both sets', () => {
    const ids = allThemes.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('use plain uppercase words with no repeats and nothing blocked', () => {
    for (const t of allThemes) {
      expect(new Set(t.words).size, t.id).toBe(t.words.length);
      for (const w of t.words) {
        expect(w, t.id).toMatch(/^[A-Z]{3,12}$/);
        expect(ANSWER_BLOCKED.has(w), w).toBe(false);
      }
    }
  });

  it('have enough words for every level, with room to vary', () => {
    for (const t of allThemes) {
      for (const level of LEVEL_ORDER) {
        expect(eligibleWords(t.words, level).length, `${t.id} ${level}`).toBeGreaterThanOrEqual(
          LEVELS[level].words + 8
        );
      }
    }
  });
});

describe('generatePuzzle', () => {
  it('rebuilds the same grid from the same seed', () => {
    const words = themes.christmas[0]!.words;
    expect(generatePuzzle(words, 'hard', 42, 'classic')).toEqual(
      generatePuzzle(words, 'hard', 42, 'classic')
    );
  });

  it('gives each theme its own grid for the same number', () => {
    const a = generatePuzzle(themes.general[0]!.words, 'medium', 1, 'animals');
    const b = generatePuzzle(themes.general[0]!.words, 'medium', 1, 'other');
    expect(a.grid).not.toEqual(b.grid);
  });

  it('builds every theme at every level, each word exactly once and on the grid', () => {
    for (const t of allThemes) {
      for (const level of LEVEL_ORDER) {
        const rules = LEVELS[level];
        for (const seed of SEEDS.slice(0, 15)) {
          const p = generatePuzzle(t.words, level, seed, t.id);
          expect(p.grid).toHaveLength(rules.size);
          for (const row of p.grid) expect(row).toMatch(new RegExp(`^[A-Z]{${rules.size}}$`));
          expect(p.placements).toHaveLength(rules.words);
          for (const pl of p.placements) {
            expect(countOccurrences(p.grid, pl.word), `${t.id} ${level} ${seed} ${pl.word}`).toBe(1);
            expect(rules.directions).toContainEqual([pl.dr, pl.dc]);
            const end = endOf(pl);
            expect(end.row).toBeGreaterThanOrEqual(0);
            expect(end.row).toBeLessThan(rules.size);
            expect(end.col).toBeGreaterThanOrEqual(0);
            expect(end.col).toBeLessThan(rules.size);
            for (let i = 0; i < pl.word.length; i++) {
              expect(p.grid[pl.row + pl.dr * i]![pl.col + pl.dc * i]).toBe(pl.word[i]);
            }
          }
        }
      }
    }
  });

  it('never leaves a rude word in the filler', () => {
    const words = themes.general[1]!.words;
    for (const seed of SEEDS) {
      const p = generatePuzzle(words, 'hard', seed, 'food');
      for (const w of ['SEX', 'ASS', 'FUCK', 'SHIT']) expect(countOccurrences(p.grid, w)).toBe(0);
    }
  });

  it('never hides a word inside another chosen word', () => {
    // SNOW / SNOWMAN, RAIN / RAINBOW: picking both would make one findable twice.
    const p = generatePuzzle(['SNOW', 'SNOWMAN', 'RAIN', 'RAINBOW', 'HAIL', 'SLEET', 'FROST', 'STORM', 'CLOUD', 'WIND'], 'easy', 7);
    const words = p.placements.map((pl) => pl.word);
    expect(words.includes('SNOW') && words.includes('SNOWMAN')).toBe(false);
    expect(words.includes('RAIN') && words.includes('RAINBOW')).toBe(false);
  });

  it('throws when a theme is too small for the level', () => {
    expect(() => generatePuzzle(['CAT', 'DOG'], 'easy', 1)).toThrow();
  });
});

describe('countOccurrences', () => {
  it('reads all eight directions', () => {
    const grid = ['CATX', 'AXXX', 'TXXX', 'XXXX'];
    expect(countOccurrences(grid, 'CAT')).toBe(2);
    expect(countOccurrences(grid, 'TAC')).toBe(2);
  });

  it('counts a palindrome once per line', () => {
    expect(countOccurrences(['XXXX', 'XABA', 'XXXX', 'XXXX'], 'ABA')).toBe(1);
  });
});

describe('selection', () => {
  const p = generatePuzzle(themes.general[0]!.words, 'hard', 3, 'animals');
  const target = p.placements[0]!;
  const start = { row: target.row, col: target.col };
  const end = endOf(target);

  it('matches a word selected forwards or backwards', () => {
    expect(matchSelection(p, start, end)).toBe(0);
    expect(matchSelection(p, end, start)).toBe(0);
  });

  it('rejects a partial selection', () => {
    const short = { row: end.row - target.dr, col: end.col - target.dc };
    expect(matchSelection(p, start, short)).toBe(-1);
  });

  it('only draws straight lines', () => {
    expect(lineBetween({ row: 0, col: 0 }, { row: 2, col: 2 })).toHaveLength(3);
    expect(lineBetween({ row: 3, col: 1 }, { row: 3, col: 4 })).toHaveLength(4);
    expect(lineBetween({ row: 0, col: 0 }, { row: 1, col: 2 })).toBeNull();
    expect(lineBetween({ row: 1, col: 1 }, { row: 1, col: 1 })).toBeNull();
  });
});

describe('snapDrag', () => {
  const start = { row: 5, col: 5 };

  it('snaps a wobbly drag to the nearest of the 8 directions', () => {
    expect(snapDrag(start, 5.6, 9.4, 15)).toEqual({ row: 5, col: 9 });
    expect(snapDrag(start, 8.3, 8.8, 15)).toEqual({ row: 8, col: 8 });
    expect(snapDrag(start, 2.4, 8.6, 15)).toEqual({ row: 2, col: 8 });
    expect(snapDrag(start, 9.5, 5.4, 15)).toEqual({ row: 9, col: 5 });
  });

  it('stays on the start cell for a tiny movement', () => {
    expect(snapDrag(start, 5.6, 5.7, 15)).toEqual(start);
  });

  it('clamps to the edge of the grid', () => {
    expect(snapDrag(start, 5.5, 40, 15)).toEqual({ row: 5, col: 14 });
    expect(snapDrag(start, -20, -20, 15)).toEqual({ row: 0, col: 0 });
  });
});

describe('puzzle ids', () => {
  it('round-trip, including hyphenated theme ids', () => {
    const levels: Level[] = ['easy', 'medium', 'hard'];
    for (const level of levels) {
      const id = formatPuzzleId('five-letter', level, 1042);
      expect(parsePuzzleId(id)).toEqual({ themeId: 'five-letter', level, seed: 1042 });
    }
  });

  it('reject anything malformed or out of range', () => {
    for (const id of ['', 'classic', 'classic-extreme-3', 'classic-hard-0', 'classic-hard-10000', 'Classic-hard-3']) {
      expect(parsePuzzleId(id), id).toBeNull();
    }
  });
});
