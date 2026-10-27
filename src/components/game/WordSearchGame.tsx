import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import styles from './wordsearch.module.css';
import {
  LEVELS,
  LEVEL_ORDER,
  MAX_SEED,
  endOf,
  formatPuzzleId,
  generatePuzzle,
  lineBetween,
  matchSelection,
  parsePuzzleId,
  snapDrag,
  type Cell,
  type Level,
} from '../../lib/wordsearch';
import { loadTimedRecord, saveTimedRecord, type TimedRecord } from '../../lib/storage';
import { shareOrCopy } from '../../lib/share';

export interface WordSearchTheme {
  id: string;
  name: string;
  words: string[];
}

interface Props {
  themes: WordSearchTheme[];
  /** Page title, printed on the worksheet and used in share text. */
  title: string;
  /** Canonical page URL; shared puzzle links add ?p=<id>. */
  pageUrl: string;
  storageId: string;
  palette?: 'default' | 'christmas';
  defaultLevel?: Level;
}

// The first puzzle of every theme and level is No. 1, so the build-time HTML
// and the hydrated game are the same grid.
const FEATURED_SEED = 1;
const HIGHLIGHT_COLORS = 6;
// Capsule half-height, in cells.
const R = 0.4;

const LEVEL_LABEL: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

const same = (a: Cell, b: Cell) => a.row === b.row && a.col === b.col;

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function Capsule({ from, to, className, style }: { from: Cell; to: Cell; className: string; style?: CSSProperties }) {
  const x1 = from.col + 0.5;
  const y1 = from.row + 0.5;
  const length = Math.hypot(to.col - from.col, to.row - from.row);
  const angle = (Math.atan2(to.row - from.row, to.col - from.col) * 180) / Math.PI;
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${angle})`}>
      <rect className={className} style={style} x={-R} y={-R} width={length + 2 * R} height={2 * R} rx={R} />
    </g>
  );
}

export default function WordSearchGame({
  themes,
  title,
  pageUrl,
  storageId,
  palette = 'default',
  defaultLevel = 'medium',
}: Props) {
  const [config, setConfig] = useState({ themeId: themes[0]!.id, level: defaultLevel, seed: FEATURED_SEED });
  const theme = themes.find((t) => t.id === config.themeId) ?? themes[0]!;
  const puzzle = useMemo(
    () => generatePuzzle(theme.words, config.level, config.seed, theme.id),
    [theme, config.level, config.seed]
  );
  const { size, placements } = puzzle;
  const total = placements.length;

  // Placement indices, in the order they were found (sets each colour).
  const [found, setFoundState] = useState<number[]>([]);
  const [anchor, setAnchorState] = useState<Cell | null>(null);
  // Mirrors of the two, so back-to-back pointer events in one task (a fast
  // double tap) read the latest value rather than the last render's.
  const foundRef = useRef<number[]>([]);
  const anchorRef = useRef<Cell | null>(null);
  const setFound = (v: number[]) => {
    foundRef.current = v;
    setFoundState(v);
  };
  const setAnchor = (v: Cell | null) => {
    anchorRef.current = v;
    setAnchorState(v);
  };
  const [drag, setDrag] = useState<{ from: Cell; to: Cell } | null>(null);
  const [miss, setMiss] = useState<{ from: Cell; to: Cell } | null>(null);
  const [focus, setFocus] = useState<Cell>({ row: 0, col: 0 });
  const [record, setRecord] = useState<TimedRecord>({ completed: 0, best: {} });
  const [finalSeconds, setFinalSeconds] = useState<number | null>(null);
  const [announce, setAnnounce] = useState('');
  const [note, setNote] = useState('');
  const [, setTick] = useState(0);

  const dragRef = useRef<{ from: Cell; moved: boolean } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Elapsed play time: banked milliseconds plus the running stretch, if any.
  const timer = useRef({ banked: 0, since: null as number | null });

  const done = found.length === total;
  const elapsedSeconds =
    finalSeconds ?? Math.floor((timer.current.banked + (timer.current.since ? Date.now() - timer.current.since : 0)) / 1000);

  const puzzleId = formatPuzzleId(theme.id, config.level, config.seed);
  const puzzleLink = `${pageUrl}?p=${puzzleId}`;

  function load(themeId: string, level: Level, seed: number) {
    setConfig({ themeId, level, seed });
    setFound([]);
    setAnchor(null);
    setDrag(null);
    setMiss(null);
    setFinalSeconds(null);
    setNote('');
    timer.current = { banked: 0, since: null };
  }

  // Saved bests, and a shared puzzle link, are client-only.
  useEffect(() => {
    setRecord(loadTimedRecord(storageId));
    const shared = parsePuzzleId(new URLSearchParams(window.location.search).get('p') ?? '');
    if (shared && themes.some((t) => t.id === shared.themeId)) load(shared.themeId, shared.level, shared.seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tick the clock while it runs; pause while the tab is hidden.
  const running = timer.current.since !== null && !done;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onVisibility = () => {
      const t = timer.current;
      if (document.hidden && t.since !== null) {
        t.banked += Date.now() - t.since;
        t.since = null;
      } else if (!document.hidden && t.since === null && t.banked > 0 && !done) {
        t.since = Date.now();
      }
      setTick((n) => n + 1);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [done]);

  useEffect(() => {
    if (!miss) return;
    const t = setTimeout(() => setMiss(null), 260);
    return () => clearTimeout(t);
  }, [miss]);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 1800);
    return () => clearTimeout(t);
  }, [note]);

  /** The clock starts on the first touch of the grid, not on page load. */
  function startClock() {
    const t = timer.current;
    if (t.since === null && t.banked === 0 && !done) {
      t.since = Date.now();
      setTick((n) => n + 1);
    }
  }

  function finish() {
    const t = timer.current;
    if (t.since !== null) t.banked += Date.now() - t.since;
    t.since = null;
    const seconds = Math.max(1, Math.round(t.banked / 1000));
    setFinalSeconds(seconds);
    const prev = loadTimedRecord(storageId);
    const best = prev.best[config.level];
    const next: TimedRecord = {
      completed: prev.completed + 1,
      best: { ...prev.best, [config.level]: best ? Math.min(best, seconds) : seconds },
    };
    saveTimedRecord(storageId, next);
    setRecord(next);
  }

  function attempt(a: Cell, b: Cell) {
    const idx = matchSelection(puzzle, a, b);
    if (idx < 0) {
      setMiss({ from: a, to: b });
      return;
    }
    const word = placements[idx]!.word;
    const current = foundRef.current;
    if (current.includes(idx)) {
      setAnnounce(`${word} is already found.`);
      return;
    }
    const next = [...current, idx];
    setFound(next);
    setAnnounce(`Found ${word}. ${next.length} of ${total}.`);
    if (next.length === total) finish();
  }

  function tap(cell: Cell) {
    if (foundRef.current.length === total) return;
    const anchor = anchorRef.current;
    if (!anchor) setAnchor(cell);
    else if (same(anchor, cell)) setAnchor(null);
    else if (lineBetween(anchor, cell)) {
      attempt(anchor, cell);
      setAnchor(null);
    } else setAnchor(cell);
  }

  /** Pointer position in cell units: fractional row and column. */
  function pointerCells(e: PointerEvent<HTMLDivElement>) {
    const rect = gridRef.current!.getBoundingClientRect();
    return {
      row: ((e.clientY - rect.top) / rect.height) * size,
      col: ((e.clientX - rect.left) / rect.width) * size,
    };
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (done || e.button !== 0) return;
    const p = pointerCells(e);
    const cell = {
      row: Math.min(size - 1, Math.max(0, Math.floor(p.row))),
      col: Math.min(size - 1, Math.max(0, Math.floor(p.col))),
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not an active pointer (synthetic events); drag still works without capture */
    }
    dragRef.current = { from: cell, moved: false };
    setDrag({ from: cell, to: cell });
    setFocus(cell);
    startClock();
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d) return;
    const p = pointerCells(e);
    const to = snapDrag(d.from, p.row, p.col, size);
    if (!same(to, d.from)) d.moved = true;
    setDrag({ from: d.from, to });
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    const p = pointerCells(e);
    const to = snapDrag(d.from, p.row, p.col, size);
    if (d.moved && !same(to, d.from)) {
      setAnchor(null);
      attempt(d.from, to);
    } else {
      tap(d.from);
    }
  }

  function onPointerCancel() {
    dragRef.current = null;
    setDrag(null);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      setFocus((f) => ({
        row: Math.min(size - 1, Math.max(0, f.row + move[0])),
        col: Math.min(size - 1, Math.max(0, f.col + move[1])),
      }));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startClock();
      tap(focus);
    } else if (e.key === 'Escape') {
      setAnchor(null);
    }
  }

  function printSheet(mode: 'puzzle' | 'key') {
    const root = document.documentElement;
    root.dataset.print = mode;
    const reset = () => {
      delete root.dataset.print;
      window.removeEventListener('afterprint', reset);
    };
    window.addEventListener('afterprint', reset);
    window.print();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(puzzleLink);
      setNote('Link copied');
    } catch {
      const r = await shareOrCopy(puzzleLink);
      setNote(r === 'failed' ? 'Could not copy' : 'Link copied');
    }
  }

  async function share() {
    const text = `${title}: ${theme.name}, ${LEVEL_LABEL[config.level]}\nAll ${total} words in ${formatTime(elapsedSeconds)}\n${puzzleLink}`;
    const r = await shareOrCopy(text);
    if (r === 'copied') setNote('Result copied');
  }

  const newRandom = () => {
    let seed = config.seed;
    while (seed === config.seed) seed = 1 + Math.floor(Math.random() * MAX_SEED);
    load(theme.id, config.level, seed);
  };

  const colorOf = (order: number): CSSProperties =>
    ({ '--hl': `var(--ws-hl-${(order % HIGHLIGHT_COLORS) + 1})` }) as CSSProperties;

  const best = record.best[config.level];
  const preview = drag && !same(drag.from, drag.to) ? drag : null;

  return (
    <div className={`${styles.root} ${palette === 'christmas' ? styles.christmas : ''}`}>
      <div className={styles.toolbar}>
        <label className={styles.themePick}>
          <span className="sr-only">Theme</span>
          <select
            className={styles.select}
            value={theme.id}
            onChange={(e) => load(e.target.value, config.level, FEATURED_SEED)}
          >
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.levels} role="radiogroup" aria-label="Difficulty">
          {LEVEL_ORDER.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={l === config.level}
              className={`${styles.level} ${l === config.level ? styles.levelOn : ''}`}
              onClick={() => l !== config.level && load(theme.id, l, FEATURED_SEED)}
            >
              {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={newRandom}>
            New puzzle
          </button>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => printSheet('puzzle')}>
            Print
          </button>
          <button type="button" className={styles.btnText} onClick={() => printSheet('key')}>
            Answer key
          </button>
        </div>
      </div>

      <div className={styles.printHead}>
        <p className={styles.printTitle}>
          {title}
          <span className={styles.printKeyLabel}> — Answer Key</span>
        </p>
        <p className={styles.printMeta}>
          {theme.name} · {LEVEL_LABEL[config.level]} · No. {config.seed}
        </p>
        <p className={styles.printName}>
          Name <span /> Date <span />
        </p>
      </div>

      <div className={styles.layout}>
        <div className={styles.boardCol}>
          <div className={styles.meta}>
            <span>
              No. {config.seed} · {theme.name} · {LEVEL_LABEL[config.level]}
            </span>
            <button type="button" className={styles.linkBtn} onClick={copyLink}>
              {note || 'Copy link'}
            </button>
          </div>
          <div className={styles.board} style={{ '--size': size } as CSSProperties}>
            <svg className={styles.marks} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
              {found.map((idx, order) => {
                const p = placements[idx]!;
                return (
                  <Capsule key={idx} from={p} to={endOf(p)} className={styles.hl} style={colorOf(order)} />
                );
              })}
              {placements.map((p, i) => (
                <Capsule key={`key-${i}`} from={p} to={endOf(p)} className={styles.key} />
              ))}
              {preview && <Capsule from={preview.from} to={preview.to} className={styles.preview} />}
              {miss && <Capsule from={miss.from} to={miss.to} className={styles.miss} />}
            </svg>
            <div
              ref={gridRef}
              className={styles.letters}
              role="grid"
              aria-label={`${theme.name} word search, ${size} by ${size}. Arrow keys move, Enter marks the first and last letter of a word.`}
              aria-activedescendant={`ws-${focus.row}-${focus.col}`}
              tabIndex={0}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onKeyDown={onKeyDown}
            >
              {puzzle.grid.map((rowText, row) => (
                <div key={row} role="row" className={styles.row}>
                  {[...rowText].map((ch, col) => {
                    const isAnchor = anchor !== null && anchor.row === row && anchor.col === col;
                    const isFocus = focus.row === row && focus.col === col;
                    return (
                      <span
                        key={col}
                        id={`ws-${row}-${col}`}
                        role="gridcell"
                        aria-label={`Row ${row + 1}, column ${col + 1}, ${ch}`}
                        aria-selected={isAnchor}
                        className={`${styles.cell} ${isAnchor ? styles.cellAnchor : ''} ${isFocus ? styles.cellFocus : ''}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.side}>
          {done ? (
            <div className={styles.result}>
              <p className={styles.resultLine}>
                All {total} found in <strong>{formatTime(elapsedSeconds)}</strong>
                {best ? <span className={styles.best}> · Best {formatTime(best)}</span> : null}
              </p>
              <div className={styles.resultActions}>
                <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={newRandom}>
                  New puzzle
                </button>
                <button type="button" className={styles.btn} onClick={share}>
                  Share
                </button>
              </div>
            </div>
          ) : (
            <p className={styles.status}>
              <span>
                <strong>{found.length}</strong> / {total} found
              </span>
              <span className={styles.clock}>{formatTime(elapsedSeconds)}</span>
            </p>
          )}
          <ul className={styles.words} aria-label="Words to find">
            {placements
              .map((p, i) => ({ word: p.word, i }))
              .sort((a, b) => a.word.localeCompare(b.word))
              .map(({ word, i }) => {
                const order = found.indexOf(i);
                return (
                  <li
                    key={word}
                    className={`${styles.word} ${order >= 0 ? styles.wordFound : ''}`}
                    style={order >= 0 ? colorOf(order) : undefined}
                  >
                    {word}
                    {order >= 0 && <span className="sr-only"> (found)</span>}
                  </li>
                );
              })}
          </ul>
        </div>
      </div>

      <p className={styles.printFoot}>{puzzleLink}</p>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
