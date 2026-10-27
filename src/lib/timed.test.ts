import { describe, expect, it } from 'vitest';
import { buildTimedShare, formatClock, summarize, type WordResult } from './timed';

const run: WordResult[] = [
  { answer: 'CRANE', guesses: 3, solved: true },
  { answer: 'ACTOR', guesses: 6, solved: false },
  { answer: 'PLANT', guesses: 4, solved: true },
];

describe('the clock', () => {
  it('rounds up to whole seconds', () => {
    expect(formatClock(180_000)).toBe('3:00');
    expect(formatClock(59_001)).toBe('1:00');
    expect(formatClock(9_200)).toBe('0:10');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-500)).toBe('0:00');
  });
});

describe('the score', () => {
  it('counts solved words and averages their guesses', () => {
    expect(summarize(run)).toEqual({ solved: 2, missed: 1, avgGuesses: 3.5 });
    expect(summarize([])).toEqual({ solved: 0, missed: 0, avgGuesses: null });
  });

  it('shares squares, never the answers', () => {
    const text = buildTimedShare(180, run, 'https://infinitewordle.net/timed-wordle/');
    expect(text).toBe(
      'Timed Wordle ⏱️ 3:00\n2 words · 3.5 guesses each\n🟩⬛🟩\nhttps://infinitewordle.net/timed-wordle/'
    );
    for (const r of run) expect(text).not.toContain(r.answer);
  });
});
