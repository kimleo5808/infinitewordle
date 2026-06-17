export type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

/** Default word length (classic Wordle). Variant boards pass their own. */
export const WORD_LENGTH = 5;

/**
 * Length-agnostic Wordle evaluation. Both inputs must be the same non-zero
 * length; the length is derived from the inputs, so this works for 4/5/6/7+
 * letter games without a hardcoded constant.
 */
export function evaluateGuess(guess: string, answer: string): TileState[] {
  const g = guess.toUpperCase();
  const a = answer.toUpperCase();

  if (a.length === 0 || g.length !== a.length) {
    throw new Error(
      `evaluateGuess: guess and answer must be the same non-zero length`
    );
  }

  const len = a.length;
  const result: TileState[] = new Array(len).fill('absent');
  const remaining: Array<string | null> = a.split('');

  for (let i = 0; i < len; i++) {
    if (g.charAt(i) === a.charAt(i)) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }

  for (let i = 0; i < len; i++) {
    if (result[i] === 'correct') continue;
    const letter = g.charAt(i);
    const idx = remaining.indexOf(letter);
    if (idx !== -1) {
      result[i] = 'present';
      remaining[idx] = null;
    }
  }

  return result;
}
