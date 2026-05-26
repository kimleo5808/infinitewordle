import {
  DEFAULT_PREFERENCES,
  EMPTY_STATS,
  type GameStats,
  type Preferences,
} from '../components/game/types';

const NS = 'infwordle';

const KEY_STATS = `${NS}.stats`;
const KEY_PREFS = `${NS}.prefs`;
const KEY_HISTORY = `${NS}.history`;

function safeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    const test = '__infwordle_probe__';
    window.localStorage.setItem(test, '1');
    window.localStorage.removeItem(test);
    return window.localStorage;
  } catch {
    return null;
  }
}

const ls = (): Storage | null => safeLocalStorage();

function readJson<T>(key: string, fallback: T): T {
  const store = ls();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  const store = ls();
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or other write failure — silently degrade */
  }
}

export function loadStats(): GameStats {
  const raw = readJson<Partial<GameStats>>(KEY_STATS, EMPTY_STATS);
  return {
    gamesPlayed: typeof raw.gamesPlayed === 'number' ? raw.gamesPlayed : 0,
    gamesWon: typeof raw.gamesWon === 'number' ? raw.gamesWon : 0,
    currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
    maxStreak: typeof raw.maxStreak === 'number' ? raw.maxStreak : 0,
    guessDistribution:
      Array.isArray(raw.guessDistribution) && raw.guessDistribution.length === 6
        ? (raw.guessDistribution.map((n) =>
            typeof n === 'number' ? n : 0
          ) as GameStats['guessDistribution'])
        : [0, 0, 0, 0, 0, 0],
  };
}

export function saveStats(stats: GameStats): void {
  writeJson(KEY_STATS, stats);
}

export function loadPreferences(): Preferences {
  const raw = readJson<Partial<Preferences>>(KEY_PREFS, DEFAULT_PREFERENCES);
  return {
    theme:
      raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system'
        ? raw.theme
        : 'system',
    highContrast: raw.highContrast === true,
  };
}

export function savePreferences(prefs: Preferences): void {
  writeJson(KEY_PREFS, prefs);
}

export function loadHistory(): string[] {
  const raw = readJson<unknown>(KEY_HISTORY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is string => typeof x === 'string' && /^[A-Za-z]{5}$/.test(x))
    .map((w) => w.toUpperCase())
    .slice(-20);
}

export function saveHistory(history: readonly string[]): void {
  writeJson(KEY_HISTORY, history.slice(-20));
}
