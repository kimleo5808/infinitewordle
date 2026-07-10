import { describe, it, expect } from 'vitest';
import { computeHints, vowelClue } from './wordle-hints';

describe('computeHints', () => {
  it('extracts first/last letters and vowels in order', () => {
    const h = computeHints('canal');
    expect(h.firstLetter).toBe('C');
    expect(h.lastLetter).toBe('L');
    expect(h.vowels).toEqual(['A']);
    expect(h.vowelCount).toBe(2); // two A positions
    expect(h.hasRepeat).toBe(true);
    expect(h.uniqueLetters).toBe(4);
    expect(h.startsWithVowel).toBe(false);
  });

  it('flags a vowel-starting word', () => {
    expect(computeHints('audio').startsWithVowel).toBe(true);
    expect(computeHints('audio').vowels).toEqual(['A', 'U', 'I', 'O']);
  });

  describe('difficulty heuristic', () => {
    it('rates a plain, no-repeat, two-vowel word Easy', () => {
      expect(computeHints('amend').difficulty).toBe('Easy');
      expect(computeHints('demon').difficulty).toBe('Easy');
    });

    it('rates a repeated-letter word at least Medium', () => {
      expect(computeHints('canal').difficulty).toBe('Medium');
    });

    it('rates rare-letter or vowel-starved words Hard', () => {
      expect(computeHints('fjord').difficulty).toBe('Hard'); // single vowel + rare J
      expect(computeHints('queue').difficulty).toBe('Hard'); // rare Q + repeats
    });
  });
});

describe('vowelClue', () => {
  it('phrases a single vowel', () => {
    expect(vowelClue(computeHints('crypt'))).toBe('no vowels at all');
  });

  it('phrases two distinct vowels', () => {
    expect(vowelClue(computeHints('amend'))).toBe('two vowels (A and E)');
  });

  it('phrases three or more vowels with an Oxford-style list', () => {
    expect(vowelClue(computeHints('audio'))).toBe('four vowels (A, U, I and O)');
  });
});
