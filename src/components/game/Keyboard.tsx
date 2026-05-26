import styles from './game.module.css';
import type { KeyState } from './types';

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
] as const;

interface KeyboardProps {
  keyStates: Record<string, KeyState>;
  onKey: (key: string) => void;
  disabled?: boolean;
}

export function Keyboard({ keyStates, onKey, disabled = false }: KeyboardProps) {
  return (
    <div className={styles.keyboard} aria-label="Keyboard">
      {ROWS.map((row, rIdx) => (
        <div key={rIdx} className={styles.keyboardRow}>
          {row.map((k) => {
            const state = keyStates[k] ?? 'unused';
            const isWide = k === 'ENTER' || k === 'BACKSPACE';
            const classes = [styles.key];
            if (isWide) classes.push(styles.keyWide);
            if (state === 'correct') classes.push(styles.keyCorrect);
            else if (state === 'present') classes.push(styles.keyPresent);
            else if (state === 'absent') classes.push(styles.keyAbsent);

            const label = k === 'BACKSPACE' ? '⌫' : k === 'ENTER' ? 'Enter' : k;
            const aria =
              k === 'BACKSPACE'
                ? 'Backspace'
                : k === 'ENTER'
                  ? 'Enter'
                  : `${k}${state !== 'unused' ? `, ${state}` : ''}`;

            return (
              <button
                key={k}
                type="button"
                className={classes.join(' ')}
                onClick={() => !disabled && onKey(k)}
                disabled={disabled}
                aria-label={aria}
                aria-disabled={disabled}
              >
                {label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
