// Length-parameterized word data. Each word list is a separate dynamic import
// so a page only downloads the data for the length it actually plays
// (the homepage never ships the 6-letter pool, and vice versa).

type JsonModule = { default: string[] };
type Loader = () => Promise<JsonModule>;

const ANSWER_LOADERS: Record<number, Loader> = {
  3: () => import('../data/answers-3.json'),
  4: () => import('../data/answers-4.json'),
  5: () => import('../data/answers.json'),
  6: () => import('../data/answers-6.json'),
  7: () => import('../data/answers-7.json'),
  8: () => import('../data/answers-8.json'),
  9: () => import('../data/answers-9.json'),
  10: () => import('../data/answers-10.json'),
  11: () => import('../data/answers-11.json'),
};

const GUESS_LOADERS: Record<number, Loader> = {
  3: () => import('../data/valid-guesses-3.json'),
  4: () => import('../data/valid-guesses-4.json'),
  5: () => import('../data/valid-guesses.json'),
  6: () => import('../data/valid-guesses-6.json'),
  7: () => import('../data/valid-guesses-7.json'),
  8: () => import('../data/valid-guesses-8.json'),
  9: () => import('../data/valid-guesses-9.json'),
  10: () => import('../data/valid-guesses-10.json'),
  11: () => import('../data/valid-guesses-11.json'),
};

const RECENT_HISTORY_WINDOW = 20;

const answerCache = new Map<number, Promise<readonly string[]>>();
const guessCache = new Map<number, Promise<ReadonlySet<string>>>();

function loadAnswers(length: number): Promise<readonly string[]> {
  let cached = answerCache.get(length);
  if (!cached) {
    const loader = ANSWER_LOADERS[length];
    if (!loader) throw new Error(`No answer pool configured for length ${length}`);
    cached = loader().then((m) => m.default.map((w) => w.toUpperCase()));
    answerCache.set(length, cached);
  }
  return cached;
}

function loadValidGuesses(length: number): Promise<ReadonlySet<string>> {
  let cached = guessCache.get(length);
  if (!cached) {
    const loader = GUESS_LOADERS[length];
    if (!loader) throw new Error(`No guess list configured for length ${length}`);
    cached = loader().then((m) => new Set(m.default.map((w) => w.toUpperCase())));
    guessCache.set(length, cached);
  }
  return cached;
}

/**
 * Warm the valid-guess set for `length` ahead of the first submit. The guess
 * list is the largest payload (7-letter is ~269KB) and is otherwise only
 * fetched lazily on the first guess, causing a visible stall. Calling this on
 * idle after mount hides that cost. Safe to call repeatedly (the promise is
 * cached); errors are swallowed since the real load on submit surfaces them.
 */
export function prefetchValidGuesses(length: number): void {
  if (!GUESS_LOADERS[length]) return;
  void loadValidGuesses(length).catch(() => {});
}

export async function getRandomAnswer(
  length: number,
  recentHistory: readonly string[] = []
): Promise<string> {
  const answers = await loadAnswers(length);
  const recent = new Set(
    recentHistory.slice(-RECENT_HISTORY_WINDOW).map((w) => w.toUpperCase())
  );
  const pool = answers.filter((w) => !recent.has(w));
  const source = pool.length > 0 ? pool : answers;
  const idx = Math.floor(Math.random() * source.length);
  return source[idx]!;
}

/** The answer pool for a length, most common first (custom-puzzle checks). */
export function getAnswerPool(length: number): Promise<readonly string[]> {
  return loadAnswers(length);
}

export async function isValidGuess(
  guess: string,
  length: number
): Promise<boolean> {
  const g = guess.toUpperCase();
  if (g.length !== length || !/^[A-Z]+$/.test(g)) return false;
  const set = await loadValidGuesses(length);
  return set.has(g);
}
