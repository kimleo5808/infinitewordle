import answersJson from '../data/answers.json';
import { WORD_LENGTH } from './evaluate';

const ANSWERS: readonly string[] = (answersJson as string[]).map((w) =>
  w.toUpperCase()
);

const RECENT_HISTORY_WINDOW = 20;

export function getRandomAnswer(recentHistory: readonly string[] = []): string {
  const recent = new Set(
    recentHistory.slice(-RECENT_HISTORY_WINDOW).map((w) => w.toUpperCase())
  );
  const pool = ANSWERS.filter((w) => !recent.has(w));
  const source = pool.length > 0 ? pool : ANSWERS;
  const idx = Math.floor(Math.random() * source.length);
  return source[idx]!;
}

export function isAnswer(word: string): boolean {
  const w = word.toUpperCase();
  return w.length === WORD_LENGTH && ANSWERS.includes(w);
}

let validGuessesPromise: Promise<ReadonlySet<string>> | null = null;

export function loadValidGuesses(): Promise<ReadonlySet<string>> {
  if (!validGuessesPromise) {
    validGuessesPromise = import('../data/valid-guesses.json').then((m) => {
      const arr = (m.default as string[]).map((w) => w.toUpperCase());
      return new Set(arr);
    });
  }
  return validGuessesPromise;
}

export async function isValidGuess(guess: string): Promise<boolean> {
  const g = guess.toUpperCase();
  if (!/^[A-Z]{5}$/.test(g)) return false;
  const set = await loadValidGuesses();
  return set.has(g);
}

export { ANSWERS };
