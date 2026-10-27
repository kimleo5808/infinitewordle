// Timed Wordle: run lengths, the clock, the score and the share text. Kept
// free of React so the rules can be tested on their own.

/** Run lengths offered, in seconds. */
export const DURATIONS = [60, 180, 300] as const;
export type Duration = (typeof DURATIONS)[number];
export const DEFAULT_DURATION: Duration = 180;
/** The clock turns red for the last stretch. */
export const WARNING_MS = 10_000;

/** Flip timing for Timed Wordle. */
export const FLIP_MS = 250;
export const FLIP_STAGGER_MS = 60;
/** The classic game's, from game.module.css and Row.tsx, for the page's comparison. */
export const CLASSIC_FLIP_MS = 600;
export const CLASSIC_STAGGER_MS = 250;
/** Milliseconds for a whole row of `letters` to flip. */
export const rowFlipMs = (letters: number, flip: number, stagger: number) => (letters - 1) * stagger + flip;

export interface WordResult {
  answer: string;
  /** Guesses used; six when the word was missed. */
  guesses: number;
  solved: boolean;
}

/** "3:00", "0:09": whole seconds, rounded up so 0:00 means time is up. */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function summarize(results: readonly WordResult[]): { solved: number; missed: number; avgGuesses: number | null } {
  const solved = results.filter((r) => r.solved);
  return {
    solved: solved.length,
    missed: results.length - solved.length,
    avgGuesses: solved.length ? solved.reduce((s, r) => s + r.guesses, 0) / solved.length : null,
  };
}

/** One square per word, green if solved; never the answers themselves. */
export function buildTimedShare(duration: number, results: readonly WordResult[], url: string): string {
  const { solved, avgGuesses } = summarize(results);
  const line =
    avgGuesses === null
      ? `${solved} words`
      : `${solved} ${solved === 1 ? 'word' : 'words'} · ${avgGuesses.toFixed(1)} guesses each`;
  const grid = results.map((r) => (r.solved ? '🟩' : '⬛')).join('');
  return `Timed Wordle ⏱️ ${formatClock(duration * 1000)}\n${line}${grid ? `\n${grid}` : ''}\n${url}`;
}
