import { describe, it, expect } from 'vitest';
import { evaluateGuess, type TileState } from './evaluate';

const C: TileState = 'correct';
const P: TileState = 'present';
const A: TileState = 'absent';

describe('evaluateGuess', () => {
  describe('basic cases', () => {
    it('returns all correct when guess equals answer', () => {
      expect(evaluateGuess('CRANE', 'CRANE')).toEqual([C, C, C, C, C]);
    });

    it('returns all absent when no letters overlap', () => {
      expect(evaluateGuess('FJORD', 'PLUMB')).toEqual([A, A, A, A, A]);
    });

    it('returns all present when letters match but positions are wrong', () => {
      expect(evaluateGuess('CARES', 'SCARE')).toEqual([P, P, P, P, P]);
    });

    it('handles a mix of correct, present, absent', () => {
      // TRAIN vs TIARA: T(0)=T,A(2)=A correct; R,I present; N absent
      expect(evaluateGuess('TRAIN', 'TIARA')).toEqual([C, P, C, P, A]);
    });
  });

  describe('duplicate letters in guess (NYT rule)', () => {
    it('marks only first occurrence present when answer has 1 instance and no correct', () => {
      expect(evaluateGuess('SPEED', 'ABIDE')).toEqual([A, A, P, A, P]);
    });

    it('prefers correct over present when guess has duplicate and one is correct', () => {
      // GEESE vs THESE: pos 2,3,4 are E,S,E aligning with E,S,E in answer
      expect(evaluateGuess('GEESE', 'THESE')).toEqual([A, A, C, C, C]);
    });

    it('marks both as present when answer also has the letter twice', () => {
      expect(evaluateGuess('LEVEL', 'REBEL')).toEqual([A, C, A, C, C]);
    });

    it('handles ARRAY vs SPEAR — one A correct, one R present', () => {
      expect(evaluateGuess('ARRAY', 'SPEAR')).toEqual([A, P, A, C, A]);
    });

    it('handles all five letters being the same', () => {
      expect(evaluateGuess('AAAAA', 'AROMA')).toEqual([C, A, A, A, C]);
    });

    it('does not over-credit when guess has 5 of a letter and answer has 1', () => {
      // EEEEE vs CRANE: pos 4 E matches pos 4 E → correct; others absent (consumed)
      expect(evaluateGuess('EEEEE', 'CRANE')).toEqual([A, A, A, A, C]);
    });
  });

  describe('case insensitivity', () => {
    it('accepts lowercase guess', () => {
      expect(evaluateGuess('crane', 'CRANE')).toEqual([C, C, C, C, C]);
    });

    it('accepts mixed case answer', () => {
      expect(evaluateGuess('CRANE', 'CrAnE')).toEqual([C, C, C, C, C]);
    });
  });

  describe('input validation', () => {
    it('throws when guess is wrong length', () => {
      expect(() => evaluateGuess('CRAN', 'CRANE')).toThrow();
    });

    it('throws when answer is wrong length', () => {
      expect(() => evaluateGuess('CRANE', 'CRANES')).toThrow();
    });
  });
});
