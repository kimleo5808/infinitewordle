import styles from './game.module.css';
import { Row } from './Row';
import { evaluateGuess } from '../../lib/evaluate';
import type { TileState } from './types';
import { MAX_GUESSES, WORD_LENGTH } from './types';

interface BoardProps {
  answer: string;
  guesses: string[];
  currentGuess: string;
  status: 'idle' | 'playing' | 'revealing' | 'won' | 'lost';
  shakeRow: number | null;
  /** For pop animation on most-recent typed letter in current row. */
  justTypedIndex: number;
}

const EMPTY_STATES: TileState[] = ['empty', 'empty', 'empty', 'empty', 'empty'];

export function Board({
  answer,
  guesses,
  currentGuess,
  status,
  shakeRow,
  justTypedIndex,
}: BoardProps) {
  const lastGuessIndex = guesses.length - 1;

  const rows = Array.from({ length: MAX_GUESSES }, (_, rowIdx) => {
    const guess = guesses[rowIdx];

    if (typeof guess === 'string') {
      const states = answer ? evaluateGuess(guess, answer) : EMPTY_STATES;
      const isRevealing = status === 'revealing' && rowIdx === lastGuessIndex;
      const isWaving =
        status === 'won' && rowIdx === lastGuessIndex && guess === answer;
      return (
        <Row
          key={rowIdx}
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
      const states: TileState[] = Array.from({ length: WORD_LENGTH }, (_, i) =>
        i < currentGuess.length ? 'tbd' : 'empty'
      );
      return (
        <Row
          key={rowIdx}
          letters={currentGuess}
          states={states}
          shake={shakeRow === rowIdx}
          justTypedIndex={justTypedIndex}
        />
      );
    }

    return <Row key={rowIdx} letters="" states={EMPTY_STATES} />;
  });

  return <div className={styles.board}>{rows}</div>;
}
