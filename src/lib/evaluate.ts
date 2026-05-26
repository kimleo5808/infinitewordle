export type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

export const WORD_LENGTH = 5;

export function evaluateGuess(guess: string, answer: string): TileState[] {
  const g = guess.toUpperCase();
  const a = answer.toUpperCase();

  if (g.length !== WORD_LENGTH || a.length !== WORD_LENGTH) {
    throw new Error(
      `evaluateGuess: both inputs must be exactly ${WORD_LENGTH} chars`
    );
  }

  const result: TileState[] = ['absent', 'absent', 'absent', 'absent', 'absent'];
  const remaining: Array<string | null> = a.split('');

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (g.charAt(i) === a.charAt(i)) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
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
