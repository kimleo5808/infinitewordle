// Multi-board Wordle state machine (Dordle = 2 boards / 7 guesses,
// Quordle = 4 boards / 9 guesses). One guess broadcasts to every board;
// each board is evaluated independently and freezes once solved.

import { evaluateGuess } from '../../lib/evaluate';
import type { TileState } from '../../lib/evaluate';
import type { GameStats, GameStatus, KeyState } from './types';

export const MULTI_WORD_LENGTH = 5;

const PRIORITY: Record<KeyState, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export interface MultiBoardState {
  answer: string; // uppercase, 5 chars; empty before INIT
  solved: boolean;
  solvedAtRow: number; // guess index at which solved, -1 if unsolved
  keyStates: Record<string, KeyState>;
}

export interface MultiToast {
  id: number;
  message: string;
}

export interface MultiGameState {
  boardCount: number;
  maxGuesses: number;
  wordLength: number;
  boards: MultiBoardState[];
  guesses: string[];
  currentGuess: string;
  status: GameStatus;
  startedAt: number;
  stats: GameStats;
  toast: MultiToast | null;
  showModal: boolean;
  history: string[];
}

export interface MultiConfig {
  boardCount: number;
  maxGuesses: number;
}

export type MultiAction =
  | {
      type: 'INIT';
      answers: string[];
      stats: GameStats;
      history: string[];
      boardCount: number;
      maxGuesses: number;
    }
  | { type: 'TYPE_LETTER'; letter: string }
  | { type: 'BACKSPACE' }
  | { type: 'SUBMIT' }
  | { type: 'REVEAL_DONE' }
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'HIDE_TOAST'; id: number }
  | { type: 'NEW_GAME'; answers: string[] };

let toastIdCounter = 0;

function emptyBoards(count: number): MultiBoardState[] {
  return Array.from({ length: count }, () => ({
    answer: '',
    solved: false,
    solvedAtRow: -1,
    keyStates: {},
  }));
}

export function initialState(config: MultiConfig): MultiGameState {
  return {
    boardCount: config.boardCount,
    maxGuesses: config.maxGuesses,
    wordLength: MULTI_WORD_LENGTH,
    boards: emptyBoards(config.boardCount),
    guesses: [],
    currentGuess: '',
    status: 'idle',
    startedAt: 0,
    stats: {
      gamesPlayed: 0,
      gamesWon: 0,
      currentStreak: 0,
      maxStreak: 0,
      guessDistribution: Array.from({ length: config.maxGuesses }, () => 0),
    },
    toast: null,
    showModal: false,
    history: [],
  };
}

function mergeKeyStates(
  prev: Record<string, KeyState>,
  guess: string,
  evaluation: TileState[]
): Record<string, KeyState> {
  const next = { ...prev };
  for (let i = 0; i < guess.length; i++) {
    const letter = guess.charAt(i);
    const tile = evaluation[i];
    if (tile === 'correct' || tile === 'present' || tile === 'absent') {
      const current: KeyState = next[letter] ?? 'unused';
      if (PRIORITY[tile] > PRIORITY[current]) next[letter] = tile;
    }
  }
  return next;
}

function freshBoards(answers: string[], count: number): MultiBoardState[] {
  return Array.from({ length: count }, (_, i) => ({
    answer: (answers[i] ?? '').toUpperCase(),
    solved: false,
    solvedAtRow: -1,
    keyStates: {},
  }));
}

export function reducer(state: MultiGameState, action: MultiAction): MultiGameState {
  switch (action.type) {
    case 'INIT':
      return {
        ...initialState({
          boardCount: action.boardCount,
          maxGuesses: action.maxGuesses,
        }),
        boards: freshBoards(action.answers, action.boardCount),
        status: 'playing',
        startedAt: Date.now(),
        stats: action.stats,
        history: action.history,
      };

    case 'TYPE_LETTER': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length >= state.wordLength) return state;
      if (!/^[A-Z]$/.test(action.letter)) return state;
      return { ...state, currentGuess: state.currentGuess + action.letter };
    }

    case 'BACKSPACE': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length === 0) return state;
      return { ...state, currentGuess: state.currentGuess.slice(0, -1) };
    }

    case 'SUBMIT': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length !== state.wordLength) return state;
      return {
        ...state,
        guesses: [...state.guesses, state.currentGuess],
        currentGuess: '',
        status: 'revealing',
      };
    }

    case 'REVEAL_DONE': {
      if (state.status !== 'revealing') return state;
      const rowIdx = state.guesses.length - 1;
      const lastGuess = state.guesses[rowIdx];
      if (!lastGuess) return state;

      const boards = state.boards.map((b) => {
        if (b.solved) return b; // frozen
        const evaluation = evaluateGuess(lastGuess, b.answer);
        const keyStates = mergeKeyStates(b.keyStates, lastGuess, evaluation);
        const solved = lastGuess === b.answer;
        return {
          ...b,
          keyStates,
          solved,
          solvedAtRow: solved ? rowIdx : b.solvedAtRow,
        };
      });

      const allSolved = boards.every((b) => b.solved);
      const exhausted = state.guesses.length >= state.maxGuesses;

      if (allSolved || exhausted) {
        const won = allSolved;
        const gamesPlayed = state.stats.gamesPlayed + 1;
        const gamesWon = state.stats.gamesWon + (won ? 1 : 0);
        const currentStreak = won ? state.stats.currentStreak + 1 : 0;
        const maxStreak = Math.max(state.stats.maxStreak, currentStreak);
        const guessDistribution = [...state.stats.guessDistribution];
        if (won) {
          const usedIdx = state.guesses.length - 1;
          if (usedIdx >= 0 && usedIdx < guessDistribution.length) {
            guessDistribution[usedIdx] = (guessDistribution[usedIdx] ?? 0) + 1;
          }
        }
        return {
          ...state,
          boards,
          status: won ? 'won' : 'lost',
          stats: { gamesPlayed, gamesWon, currentStreak, maxStreak, guessDistribution },
          showModal: true,
        };
      }

      return { ...state, boards, status: 'playing' };
    }

    case 'SHOW_TOAST': {
      toastIdCounter += 1;
      return { ...state, toast: { id: toastIdCounter, message: action.message } };
    }

    case 'HIDE_TOAST': {
      if (!state.toast || state.toast.id !== action.id) return state;
      return { ...state, toast: null };
    }

    case 'NEW_GAME': {
      const history = [
        ...state.history,
        ...state.boards.map((b) => b.answer),
      ]
        .filter((w) => w.length === state.wordLength)
        .slice(-40);
      return {
        ...initialState({
          boardCount: state.boardCount,
          maxGuesses: state.maxGuesses,
        }),
        boards: freshBoards(action.answers, state.boardCount),
        status: 'playing',
        startedAt: Date.now(),
        stats: state.stats,
        history,
      };
    }

    default: {
      const _exhaustive: never = action;
      void _exhaustive;
      return state;
    }
  }
}
