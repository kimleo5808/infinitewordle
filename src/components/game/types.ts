import type { TileState } from '../../lib/evaluate';
export type { TileState };

export const MAX_GUESSES = 6;
/** Default word length (classic Wordle). Variant boards override per game. */
export const WORD_LENGTH = 5;

export type GameStatus =
  | 'idle' // waiting to be initialized
  | 'playing' // accepting input
  | 'revealing' // tiles flipping; input locked
  | 'won'
  | 'lost';

export type KeyState = 'unused' | 'correct' | 'present' | 'absent';

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  /** index 0..n-1 = solved in 1..n guesses (length = max guesses for the mode) */
  guessDistribution: number[];
}

export const EMPTY_STATS: GameStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: [0, 0, 0, 0, 0, 0],
};

export interface Preferences {
  theme: 'light' | 'dark' | 'system';
  highContrast: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  highContrast: false,
};

export interface Toast {
  id: number;
  message: string;
}

export interface GameState {
  /** Target word length for this game (5 classic, 6 for /6-letter-wordle/, …). */
  wordLength: number;
  /** Rows on the board: 6 everywhere except custom puzzles. */
  maxGuesses: number;
  answer: string; // uppercase, wordLength chars; empty before INIT
  guesses: string[]; // each uppercase, wordLength chars
  currentGuess: string; // uppercase, 0..wordLength chars
  status: GameStatus;
  startedAt: number;
  stats: GameStats;
  keyStates: Record<string, KeyState>;
  toast: Toast | null;
  showModal: boolean;
  /** recent answers, used to avoid repeats when picking next */
  history: string[];
}

export type Action =
  | {
      type: 'INIT';
      answer: string;
      stats: GameStats;
      history: string[];
      wordLength: number;
      maxGuesses?: number;
    }
  | { type: 'TYPE_LETTER'; letter: string }
  | { type: 'BACKSPACE' }
  | { type: 'SUBMIT' }
  | { type: 'REVEAL_DONE' }
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'HIDE_TOAST'; id: number }
  | { type: 'NEW_GAME'; answer: string }
  | { type: 'OPEN_MODAL' }
  | { type: 'CLOSE_MODAL' };
