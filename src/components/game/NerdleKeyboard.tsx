import styles from './game.module.css';
import type { KeyState } from './types';

const ROW1 = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const ROW2 = ['ENTER', '+', '-', '*', '/', '=', 'BACKSPACE'];

interface NerdleKeyboardProps {
  keyStates: Record<string, KeyState>;
  onKey: (key: string) => void;
  disabled?: boolean;
}

export function NerdleKeyboard({ keyStates, onKey, disabled = false }: NerdleKeyboardProps) {
  const renderKey = (k: string) => {
    const isWide = k === 'ENTER' || k === 'BACKSPACE';
    const state = isWide ? 'unused' : (keyStates[k] ?? 'unused');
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
      >
        {label}
      </button>
    );
  };

  return (
    <div className={`${styles.keyboard} ${styles.nerdleKeyboard}`} aria-label="Keyboard">
      <div className={styles.keyboardRow}>{ROW1.map(renderKey)}</div>
      <div className={styles.keyboardRow}>{ROW2.map(renderKey)}</div>
    </div>
  );
}
