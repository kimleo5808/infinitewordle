import styles from './game.module.css';
import { Row } from './Row';
import { evaluateGuess } from '../../lib/evaluate';
import type { TileState } from './types';
import { MAX_GUESSES } from './types';

interface BoardProps {
  wordLength: number;
  answer: string;
  guesses: string[];
  currentGuess: string;
  status: 'idle' | 'playing' | 'revealing' | 'won' | 'lost';
  shakeRow: number | null;
  /** For pop animation on most-recent typed letter in current row. */
  justTypedIndex: number;
}

export function Board({
  wordLength,
  answer,
  guesses,
  currentGuess,
  status,
  shakeRow,
  justTypedIndex,
}: BoardProps) {
  const lastGuessIndex = guesses.length - 1;
  const emptyStates: TileState[] = Array.from(
    { length: wordLength },
    () => 'empty'
  );

  const rows = Array.from({ length: MAX_GUESSES }, (_, rowIdx) => {
    const guess = guesses[rowIdx];

    if (typeof guess === 'string') {
      const states = answer ? evaluateGuess(guess, answer) : emptyStates;
      const isRevealing = status === 'revealing' && rowIdx === lastGuessIndex;
      const isWaving =
        status === 'won' && rowIdx === lastGuessIndex && guess === answer;
      return (
        <Row
          key={rowIdx}
          wordLength={wordLength}
          letters={guess}
          states={states}
          revealing={isRevealing}
          waving={isWaving}
        />
      );
    }

    // Current input row?
    const isCurrentRow = rowIdx === guesses.length && status === 'playing';
    if (isCurrentRow) {
      const states: TileState[] = Array.from({ length: wordLength }, (_, i) =>
        i < currentGuess.length ? 'tbd' : 'empty'
      );
      return (
        <Row
          key={rowIdx}
          wordLength={wordLength}
          letters={currentGuess}
          states={states}
          shake={shakeRow === rowIdx}
          justTypedIndex={justTypedIndex}
        />
      );
    }

    return (
      <Row key={rowIdx} wordLength={wordLength} letters="" states={emptyStates} />
    );
  });

  return <div className={styles.board}>{rows}</div>;
}
