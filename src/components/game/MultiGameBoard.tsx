import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import styles from './game.module.css';
import { MultiBoard } from './MultiBoard';
import { MultiKeyboard } from './MultiKeyboard';
import { Toast } from './Toast';
import { StatsPanel } from './StatsPanel';
import { initialState, reducer, MULTI_WORD_LENGTH } from './multiReducer';
import { isValidGuess, getRandomAnswer, prefetchValidGuesses } from '../../lib/words';
import { onIdle } from '../../lib/idle';
import {
  loadStatsById,
  saveStatsById,
  loadHistoryById,
  saveHistoryById,
} from '../../lib/storage';
import { shareOrCopy } from '../../lib/share';

const SITE_URL = 'https://infinitewordle.net';
const NUM_EMOJI = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

export interface MultiGameBoardProps {
  /** Persistence + share id, e.g. "dordle" or "quordle". */
  gameId: string;
  boardCount: number;
  maxGuesses: number;
  shareTitle: string;
}

async function pickAnswers(
  count: number,
  history: readonly string[]
): Promise<string[]> {
  const chosen: string[] = [];
  let exclude = [...history];
  for (let i = 0; i < count; i++) {
    const w = await getRandomAnswer(MULTI_WORD_LENGTH, exclude);
    chosen.push(w);
    exclude = [...exclude, w];
  }
  return chosen;
}

export function MultiGameBoard({
  gameId,
  boardCount,
  maxGuesses,
  shareTitle,
}: MultiGameBoardProps) {
  const [state, dispatch] = useReducer(reducer, { boardCount, maxGuesses }, initialState);
  const [shakeRow, setShakeRow] = useState(false);
  const initRef = useRef(false);

  const REVEAL_TOTAL_MS = MULTI_WORD_LENGTH * 250 + 350;

  // === Initial mount ===
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const stats = loadStatsById(gameId, maxGuesses);
    const history = loadHistoryById(gameId);
    let cancelled = false;
    void pickAnswers(boardCount, history).then((answers) => {
      if (!cancelled) {
        dispatch({ type: 'INIT', answers, stats, history, boardCount, maxGuesses });
      }
    });
    // Warm the valid-guess list on idle so the first submit is instant.
    const cancelPrefetch = onIdle(() => prefetchValidGuesses(MULTI_WORD_LENGTH));
    return () => {
      cancelled = true;
      cancelPrefetch();
    };
  }, [gameId, boardCount, maxGuesses]);

  // === Reveal timer ===
  useEffect(() => {
    if (state.status !== 'revealing') return;
    const t = setTimeout(() => dispatch({ type: 'REVEAL_DONE' }), REVEAL_TOTAL_MS);
    return () => clearTimeout(t);
  }, [state.status, state.guesses.length, REVEAL_TOTAL_MS]);

  // === Persist stats after game end ===
  useEffect(() => {
    if (state.status === 'won' || state.status === 'lost') {
      saveStatsById(gameId, state.stats);
    }
  }, [state.status, state.stats, gameId]);

  // === Shake cleanup ===
  useEffect(() => {
    if (!shakeRow) return;
    const t = setTimeout(() => setShakeRow(false), 650);
    return () => clearTimeout(t);
  }, [shakeRow]);

  // === Win/lose announcement ===
  const prevStatus = useRef(state.status);
  useEffect(() => {
    if (prevStatus.current === state.status) return;
    prevStatus.current = state.status;
    if (state.status === 'won') {
      dispatch({ type: 'SHOW_TOAST', message: `Solved in ${state.guesses.length}!` });
    } else if (state.status === 'lost') {
      dispatch({ type: 'SHOW_TOAST', message: 'Out of guesses' });
    }
  }, [state.status, state.guesses.length]);

  // === Submit ===
  const submitGuess = useCallback(async () => {
    if (state.status !== 'playing') return;
    const guess = state.currentGuess;
    if (guess.length !== MULTI_WORD_LENGTH) {
      setShakeRow(true);
      dispatch({ type: 'SHOW_TOAST', message: 'Not enough letters' });
      return;
    }
    if (state.guesses.includes(guess)) {
      setShakeRow(true);
      dispatch({ type: 'SHOW_TOAST', message: 'Already guessed' });
      return;
    }
    const valid = await isValidGuess(guess, MULTI_WORD_LENGTH);
    if (!valid) {
      setShakeRow(true);
      dispatch({ type: 'SHOW_TOAST', message: 'Not in word list' });
      return;
    }
    dispatch({ type: 'SUBMIT' });
  }, [state.status, state.currentGuess, state.guesses]);

  // === Key handling ===
  const handleKey = useCallback(
    (key: string) => {
      if (state.status === 'revealing' || state.status === 'won' || state.status === 'lost') {
        return;
      }
      if (key === 'ENTER') void submitGuess();
      else if (key === 'BACKSPACE') dispatch({ type: 'BACKSPACE' });
      else if (/^[A-Z]$/.test(key)) dispatch({ type: 'TYPE_LETTER', letter: key });
    },
    [state.status, submitGuess]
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
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  // === New game ===
  const startNewGame = useCallback(() => {
    const newHistory = [...state.history, ...state.boards.map((b) => b.answer)]
      .filter((w) => w.length === MULTI_WORD_LENGTH)
      .slice(-40);
    saveHistoryById(gameId, newHistory);
    void pickAnswers(boardCount, newHistory).then((answers) => {
      dispatch({ type: 'NEW_GAME', answers });
    });
  }, [state.history, state.boards, gameId, boardCount]);

  // === Share ===
  const handleShare = useCallback(async () => {
    if (state.guesses.length === 0) return;
    const won = state.status === 'won';
    const score = won ? `${state.guesses.length}/${state.maxGuesses}` : `X/${state.maxGuesses}`;
    const marks = state.boards.map((b) =>
      b.solved ? (NUM_EMOJI[b.solvedAtRow] ?? String(b.solvedAtRow + 1)) : '🟥'
    );
    // Lay the per-board marks out in the same column count as the board grid.
    const perRow = state.boards.length > 8 ? 4 : 2;
    const lines: string[] = [];
    for (let i = 0; i < marks.length; i += perRow) {
      lines.push(marks.slice(i, i + perRow).join(' '));
    }
    const text = `${shareTitle} ${score}\n\n${lines.join('\n')}\n\n${SITE_URL}`;
    const result = await shareOrCopy(text);
    if (result === 'copied') dispatch({ type: 'SHOW_TOAST', message: 'Copied to clipboard' });
    else if (result === 'failed') dispatch({ type: 'SHOW_TOAST', message: 'Share unavailable' });
  }, [state.guesses.length, state.status, state.boards, state.maxGuesses, shareTitle]);

  const gameOver = state.status === 'won' || state.status === 'lost';

  return (
    <div
      className={`${styles.gameRoot} ${styles.multiRoot}`}
    >
      <MultiBoard state={state} shake={shakeRow} />

      {gameOver && (
        <div className={styles.multiAnswers} aria-live="polite">
          {state.boards.map((b, i) => (
            <span
              key={i}
              className={`${styles.multiAnswerChip} ${b.solved ? styles.multiAnswerChipSolved : ''}`}
            >
              {b.answer}
            </span>
          ))}
        </div>
      )}

      <div className={styles.multiKbDock}>
        <MultiKeyboard
          boards={state.boards}
          onKey={handleKey}
          disabled={state.status !== 'playing'}
        />
      </div>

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

export default MultiGameBoard;
