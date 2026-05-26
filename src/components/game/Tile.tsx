import styles from './game.module.css';
import type { TileState } from './types';

interface TileProps {
  letter: string;
  /** Visual state. 'tbd' = filled but not yet evaluated. */
  state: TileState;
  /** True when this tile is part of a row currently revealing. Adds flip animation. */
  revealing?: boolean;
  /** Delay in ms before this tile starts its flip animation. */
  revealDelay?: number;
  /** True when this tile is part of a winning row playing the wave animation. */
  waving?: boolean;
  /** Delay in ms before this tile starts its wave bounce. */
  waveDelay?: number;
  /** True when the letter was just typed; triggers brief pop animation. */
  justTyped?: boolean;
}

export function Tile({
  letter,
  state,
  revealing = false,
  revealDelay = 0,
  waving = false,
  waveDelay = 0,
  justTyped = false,
}: TileProps) {
  const classes = [styles.tile];

  if (letter) classes.push(styles.tileFilled);

  if (revealing) {
    if (state === 'correct') classes.push(styles.tileFlipCorrect);
    else if (state === 'present') classes.push(styles.tileFlipPresent);
    else if (state === 'absent') classes.push(styles.tileFlipAbsent);
  } else {
    if (state === 'correct') classes.push(styles.tileCorrect);
    else if (state === 'present') classes.push(styles.tilePresent);
    else if (state === 'absent') classes.push(styles.tileAbsent);
  }

  if (waving) classes.push(styles.tileWave);
  if (justTyped) classes.push(styles.tilePop);

  const style: React.CSSProperties = {};
  if (revealing && revealDelay > 0) style.animationDelay = `${revealDelay}ms`;
  if (waving && waveDelay > 0) style.animationDelay = `${waveDelay}ms`;

  return (
    <div
      className={classes.join(' ')}
      style={style}
      role="img"
      aria-label={
        letter
          ? state === 'empty' || state === 'tbd'
            ? letter
            : `${letter}, ${state}`
          : 'empty'
      }
    >
      {letter}
    </div>
  );
}
