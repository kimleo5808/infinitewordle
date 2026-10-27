import {
  DEFAULT_PREFERENCES,
  EMPTY_STATS,
  type GameStats,
  type Preferences,
} from '../components/game/types';

const NS = 'infwordle';

const KEY_PREFS = `${NS}.prefs`;

// Stats and history are namespaced per word length so each variant
// (5-letter, 6-letter, …) keeps its own streak and recent-answer history.
// Length 5 keeps the original un-suffixed keys for backward compatibility.
function statsKey(length: number): string {
  return length === 5 ? `${NS}.stats` : `${NS}.stats.${length}`;
}
function historyKey(length: number): string {
  return length === 5 ? `${NS}.history` : `${NS}.history.${length}`;
}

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

function normalizeStats(raw: Partial<GameStats>, distLength: number): GameStats {
  const dist = Array.isArray(raw.guessDistribution)
    ? raw.guessDistribution.map((n) => (typeof n === 'number' ? n : 0))
    : [];
  // pad/trim to the expected length for this mode
  const guessDistribution = Array.from(
    { length: distLength },
    (_, i) => dist[i] ?? 0
  );
  return {
    gamesPlayed: typeof raw.gamesPlayed === 'number' ? raw.gamesPlayed : 0,
    gamesWon: typeof raw.gamesWon === 'number' ? raw.gamesWon : 0,
    currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
    maxStreak: typeof raw.maxStreak === 'number' ? raw.maxStreak : 0,
    guessDistribution,
  };
}

export function loadStats(length: number = 5): GameStats {
  const raw = readJson<Partial<GameStats>>(statsKey(length), EMPTY_STATS);
  return normalizeStats(raw, 6);
}

export function saveStats(stats: GameStats, length: number = 5): void {
  writeJson(statsKey(length), stats);
}

// === Multi-board modes (Dordle, Quordle): namespaced by a string id, with a
// guess distribution sized to that mode's max guesses (7, 9, …). ===
export function loadStatsById(id: string, maxGuesses: number): GameStats {
  const raw = readJson<Partial<GameStats>>(`${NS}.stats.${id}`, {});
  return normalizeStats(raw, maxGuesses);
}

export function saveStatsById(id: string, stats: GameStats): void {
  writeJson(`${NS}.stats.${id}`, stats);
}

/** Untimed-guess games (word search): puzzles finished and best time per level. */
export interface TimedRecord {
  completed: number;
  /** Fastest finish in seconds, keyed by level. */
  best: Record<string, number>;
}

export function loadTimedRecord(id: string): TimedRecord {
  const raw = readJson<Partial<TimedRecord>>(`${NS}.times.${id}`, {});
  const best: Record<string, number> = {};
  if (raw.best && typeof raw.best === 'object') {
    for (const [k, v] of Object.entries(raw.best)) {
      if (typeof v === 'number' && v > 0) best[k] = v;
    }
  }
  return { completed: typeof raw.completed === 'number' ? raw.completed : 0, best };
}

export function saveTimedRecord(id: string, record: TimedRecord): void {
  writeJson(`${NS}.times.${id}`, record);
}

/** Timed Wordle: per run length in seconds, the best score, runs and words solved. */
export interface TimedWordleRecord {
  best: Record<string, number>;
  runs: Record<string, number>;
  solved: Record<string, number>;
}

function countMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'number' && v >= 0) out[k] = v;
    }
  }
  return out;
}

export function loadTimedWordleRecord(): TimedWordleRecord {
  const raw = readJson<Partial<Record<keyof TimedWordleRecord, unknown>>>(`${NS}.timed-wordle`, {});
  return { best: countMap(raw.best), runs: countMap(raw.runs), solved: countMap(raw.solved) };
}

export function saveTimedWordleRecord(record: TimedWordleRecord): void {
  writeJson(`${NS}.timed-wordle`, record);
}

export function loadHistoryById(id: string): string[] {
  const raw = readJson<unknown>(`${NS}.history.${id}`, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is string => typeof x === 'string' && /^[A-Za-z]{5}$/.test(x))
    .map((w) => w.toUpperCase())
    .slice(-40);
}

export function saveHistoryById(id: string, history: readonly string[]): void {
  writeJson(`${NS}.history.${id}`, history.slice(-40));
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

export function loadHistory(length: number = 5): string[] {
  const raw = readJson<unknown>(historyKey(length), []);
  if (!Array.isArray(raw)) return [];
  const re = new RegExp(`^[A-Za-z]{${length}}$`);
  return raw
    .filter((x): x is string => typeof x === 'string' && re.test(x))
    .map((w) => w.toUpperCase())
    .slice(-20);
}

export function saveHistory(history: readonly string[], length: number = 5): void {
  writeJson(historyKey(length), history.slice(-20));
}
