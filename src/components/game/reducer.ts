import { evaluateGuess } from '../../lib/evaluate';
import type { TileState } from '../../lib/evaluate';
import {
  EMPTY_STATS,
  MAX_GUESSES,
  WORD_LENGTH,
  type Action,
  type GameState,
  type GameStats,
  type KeyState,
} from './types';

let toastIdCounter = 0;

export function initialState(
  wordLength: number = WORD_LENGTH,
  maxGuesses: number = MAX_GUESSES
): GameState {
  return {
    wordLength,
    maxGuesses,
    answer: '',
    guesses: [],
    currentGuess: '',
    status: 'idle',
    startedAt: 0,
    stats: EMPTY_STATS,
    keyStates: {},
    toast: null,
    showModal: false,
    history: [],
  };
}

const PRIORITY: Record<KeyState, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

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
      const incoming: KeyState = tile;
      const current: KeyState = next[letter] ?? 'unused';
      if (PRIORITY[incoming] > PRIORITY[current]) {
        next[letter] = incoming;
      }
    }
  }
  return next;
}

function updateStatsAfterGame(
  stats: GameStats,
  won: boolean,
  guessCount: number
): GameStats {
  const gamesPlayed = stats.gamesPlayed + 1;
  const gamesWon = stats.gamesWon + (won ? 1 : 0);
  const currentStreak = won ? stats.currentStreak + 1 : 0;
  const maxStreak = Math.max(stats.maxStreak, currentStreak);
  const guessDistribution = [...stats.guessDistribution] as GameStats['guessDistribution'];
  if (won && guessCount >= 1 && guessCount <= guessDistribution.length) {
    const idx = guessCount - 1;
    guessDistribution[idx] = (guessDistribution[idx] ?? 0) + 1;
  }
  return {
    gamesPlayed,
    gamesWon,
    currentStreak,
    maxStreak,
    guessDistribution,
  };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'INIT':
      return {
        ...initialState(action.wordLength, action.maxGuesses ?? state.maxGuesses),
        answer: action.answer.toUpperCase(),
        status: 'playing',
        startedAt: Date.now(),
        stats: action.stats,
        history: action.history,
      };

    case 'TYPE_LETTER': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length >= state.wordLength) return state;
      // letters (word games) plus digits/operators (Nerdle equations)
      if (!/^[A-Z0-9+\-*/=]$/.test(action.letter)) return state;
      return { ...state, currentGuess: state.currentGuess + action.letter };
    }

    case 'BACKSPACE': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length === 0) return state;
      return {
        ...state,
        currentGuess: state.currentGuess.slice(0, -1),
      };
    }

    case 'SUBMIT': {
      if (state.status !== 'playing') return state;
      if (state.currentGuess.length !== state.wordLength) return state;
      // Commit the guess and transition to revealing.
      // Win/loss is determined after REVEAL_DONE so animation can play first.
      return {
        ...state,
        guesses: [...state.guesses, state.currentGuess],
        currentGuess: '',
        status: 'revealing',
      };
    }

    case 'REVEAL_DONE': {
      if (state.status !== 'revealing') return state;
      const lastGuess = state.guesses[state.guesses.length - 1];
      if (!lastGuess) return state;

      const evaluation = evaluateGuess(lastGuess, state.answer);
      const keyStates = mergeKeyStates(state.keyStates, lastGuess, evaluation);

      const won = lastGuess === state.answer;
      const exhausted = state.guesses.length >= state.maxGuesses;

      if (won || exhausted) {
        const stats = updateStatsAfterGame(state.stats, won, state.guesses.length);
        return {
          ...state,
          keyStates,
          status: won ? 'won' : 'lost',
          stats,
          showModal: true,
        };
      }

      return { ...state, keyStates, status: 'playing' };
    }

    case 'SHOW_TOAST': {
      toastIdCounter += 1;
      return {
        ...state,
        toast: { id: toastIdCounter, message: action.message },
      };
    }

    case 'HIDE_TOAST': {
      if (!state.toast || state.toast.id !== action.id) return state;
      return { ...state, toast: null };
    }

    case 'NEW_GAME': {
      const history = [...state.history, state.answer]
        .filter((w) => w.length === state.wordLength)
        .slice(-20);
      return {
        ...initialState(state.wordLength, state.maxGuesses),
        answer: action.answer.toUpperCase(),
        status: 'playing',
        startedAt: Date.now(),
        stats: state.stats, // persist stats across games
        history,
      };
    }

    case 'OPEN_MODAL':
      return { ...state, showModal: true };

    case 'CLOSE_MODAL':
      return { ...state, showModal: false };

    default: {
      const _exhaustive: never = action;
      void _exhaustive;
      return state;
    }
  }
}
