// Deterministic hint + difficulty metadata for a Wordle answer.
//
// Every mechanical clue (first/last letter, vowels, repeats, difficulty) is a
// pure function of the word, so we DON'T store it in wordle-answers.json — we
// derive it at build/render time. The archive stays lean ({ n, d, w }); the
// daily answer/hint pages call computeHints(word) to render the clue ladder.
//
// Used by: /wordle-answer-today/, /wordle-hint-today/, and the archive's
// per-row detail.

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface WordleHints {
  /** Uppercased answer. */
  word: string;
  firstLetter: string;
  lastLetter: string;
  /** Distinct vowels present, in first-appearance order (e.g. ['A','E']). */
  vowels: string[];
  /** Count of vowel POSITIONS (AUDIO = 4), not distinct vowels. */
  vowelCount: number;
  /** True if any letter appears more than once. */
  hasRepeat: boolean;
  /** Distinct letter count (CANAL = 4 because A repeats). */
  uniqueLetters: number;
  startsWithVowel: boolean;
  difficulty: Difficulty;
  /** 0–9 raw score behind the difficulty band (exposed for testing/tuning). */
  difficultyScore: number;
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
// Least-common letters in English 5-letter words — their presence makes a
// puzzle harder to reach by elimination.
const RARE = new Set(['J', 'Q', 'X', 'Z', 'V', 'K', 'W']);

/**
 * Compute all mechanical hints for a Wordle answer.
 * Difficulty is a heuristic (repeats, rare letters, vowel scarcity), not the
 * official NYT rating — NYT doesn't publish one. Labelled as our estimate.
 */
export function computeHints(word: string): WordleHints {
  const w = word.toUpperCase();
  const letters = w.split('');

  const vowelPositions = letters.filter((l) => VOWELS.has(l));
  const vowels = [...new Set(vowelPositions)];
  const uniqueLetters = new Set(letters).size;
  const hasRepeat = uniqueLetters < letters.length;
  const rareCount = letters.filter((l) => RARE.has(l)).length;

  let difficultyScore = 0;
  if (hasRepeat) difficultyScore += 2; // repeated letters trip people up
  difficultyScore += rareCount * 2; // each rare letter
  if (vowelPositions.length <= 1) difficultyScore += 2; // vowel-starved
  if (uniqueLetters <= 3) difficultyScore += 1; // very few distinct letters

  const difficulty: Difficulty =
    difficultyScore >= 4 ? 'Hard' : difficultyScore >= 2 ? 'Medium' : 'Easy';

  return {
    word: w,
    firstLetter: letters[0]!,
    lastLetter: letters[letters.length - 1]!,
    vowels,
    vowelCount: vowelPositions.length,
    hasRepeat,
    uniqueLetters,
    startsWithVowel: VOWELS.has(letters[0]!),
    difficulty,
    difficultyScore,
  };
}

/** Human phrasing for the vowel clue, e.g. "two vowels (A and O)". */
export function vowelClue(hints: WordleHints): string {
  const n = hints.vowelCount;
  const nWord = ['zero', 'one', 'two', 'three', 'four', 'five'][n] ?? String(n);
  if (hints.vowels.length === 0) return 'no vowels at all';
  const list =
    hints.vowels.length === 1
      ? hints.vowels[0]
      : hints.vowels.slice(0, -1).join(', ') + ' and ' + hints.vowels.slice(-1);
  const posWord = n === 1 ? 'vowel' : 'vowels';
  return `${nWord} ${posWord} (${list})`;
}
