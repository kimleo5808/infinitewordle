import { evaluateGuess } from './evaluate';
import { MAX_GUESSES } from '../components/game/types';

const SITE_URL = 'https://infinitewordle.net';

export interface BuildShareTextOptions {
  guesses: readonly string[];
  answer: string;
  won: boolean;
  /** Header label, e.g. "Infinite Wordle" or "Infinite Wordle (6 Letters)". */
  title?: string;
}

export function buildShareText({
  guesses,
  answer,
  won,
  title = 'Infinite Wordle',
}: BuildShareTextOptions): string {
  const score = won ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const grid = guesses
    .map((g) =>
      evaluateGuess(g, answer)
        .map((s) =>
          s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛'
        )
        .join('')
    )
    .join('\n');
  return `${title} ${score}\n\n${grid}\n\n${SITE_URL}`;
}

export type ShareResult = 'shared' | 'copied' | 'failed';

export async function shareOrCopy(text: string): Promise<ShareResult> {
  if (typeof navigator === 'undefined') return 'failed';
  // Try Web Share API first (mobile-friendly)
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (err) {
      // User cancelled or share failed; fall through to clipboard
      if (err instanceof Error && err.name === 'AbortError') return 'failed';
    }
  }
  // Clipboard fallback
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}
