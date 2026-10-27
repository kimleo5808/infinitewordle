import { describe, expect, it } from 'vitest';
import {
  checkWord,
  decodePuzzle,
  encodePuzzle,
  feedback,
  hashWord,
  largestFamily,
  levelFor,
  normalizeWord,
  rateWord,
  solverGuesses,
} from './custom';
import { evaluateGuess } from './evaluate';
import answers from '../data/answers.json';
import lengthStats from '../data/length-stats.json';

const pool = answers.map((w) => w.toUpperCase());

describe('custom puzzle links', () => {
  it('round-trips the word, guesses and hint', () => {
    const p = { word: 'MAPLE', guesses: 7, hint: 'Our street 🍁' };
    expect(decodePuzzle(encodePuzzle(p))).toEqual(p);
  });

  it('does not show the word in the link', () => {
    const code = encodePuzzle({ word: 'MAPLE', guesses: 6, hint: '' });
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(code.toUpperCase()).not.toContain('MAPLE');
  });

  it('rejects broken or out-of-range links', () => {
    expect(decodePuzzle('not a code!')).toBeNull();
    expect(decodePuzzle('AAAA')).toBeNull();
    expect(decodePuzzle(encodePuzzle({ word: 'AB', guesses: 6, hint: '' }))).toBeNull();
    expect(decodePuzzle(encodePuzzle({ word: 'MAPLE', guesses: 12, hint: '' }))).toBeNull();
    expect(decodePuzzle(encodePuzzle({ word: 'MAPLE', guesses: 3, hint: '' }))).toBeNull();
  });
});

describe('creator input', () => {
  it('keeps letters only, upper-cased, up to eleven', () => {
    expect(normalizeWord('ma-ple 1')).toBe('MAPLE');
    expect(normalizeWord('abcdefghijklmnop')).toBe('ABCDEFGHIJK');
  });

  it('checks length and the blocklist by hash', () => {
    const blocked = new Set([hashWord('BADWORD')]);
    expect(checkWord('AB', blocked)).toBe('short');
    expect(checkWord('BADWORD', blocked)).toBe('blocked');
    expect(checkWord('KEVIN', blocked)).toBeNull();
  });
});

describe('difficulty', () => {
  it('colors guesses the same way as the game', () => {
    const pairs = [
      ['SPEED', 'ABIDE'],
      ['ERASE', 'SPEED'],
      ['LLAMA', 'HELLO'],
      ['ROBOT', 'BOOTS'],
    ] as const;
    const code = { correct: '2', present: '1', absent: '0' } as const;
    for (const [g, a] of pairs) {
      const expected = evaluateGuess(g, a)
        .map((s) => code[s as keyof typeof code])
        .join('');
      expect(feedback(g, a)).toBe(expected);
    }
  });

  it('agrees with the numbers the page quotes', () => {
    const { custom } = lengthStats;
    for (const h of custom.hardest.slice(0, 5)) {
      expect(solverGuesses(h.word, pool, custom.opener)).toBe(h.guesses);
    }
    expect(solverGuesses(custom.steps.word, pool, custom.opener)).toBe(custom.steps.guesses);
  });

  it('finds the family that differs in one square', () => {
    const f = largestFamily('WATCH', pool);
    expect(f.pattern).toBe('_ATCH');
    expect(f.members).toContain('BATCH');
    expect(f.members).toContain('WATCH');
  });

  it('labels by guesses, and a big family is at least tricky', () => {
    expect(levelFor(3, 1)).toBe('easy');
    expect(levelFor(4, 1)).toBe('fair');
    expect(levelFor(5, 1)).toBe('tricky');
    expect(levelFor(7, 1)).toBe('hard');
    expect(levelFor(3, 6)).toBe('tricky');
    expect(levelFor(7, 6)).toBe('hard');
  });

  it('does not judge words outside the dictionary', () => {
    const r = rateWord('ZYXWV', { pool, dictionary: new Set(), opener: 'RAISE', maxGuesses: 6 });
    expect(r.inDictionary).toBe(false);
    expect(r.level).toBeNull();
    const ok = rateWord('MAPLE', { pool, dictionary: new Set(), opener: 'RAISE', maxGuesses: 6 });
    expect(ok.common).toBe(true);
    expect(ok.level).toBe(lengthStats.custom.steps.level);
  });
});
