import { useEffect, useRef } from 'react';
import styles from './game.module.css';
import { StatsPanel } from './StatsPanel';
import type { GameStats } from './types';

interface GameOverModalProps {
  won: boolean;
  answer: string;
  guessCount: number;
  stats: GameStats;
  onPlayAgain: () => void;
  onShare: () => void;
  onClose: () => void;
  /** Off for one-off custom puzzles, which keep no stats. */
  showStats?: boolean;
  playAgainLabel?: string;
}

export function GameOverModal({
  won,
  answer,
  guessCount,
  stats,
  onPlayAgain,
  onShare,
  onClose,
  showStats = true,
  playAgainLabel = 'Play Again',
}: GameOverModalProps) {
  const playAgainRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    playAgainRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const title = won
    ? `Solved in ${guessCount} ${guessCount === 1 ? 'try' : 'tries'}`
    : 'Better luck next round';

  return (
    <div
      className={styles.modalBackdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className={styles.modal} style={{ position: 'relative' }}>
        <button
          type="button"
          className={styles.modalClose}
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h2 id="gameover-title" className={styles.modalTitle}>
          {title}
        </h2>
        <div className={styles.modalAnswer}>{answer}</div>

        {showStats && <StatsPanel stats={stats} />}

        <div className={styles.buttonRow} style={{ marginTop: 24 }}>
          <button
            ref={playAgainRef}
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={onPlayAgain}
          >
            {playAgainLabel}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={onShare}
          >
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
