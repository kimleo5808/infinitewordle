import styles from './game.module.css';
import type { KeyState } from './types';
import type { MultiBoardState } from './multiReducer';

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
] as const;

interface MultiKeyboardProps {
  boards: MultiBoardState[];
  onKey: (key: string) => void;
  disabled?: boolean;
}

const SEG_CLASS = {
  unused: '',
  absent: styles.msegAbsent,
  present: styles.msegPresent,
  correct: styles.msegCorrect,
} as Record<KeyState, string>;

const PRIORITY: Record<KeyState, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  correct: 3,
};
const AGG_CLASS = {
  unused: '',
  absent: styles.keyAbsent,
  present: styles.keyPresent,
  correct: styles.keyCorrect,
} as Record<KeyState, string>;

export function MultiKeyboard({ boards, onKey, disabled = false }: MultiKeyboardProps) {
  // Up to 8 boards each get a per-board segment on the key's status strip.
  // Beyond that (Sedecordle's 16) the segments are too thin to read, so we
  // fall back to a single aggregate color per key (best state across boards).
  const aggregate = boards.length > 8;

  const aggState = (k: string): KeyState => {
    let best: KeyState = 'unused';
    for (const b of boards) {
      const st = b.keyStates[k] ?? 'unused';
      if (PRIORITY[st] > PRIORITY[best]) best = st;
    }
    return best;
  };

  return (
    <div className={styles.keyboard} aria-label="Keyboard">
      {ROWS.map((row, rIdx) => (
        <div key={rIdx} className={styles.keyboardRow}>
          {row.map((k) => {
            const isWide = k === 'ENTER' || k === 'BACKSPACE';
            const label = k === 'BACKSPACE' ? '⌫' : k === 'ENTER' ? 'Enter' : k;

            if (isWide) {
              return (
                <button
                  key={k}
                  type="button"
                  className={`${styles.key} ${styles.keyWide}`}
                  onClick={() => !disabled && onKey(k)}
                  disabled={disabled}
                  aria-label={k === 'BACKSPACE' ? 'Backspace' : 'Enter'}
                >
                  {label}
                </button>
              );
            }

            if (aggregate) {
              const st = aggState(k);
              return (
                <button
                  key={k}
                  type="button"
                  className={`${styles.key} ${AGG_CLASS[st]}`}
                  onClick={() => !disabled && onKey(k)}
                  disabled={disabled}
                  aria-label={`${k}${st !== 'unused' ? `, ${st}` : ''}`}
                >
                  {label}
                </button>
              );
            }

            // Per-board status strip along the bottom of the key.
            const segs = boards.map((b, bi) => {
              const st = b.keyStates[k] ?? 'unused';
              return (
                <span
                  key={bi}
                  className={`${styles.mseg} ${SEG_CLASS[st]} ${b.solved ? styles.msegSolved : ''}`}
                />
              );
            });

            return (
              <button
                key={k}
                type="button"
                className={`${styles.key} ${styles.mkey}`}
                onClick={() => !disabled && onKey(k)}
                disabled={disabled}
                aria-label={k}
              >
                <span className={styles.mkeyLabel}>{label}</span>
                <span className={styles.mkeyStrip} aria-hidden="true">{segs}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
