import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import styles from './game.module.css';
import { Board } from './Board';
import { NerdleKeyboard } from './NerdleKeyboard';
import { Toast } from './Toast';
import { StatsPanel } from './StatsPanel';
import { initialState, reducer } from './reducer';
import { isValidEquation, getRandomEquation, NERDLE_LENGTH } from '../../lib/nerdle';
import { loadStatsById, saveStatsById } from '../../lib/storage';
import { shareOrCopy } from '../../lib/share';
import { MAX_GUESSES } from './types';
import { evaluateGuess } from '../../lib/evaluate';

const SITE_URL = 'https://infinitewordle.net';
const GAME_ID = 'nerdle';
const REVEAL_TOTAL_MS = NERDLE_LENGTH * 200 + 350;

export function NerdleGame() {
  const [state, dispatch] = useReducer(reducer, NERDLE_LENGTH, initialState);
  const [shakeRow, setShakeRow] = useState<number | null>(null);
  const [justTypedIndex, setJustTypedIndex] = useState(-1);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const stats = loadStatsById(GAME_ID, MAX_GUESSES);
    let cancelled = false;
    void getRandomEquation([]).then((answer) => {
      if (!cancelled) {
        dispatch({ type: 'INIT', answer, stats, history: [], wordLength: NERDLE_LENGTH });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.status !== 'revealing') return;
    const t = setTimeout(() => dispatch({ type: 'REVEAL_DONE' }), REVEAL_TOTAL_MS);
    return () => clearTimeout(t);
  }, [state.status, state.guesses.length]);

  useEffect(() => {
    if (state.status === 'won' || state.status === 'lost') {
      saveStatsById(GAME_ID, state.stats);
    }
  }, [state.status, state.stats]);

  useEffect(() => {
    if (justTypedIndex < 0) return;
    const t = setTimeout(() => setJustTypedIndex(-1), 120);
    return () => clearTimeout(t);
  }, [justTypedIndex]);

  useEffect(() => {
    if (shakeRow === null) return;
    const t = setTimeout(() => setShakeRow(null), 650);
    return () => clearTimeout(t);
  }, [shakeRow]);

  const submitGuess = useCallback(async () => {
    if (state.status !== 'playing') return;
    const guess = state.currentGuess;
    const rowIdx = state.guesses.length;
    if (guess.length !== NERDLE_LENGTH) {
      setShakeRow(rowIdx);
      dispatch({ type: 'SHOW_TOAST', message: `Fill all ${NERDLE_LENGTH} tiles` });
      return;
    }
    if (state.guesses.includes(guess)) {
      setShakeRow(rowIdx);
      dispatch({ type: 'SHOW_TOAST', message: 'Already guessed' });
      return;
    }
    if (!isValidEquation(guess)) {
      setShakeRow(rowIdx);
      dispatch({ type: 'SHOW_TOAST', message: "That guess doesn't compute" });
      return;
    }
    dispatch({ type: 'SUBMIT' });
  }, [state.status, state.currentGuess, state.guesses]);

  const handleKey = useCallback(
    (key: string) => {
      if (state.status !== 'playing') return;
      if (key === 'ENTER') void submitGuess();
      else if (key === 'BACKSPACE') dispatch({ type: 'BACKSPACE' });
      else if (/^[0-9+\-*/=]$/.test(key)) {
        if (state.currentGuess.length < NERDLE_LENGTH) {
          setJustTypedIndex(state.currentGuess.length);
          dispatch({ type: 'TYPE_LETTER', letter: key });
        }
      }
    },
    [state.status, state.currentGuess.length, submitGuess]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('BACKSPACE');
      } else if (/^[0-9+\-*/=]$/.test(e.key)) {
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const prevStatus = useRef(state.status);
  useEffect(() => {
    if (prevStatus.current === state.status) return;
    prevStatus.current = state.status;
    if (state.status === 'won') {
      dispatch({ type: 'SHOW_TOAST', message: 'Solved!' });
    } else if (state.status === 'lost') {
      dispatch({ type: 'SHOW_TOAST', message: `The equation was ${state.answer}` });
    }
  }, [state.status, state.answer]);

  const startNewGame = useCallback(() => {
    const newHistory = [...state.history, state.answer]
      .filter((w) => w.length === NERDLE_LENGTH)
      .slice(-20);
    void getRandomEquation(newHistory).then((answer) => {
      dispatch({ type: 'NEW_GAME', answer });
    });
  }, [state.history, state.answer]);

  const handleShare = useCallback(async () => {
    if (state.guesses.length === 0) return;
    const won = state.status === 'won';
    const score = won ? `${state.guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
    const grid = state.guesses
      .map((g) =>
        evaluateGuess(g, state.answer)
          .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟪' : '⬛'))
          .join('')
      )
      .join('\n');
    const text = `Infinite Nerdle ${score}\n\n${grid}\n\n${SITE_URL}`;
    const result = await shareOrCopy(text);
    if (result === 'copied') dispatch({ type: 'SHOW_TOAST', message: 'Copied to clipboard' });
    else if (result === 'failed') dispatch({ type: 'SHOW_TOAST', message: 'Share unavailable' });
  }, [state.guesses, state.answer, state.status]);

  const inputDisabled = state.status !== 'playing';

  return (
    <div className={`${styles.gameRoot} ${styles.nerdleRoot}`}>
      <Board
        wordLength={NERDLE_LENGTH}
        answer={state.answer}
        guesses={state.guesses}
        currentGuess={state.currentGuess}
        status={state.status}
        shakeRow={shakeRow}
        justTypedIndex={justTypedIndex}
      />

      <NerdleKeyboard keyStates={state.keyStates} onKey={handleKey} disabled={inputDisabled} />

      <hr className={styles.divider} aria-hidden="true" />

      <StatsPanel stats={state.stats} />

      <div className={styles.buttonRow}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={startNewGame}
        >
          New Game
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={handleShare}
          disabled={state.guesses.length === 0}
        >
          Share
        </button>
      </div>

      {state.toast && (
        <Toast
          id={state.toast.id}
          message={state.toast.message}
          onHide={(id) => dispatch({ type: 'HIDE_TOAST', id })}
        />
      )}
    </div>
  );
}

export default NerdleGame;
