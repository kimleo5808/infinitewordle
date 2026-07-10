// Starter-word ranking data for /best-wordle-starting-words/.
// Reuses the already-generated starter-words*.json (one per word length).
// No new pipeline — this is pure access + typing over shipped assets.

import s4 from '../data/starter-words-4.json';
import s5 from '../data/starter-words.json';
import s6 from '../data/starter-words-6.json';
import s7 from '../data/starter-words-7.json';

export interface Opener {
  word: string;
  eliminationPct: number;
  avgRemaining: number;
  topLettersCovered: string[];
  topLettersCount: number;
  hasDuplicateLetter: boolean;
}
export interface LetterFreq {
  letter: string;
  wordsContaining: number;
  pctOfAnswers: number;
}
export interface StarterData {
  poolSize: number;
  letterFrequency: LetterFreq[];
  topLetters: string[];
  topCoveragePct: number;
  avgTopLettersPerAnswer: number;
  meanEliminationPct: number;
  top10All: Opener[];
  top10NoDuplicateLetters: Opener[];
}

export const STARTERS: Record<number, StarterData> = {
  4: s4 as StarterData,
  5: s5 as StarterData,
  6: s6 as StarterData,
  7: s7 as StarterData,
};

export const LENGTHS = [4, 5, 6, 7] as const;

/** Compact per-length payload for the client island (keeps the prop small). */
export interface RankingPayload {
  length: number;
  poolSize: number;
  all: Opener[];
  noDup: Opener[];
}

export function rankingPayloads(): RankingPayload[] {
  return LENGTHS.map((n) => {
    const d = STARTERS[n]!;
    return {
      length: n,
      poolSize: d.poolSize,
      all: d.top10All,
      noDup: d.top10NoDuplicateLetters,
    };
  });
}
