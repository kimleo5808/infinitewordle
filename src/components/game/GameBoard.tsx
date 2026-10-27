import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import styles from './game.module.css';
import { Board } from './Board';
import { Keyboard } from './Keyboard';
import { Toast } from './Toast';
import { StatsPanel } from './StatsPanel';
import { GameOverModal } from './GameOverModal';
import { initialState, reducer } from './reducer';
import { EMPTY_STATS, MAX_GUESSES, WORD_LENGTH } from './types';
import { isValidGuess, getRandomAnswer, prefetchValidGuesses } from '../../lib/words';
import { onIdle } from '../../lib/idle';
import {
  loadStats,
  saveStats,
  loadHistory,
  saveHistory,
} from '../../lib/storage';
import { buildShareText, shareOrCopy } from '../../lib/share';

export interface GameBoardProps {
  /** Word length for this board. 5 = classic, 6 = /6-letter-wordle/, … */
  wordLength?: number;
  /** Header used in the shared result text. */
  shareTitle?: string;
  /** Play this word instead of a random one (custom puzzles). */
  fixedAnswer?: string;
  /** Rows on the board; 6 everywhere except custom puzzles. */
  maxGuesses?: number;
  /** Accepted on top of the dictionary, e.g. a name used as a custom answer. */
  extraValidWords?: readonly string[];
  /** Read and write stats and history. Off for one-off custom puzzles. */
  persist?: boolean;
  /** Replaces New Game, e.g. "Make your own" on a custom puzzle. */
  primaryAction?: { label: string; onClick: () => void };
  /** Link in the shared result; defaults to the site. */
  shareUrl?: string;
}

export function GameBoard({
  wordLength = WORD_LENGTH,
  shareTitle = 'Infinite Wordle',
  fixedAnswer,
  maxGuesses = MAX_GUESSES,
  extraValidWords,
  persist = true,
  primaryAction,
  shareUrl,
}: GameBoardProps = {}) {
  const [state, dispatch] = useReducer(reducer, wordLength, (len: number) =>
    initialState(len, maxGuesses)
  );
  const [shakeRow, setShakeRow] = useState<number | null>(null);
  const [justTypedIndex, setJustTypedIndex] = useState<number>(-1);
  const initRef = useRef(false);

  const REVEAL_TOTAL_MS = wordLength * 250 + 350; // stagger + ~350ms buffer

  // === Initial mount: load persisted data and start first game ===
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const stats = persist ? loadStats(wordLength) : EMPTY_STATS;
    const history = persist ? loadHistory(wordLength) : [];
    let cancelled = false;
    const pick = fixedAnswer ? Promise.resolve(fixedAnswer) : getRandomAnswer(wordLength, history);
    void pick.then((answer) => {
      if (!cancelled) {
        dispatch({ type: 'INIT', answer, stats, history, wordLength, maxGuesses });
      }
    });
    // Warm the (large) valid-guess list on idle so the first submit is instant.
    const cancelPrefetch = onIdle(() => prefetchValidGuesses(wordLength));
    return () => {
      cancelled = true;
      cancelPrefetch();
    };
  }, [wordLength, fixedAnswer, maxGuesses, persist]);

  // === Reveal animation timer: when status becomes 'revealing', wait then dispatch REVEAL_DONE ===
  useEffect(() => {
    if (state.status !== 'revealing') return;
    const t = setTimeout(() => dispatch({ type: 'REVEAL_DONE' }), REVEAL_TOTAL_MS);
    return () => clearTimeout(t);
  }, [state.status, state.guesses.length]);

  // === Persist stats whenever they change after game end ===
  useEffect(() => {
    if (persist && (state.status === 'won' || state.status === 'lost')) {
      saveStats(state.stats, wordLength);
    }
  }, [state.status, state.stats, wordLength, persist]);

  // === Pop animation cleanup ===
  useEffect(() => {
    if (justTypedIndex < 0) return;
    const t = setTimeout(() => setJustTypedIndex(-1), 120);
    return () => clearTimeout(t);
  }, [justTypedIndex]);

  // === Shake animation cleanup ===
  useEffect(() => {
    if (shakeRow === null) return;
    const t = setTimeout(() => setShakeRow(null), 650);
    return () => clearTimeout(t);
  }, [shakeRow]);

  // === Submit flow with async validation ===
  const submitGuess = useCallback(async () => {
    if (state.status !== 'playing') return;
    const guess = state.currentGuess;
    const currentRowIdx = state.guesses.length;

    if (guess.length !== wordLength) {
      setShakeRow(currentRowIdx);
      dispatch({ type: 'SHOW_TOAST', message: 'Not enough letters' });
      return;
    }
    if (state.guesses.includes(guess)) {
      setShakeRow(currentRowIdx);
      dispatch({ type: 'SHOW_TOAST', message: 'Already guessed' });
      return;
    }
    const valid = extraValidWords?.includes(guess) || (await isValidGuess(guess, wordLength));
    if (!valid) {
      setShakeRow(currentRowIdx);
      dispatch({ type: 'SHOW_TOAST', message: 'Not in word list' });
      return;
    }
    dispatch({ type: 'SUBMIT' });
  }, [state.status, state.currentGuess, state.guesses, wordLength, extraValidWords]);

  // === Toast for win/lose announcement ===
  const prevStatusRef = useRef(state.status);
  useEffect(() => {
    if (prevStatusRef.current === state.status) return;
    prevStatusRef.current = state.status;
    if (state.status === 'won') {
      const tries = state.guesses.length;
      const phrases = ['Genius', 'Magnificent', 'Impressive', 'Splendid', 'Great', 'Phew'];
      dispatch({
        type: 'SHOW_TOAST',
        message: phrases[tries - 1] ?? 'Solved',
      });
    } else if (state.status === 'lost') {
      dispatch({
        type: 'SHOW_TOAST',
        message: `The word was ${state.answer}`,
      });
    }
  }, [state.status, state.guesses.length, state.answer]);

  // === Persist history on new game start ===
  const startNewGame = useCallback(() => {
    if (primaryAction) {
      primaryAction.onClick();
      return;
    }
    const newHistory = [...state.history, state.answer]
      .filter((w) => w.length === wordLength)
      .slice(-20);
    saveHistory(newHistory, wordLength);
    void getRandomAnswer(wordLength, newHistory).then((answer) => {
      dispatch({ type: 'NEW_GAME', answer });
    });
  }, [state.history, state.answer, wordLength, primaryAction]);

  // === Unified key handler (used by both virtual & physical keyboard) ===
  const handleKey = useCallback(
    (key: string) => {
      if (state.status === 'revealing') return;
      if (state.status === 'won' || state.status === 'lost') return;
      if (key === 'ENTER') {
        void submitGuess();
      } else if (key === 'BACKSPACE') {
        dispatch({ type: 'BACKSPACE' });
      } else if (/^[A-Z]$/.test(key)) {
        if (state.currentGuess.length < wordLength) {
          setJustTypedIndex(state.currentGuess.length);
          dispatch({ type: 'TYPE_LETTER', letter: key });
        }
      }
    },
    [state.status, state.currentGuess.length, submitGuess, wordLength]
  );

  // === Physical keyboard listener ===
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Don't intercept when modal is open (Enter would re-open the game flow)
      if (state.showModal) {
        if (e.key === 'Escape') {
          dispatch({ type: 'CLOSE_MODAL' });
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey, state.showModal]);

  // === Share handler ===
  const handleShare = useCallback(async () => {
    const text = buildShareText({
      guesses: state.guesses,
      answer: state.answer,
      won: state.status === 'won',
      title: shareTitle,
      maxGuesses,
      ...(shareUrl ? { url: shareUrl } : {}),
    });
    const result = await shareOrCopy(text);
    if (result === 'copied') {
      dispatch({ type: 'SHOW_TOAST', message: 'Copied to clipboard' });
    } else if (result === 'failed') {
      dispatch({ type: 'SHOW_TOAST', message: 'Share unavailable' });
    }
  }, [state.guesses, state.answer, state.status, shareTitle, maxGuesses, shareUrl]);

  const handleToastHide = useCallback((id: number) => {
    dispatch({ type: 'HIDE_TOAST', id });
  }, []);

  const inputDisabled =
    state.status === 'revealing' ||
    state.status === 'won' ||
    state.status === 'lost' ||
    state.status === 'idle';

  // === Render ===
  return (
    <div
      className={`${styles.gameRoot} ${styles.singleRoot}`}
      style={
        {
          '--cols': wordLength,
          // Rows beyond six: cap the tiles by screen height as well as width.
          ...(maxGuesses > MAX_GUESSES
            ? { '--tile-max-h': `calc((100svh - 470px - ${maxGuesses - 1} * var(--tile-gap)) / ${maxGuesses})` }
            : {}),
        } as CSSProperties
      }
    >
      <Board
        wordLength={wordLength}
        answer={state.answer}
        guesses={state.guesses}
        currentGuess={state.currentGuess}
        status={state.status}
        shakeRow={shakeRow}
        justTypedIndex={justTypedIndex}
        rows={maxGuesses}
      />

      <Keyboard
        keyStates={state.keyStates}
        onKey={handleKey}
        disabled={inputDisabled}
      />

      {persist && (
        <>
          <hr className={styles.divider} aria-hidden="true" />
          <StatsPanel stats={state.stats} />
        </>
      )}

      <div className={styles.buttonRow}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={startNewGame}
        >
          {primaryAction?.label ?? 'New Game'}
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
          onHide={handleToastHide}
        />
      )}

      {state.showModal && (state.status === 'won' || state.status === 'lost') && (
        <GameOverModal
          won={state.status === 'won'}
          answer={state.answer}
          guessCount={state.guesses.length}
          stats={state.stats}
          onPlayAgain={() => {
            dispatch({ type: 'CLOSE_MODAL' });
            startNewGame();
          }}
          onShare={handleShare}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          showStats={persist}
          {...(primaryAction ? { playAgainLabel: primaryAction.label } : {})}
        />
      )}
    </div>
  );
}

export default GameBoard;
