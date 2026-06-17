import styles from './game.module.css';
import { Row } from './Row';
import { evaluateGuess } from '../../lib/evaluate';
import type { TileState } from './types';
import type { MultiGameState } from './multiReducer';

interface MultiBoardProps {
  state: MultiGameState;
  shake?: boolean;
}

export function MultiBoard({ state, shake = false }: MultiBoardProps) {
  const { boards, guesses, currentGuess, status, maxGuesses, wordLength } = state;
  const lastRow = guesses.length - 1;
  const emptyStates: TileState[] = Array.from(
    { length: wordLength },
    () => 'empty'
  );

  const layoutClass =
    boards.length <= 2
      ? styles.multiBoardsDuo
      : boards.length <= 4
        ? styles.multiBoardsQuad
        : boards.length <= 8
          ? styles.multiBoardsOcto
          : styles.multiBoardsSede;

  return (
    <div className={`${styles.multiBoards} ${layoutClass}`}>
      {boards.map((b, bi) => {
        const solvedRow = b.solvedAtRow;
        const rows = Array.from({ length: maxGuesses }, (_, r) => {
          const frozenPast = b.solved && solvedRow >= 0 && r > solvedRow;

          if (r < guesses.length && !frozenPast) {
            const guess = guesses[r]!;
            const states = b.answer ? evaluateGuess(guess, b.answer) : emptyStates;
            const revealing = status === 'revealing' && r === lastRow;
            const waving = status === 'won' && b.solved && r === solvedRow;
            return (
              <Row
                key={r}
                wordLength={wordLength}
                letters={guess}
                states={states}
                revealing={revealing}
                waving={waving}
              />
            );
          }

          if (r === guesses.length && status === 'playing' && !b.solved) {
            const states: TileState[] = Array.from({ length: wordLength }, (_, i) =>
              i < currentGuess.length ? 'tbd' : 'empty'
            );
            return (
              <Row
                key={r}
                wordLength={wordLength}
                letters={currentGuess}
                states={states}
                shake={shake}
              />
            );
          }

          return <Row key={r} wordLength={wordLength} letters="" states={emptyStates} />;
        });

        return (
          <div
            key={bi}
            className={`${styles.multiBoard} ${b.solved ? styles.multiBoardSolved : ''}`}
            aria-label={`Board ${bi + 1}${b.solved ? ', solved' : ''}`}
          >
            {rows}
          </div>
        );
      })}
    </div>
  );
}
