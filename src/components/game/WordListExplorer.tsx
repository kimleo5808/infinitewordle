import { useMemo, useState, type CSSProperties } from 'react';
import styles from './wordlist.module.css';

export interface WordEntry {
  /** the word, uppercase */
  w: string;
  /** answer-eligible (can be a daily answer) */
  a: boolean;
}

export interface WordListExplorerProps {
  /** The fixed letter for this page, uppercase (e.g. "S"). */
  letter: string;
  /** Every valid word for this page, pre-sorted A–Z. */
  words: WordEntry[];
  /** Which axis the secondary chips/groups use.
   *  'second'      = the 2nd letter (starting-with pages),
   *  'penultimate' = the 4th letter (ending-in pages),
   *  'position'    = where the page letter sits in the word (contains pages),
   *  'first'       = the word's 1st letter (two-letter pair pages). */
  groupBy?: 'second' | 'penultimate' | 'position' | 'first';
  /** 1-indexed positions that are "known correct" (green) in the tap-to-play
   *  preview — used by combination pages where the first & last tiles are
   *  fixed. When omitted, every preview tile is green (single-letter pages). */
  greenPositions?: number[];
  /** Letters that are "present" (yellow, position unknown) in the tap-to-play
   *  preview — used by two-letter pair pages. Tiles whose letter is in this set
   *  render yellow, the rest neutral. Ignored if greenPositions is set. */
  presentLetters?: string[];
}

type Sort = 'az' | 'answers';

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
function vowelCount(w: string): number {
  let c = 0;
  for (const ch of w) if (VOWELS.has(ch)) c++;
  return c;
}

const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
const ord = (n: number) => ORD[n - 1] ?? `${n}th`;

/** Words per group shown before the "Show all" control; the rest are rendered
 *  into the DOM (so they ship in the SSR HTML for crawlers) but hidden via CSS
 *  until expanded — keeps the initial paint small on big letters like S. */
const COLLAPSE_LIMIT = 120;

export function WordListExplorer({
  letter,
  words,
  groupBy = 'second',
  greenPositions,
  presentLetters,
}: WordListExplorerProps) {
  const greenSet = greenPositions ? new Set(greenPositions) : null;
  const presentSet = presentLetters ? new Set(presentLetters.map((l) => l.toUpperCase())) : null;
  const wordLen = words[0]?.w.length ?? 5;
  const isPosition = groupBy === 'position';
  const isFirst = groupBy === 'first';
  const groupIdx = isFirst ? 0 : groupBy === 'penultimate' ? wordLen - 2 : 1;

  // positions (1-indexed) where the page letter appears in a word
  const positionsOf = (w: string): number[] => {
    const out: number[] = [];
    for (let i = 0; i < w.length; i++) if (w[i] === letter) out.push(i + 1);
    return out;
  };

  // label a group/chip: prefix "SA" (starting), suffix "SE" (ending),
  // ordinal "1st" (contains/position)
  const chipLabel = (key: string) =>
    isPosition
      ? ord(Number(key))
      : isFirst
        ? key
        : groupBy === 'penultimate'
          ? `${key}${letter}`
          : `${letter}${key}`;
  const groupHeader = (key: string) =>
    isPosition
      ? `${letter} in ${ord(Number(key))} position`
      : isFirst
        ? `Starts with ${key}`
        : chipLabel(key);

  const [sel, setSel] = useState<string | null>(null);
  const [answersOnly, setAnswersOnly] = useState(false);
  const [vowels, setVowels] = useState<0 | 1 | 2 | 3>(0); // 0 = any
  const [contains, setContains] = useState('');
  const [excludes, setExcludes] = useState('');
  const [sort, setSort] = useState<Sort>('az');
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // distinct keys for the chip row
  const chipKeys = useMemo(() => {
    if (isPosition) {
      const set = new Set<number>();
      for (const { w } of words) for (const p of positionsOf(w)) set.add(p);
      return Array.from(set).sort((a, b) => a - b).map(String);
    }
    const set = new Set<string>();
    for (const { w } of words) if (w[groupIdx]) set.add(w[groupIdx]!);
    return Array.from(set).sort();
  }, [words, isPosition, groupIdx]);

  // contains pages get a second chip row: every OTHER letter that co-occurs
  // with the page letter, so you can narrow to words that also contain it.
  const alsoLetters = useMemo(() => {
    if (!isPosition) return [];
    const set = new Set<string>();
    for (const { w } of words) for (const ch of w) if (ch !== letter) set.add(ch);
    return Array.from(set).sort();
  }, [words, isPosition, letter]);

  const filtered = useMemo(() => {
    const c = contains.toUpperCase().replace(/[^A-Z]/g, '');
    const x = excludes.toUpperCase().replace(/[^A-Z]/g, '');
    let list = words.filter(({ w, a }) => {
      if (answersOnly && !a) return false;
      if (sel) {
        if (isPosition) {
          if (w[Number(sel) - 1] !== letter) return false;
        } else if (w[groupIdx] !== sel) {
          return false;
        }
      }
      if (c && !w.includes(c)) return false;
      if (x && w.includes(x)) return false;
      if (vowels !== 0) {
        const v = vowelCount(w);
        if (vowels === 1 && v > 1) return false;
        if (vowels === 2 && v !== 2) return false;
        if (vowels === 3 && v < 3) return false;
      }
      return true;
    });
    if (sort === 'answers') {
      list = [...list].sort((p, q) =>
        p.a === q.a ? p.w.localeCompare(q.w) : p.a ? -1 : 1
      );
    }
    return list;
  }, [words, answersOnly, sel, isPosition, letter, contains, excludes, vowels, sort, groupIdx]);

  // group the filtered list. When a chip is pinned or sorting answers-first, a
  // flat list reads better. Otherwise group by the axis; for 'position' each
  // word lands in the group of its FIRST occurrence (so no duplicate tiles).
  const groups = useMemo(() => {
    if (sel || sort === 'answers') {
      return [{ key: null as string | null, items: filtered }];
    }
    const map = new Map<string, WordEntry[]>();
    for (const e of filtered) {
      const k = isPosition
        ? String(positionsOf(e.w)[0] ?? 1)
        : e.w[groupIdx] ?? '';
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return Array.from(map.entries())
      .sort((a, b) =>
        isPosition ? Number(a[0]) - Number(b[0]) : a[0].localeCompare(b[0])
      )
      .map(([key, items]) => ({ key, items }));
  }, [filtered, sel, sort, isPosition, letter, groupIdx]);

  const hasFilter = answersOnly || sel || vowels !== 0 || contains || excludes;

  function reset() {
    setSel(null);
    setAnswersOnly(false);
    setVowels(0);
    setContains('');
    setExcludes('');
  }

  const selectedEntry = selected
    ? words.find((e) => e.w === selected) ?? null
    : null;

  const chipAria = isPosition
    ? `Filter by position of ${letter}`
    : isFirst
      ? 'Filter by first letter'
      : 'Filter by second letter';

  return (
    <div className={styles.explorer}>
      {/* ---- Filters ---- */}
      <div className={styles.filters}>
        {isPosition ? (
          <>
            <div className={styles.chipStack}>
              <span className={styles.filterLabel}>{letter} is in</span>
              <div className={styles.chipRow} role="group" aria-label={chipAria}>
                {chipKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`${styles.chip} ${sel === k ? styles.chipActive : ''}`}
                    aria-pressed={sel === k}
                    onClick={() => setSel(sel === k ? null : k)}
                  >
                    {chipLabel(k)}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.chipStack}>
              <span className={styles.filterLabel}>Also contains</span>
              <div className={styles.chipRow} role="group" aria-label="Filter by another letter the word contains">
                {alsoLetters.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`${styles.chip} ${contains === l ? styles.chipActive : ''}`}
                    aria-pressed={contains === l}
                    onClick={() => setContains(contains === l ? '' : l)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className={styles.chipStack}>
            <span className={styles.filterLabel}>
              {isFirst
                ? 'First letter'
                : groupBy === 'penultimate'
                  ? `Letter before ${letter}`
                  : `Letter after ${letter}`}
            </span>
            <div className={styles.chipRow} role="group" aria-label={chipAria}>
              {chipKeys.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`${styles.chip} ${sel === k ? styles.chipActive : ''}`}
                  aria-pressed={sel === k}
                  onClick={() => setSel(sel === k ? null : k)}
                >
                  {chipLabel(k)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.controlRow}>
          <label className={`${styles.toggle} ${answersOnly ? styles.toggleOn : ''}`}>
            <input
              type="checkbox"
              checked={answersOnly}
              onChange={(e) => setAnswersOnly(e.target.checked)}
              hidden
            />
            <span className={styles.toggleTrack} aria-hidden="true" />
            Answers only
          </label>

          <span className={styles.controlGroup}>
            <span className={styles.filterLabel}>Vowels</span>
            <span className={styles.segment} role="group" aria-label="Filter by vowel count">
              {([0, 1, 2, 3] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`${styles.segmentBtn} ${vowels === v ? styles.segmentActive : ''}`}
                  aria-pressed={vowels === v}
                  onClick={() => setVowels(v)}
                >
                  {v === 0 ? 'Any' : v === 3 ? '3+' : v}
                </button>
              ))}
            </span>
          </span>

          {!isPosition && (
            <label className={styles.controlGroup}>
              <span className={styles.filterLabel}>Contains</span>
              <input
                className={styles.charInput}
                maxLength={1}
                value={contains}
                onChange={(e) => setContains(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                aria-label="Must contain letter"
              />
            </label>
          )}

          <label className={styles.controlGroup}>
            <span className={styles.filterLabel}>Excludes</span>
            <input
              className={styles.charInput}
              maxLength={1}
              value={excludes}
              onChange={(e) => setExcludes(e.target.value.replace(/[^a-zA-Z]/g, ''))}
              aria-label="Must not contain letter"
            />
          </label>

          <label className={styles.controlGroup}>
            <span className={styles.filterLabel}>Sort</span>
            <select
              className={styles.sortSelect}
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort order"
            >
              <option value="az">A–Z</option>
              <option value="answers">Answers first</option>
            </select>
          </label>

          {hasFilter && (
            <button type="button" className={styles.clearBtn} onClick={reset}>
              Clear ✕
            </button>
          )}
        </div>
      </div>

      {/* ---- Result meta + legend ---- */}
      <div className={styles.metaRow}>
        <span className={styles.count}>
          <strong>{filtered.length}</strong> word{filtered.length === 1 ? '' : 's'}
        </span>
        <span className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendDotAnswer}`} /> Answer word
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.legendDotValid}`} /> Valid guess
          </span>
        </span>
      </div>

      {/* ---- Grouped grid ---- */}
      {filtered.length === 0 ? (
        <p className={styles.empty}>No words match these filters.</p>
      ) : (
        <div className={styles.groups}>
          {groups.map((g) => {
            const gkey = g.key ?? 'all';
            const isOpen = expanded.has(gkey);
            const overflow = g.items.length > COLLAPSE_LIMIT;
            return (
              <div className={styles.group} key={gkey}>
                {g.key && <span className={styles.groupLabel}>{groupHeader(g.key)}</span>}
                <div className={styles.grid}>
                  {g.items.map((e, i) => (
                    <button
                      key={e.w}
                      type="button"
                      className={`${styles.pill} ${e.a ? styles.pillAnswer : ''} ${
                        selected === e.w ? styles.pillSelected : ''
                      } ${overflow && !isOpen && i >= COLLAPSE_LIMIT ? styles.pillHidden : ''}`}
                      onClick={() => setSelected(e.w)}
                      title={e.a ? 'Answer word — tap to preview' : 'Valid guess — tap to preview'}
                    >
                      {e.w}
                      <span
                        className={`${styles.dot} ${e.a ? styles.dotAnswer : styles.dotValid}`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                {overflow && !isOpen && (
                  <button
                    type="button"
                    className={styles.showMore}
                    onClick={() =>
                      setExpanded((prev) => new Set(prev).add(gkey))
                    }
                  >
                    Show all {g.items.length} ▾
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ---- Play panel ---- */}
      {selectedEntry && (
        <div className={styles.playPanel}>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => setSelected(null)}
          >
            Close ✕
          </button>
          <div className={styles.previewRow} aria-label={selectedEntry.w}>
            {selectedEntry.w.split('').map((ch, i) => {
              // combo pages fix positions (green); pair pages mark letters
              // present (yellow); single-letter pages colour every tile green.
              let tone = styles.previewTile;
              if (greenSet) {
                if (!greenSet.has(i + 1)) tone += ` ${styles.previewTileNeutral}`;
              } else if (presentSet) {
                tone += presentSet.has(ch) ? ` ${styles.previewTilePresent}` : ` ${styles.previewTileNeutral}`;
              }
              return (
                <span
                  key={i}
                  className={tone}
                  style={{ animationDelay: `${i * 90}ms` } as CSSProperties}
                >
                  {ch}
                </span>
              );
            })}
          </div>
          <p className={styles.playCaption}>
            <strong>{selectedEntry.w}</strong> ·{' '}
            {selectedEntry.a ? 'can be a Wordle answer' : 'a valid guess'}
          </p>
          <div className={styles.playLinks}>
            <a className={styles.playLink} href="/">
              Play full game ▶
            </a>
            <a className={styles.playLink} href="/wordle-solver/">
              Open in Solver 🔍
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default WordListExplorer;
