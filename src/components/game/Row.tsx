import styles from './game.module.css';
import { Tile } from './Tile';
import type { TileState } from './types';

interface RowProps {
  wordLength: number;
  letters: string; // 0..wordLength chars
  states: TileState[]; // length wordLength
  shake?: boolean;
  revealing?: boolean;
  waving?: boolean;
  /** Index of the most recently typed letter in this row, for pop animation. */
  justTypedIndex?: number;
  /** Gap between tile flips; Timed Wordle shortens it. */
  staggerMs?: number;
}

export const FLIP_STAGGER_MS = 250;
const WAVE_STAGGER_MS = 100;

export function Row({
  wordLength,
  letters,
  states,
  shake = false,
  revealing = false,
  waving = false,
  justTypedIndex = -1,
  staggerMs = FLIP_STAGGER_MS,
}: RowProps) {
  const tiles = Array.from({ length: wordLength }, (_, i) => {
    const letter = letters[i] ?? '';
    const state = states[i] ?? 'empty';
    return (
      <Tile
        key={i}
        letter={letter}
        state={state}
        revealing={revealing}
        revealDelay={revealing ? i * staggerMs : 0}
        waving={waving}
        waveDelay={waving ? i * WAVE_STAGGER_MS : 0}
        justTyped={i === justTypedIndex}
      />
    );
  });

  return (
    <div className={`${styles.row}${shake ? ' ' + styles.rowShake : ''}`}>
      {tiles}
    </div>
  );
}
