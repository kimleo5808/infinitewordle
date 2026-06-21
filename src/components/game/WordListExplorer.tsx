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
  /** Which axis the secondary chips/groups use. 'second' = the 2nd letter
   *  (starting-with pages); 'penultimate' = the 4th letter (ending-in pages). */
  groupBy?: 'second' | 'penultimate';
}

type Sort = 'az' | 'answers';

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
function vowelCount(w: string): number {
  let c = 0;
  for (const ch of w) if (VOWELS.has(ch)) c++;
  return c;
}

export function WordListExplorer({
  letter,
  words,
  groupBy = 'second',
}: WordListExplorerProps) {
  const wordLen = words[0]?.w.length ?? 5;
  const groupIdx = groupBy === 'penultimate' ? wordLen - 2 : 1;
  // label a group/chip: prefix form "SA" (starting) vs suffix form "SE" (ending)
  const groupLabel = (key: string) =>
    groupBy === 'penultimate' ? `${key}${letter}` : `${letter}${key}`;

  const [secondLetter, setSecondLetter] = useState<string | null>(null);
  const [answersOnly, setAnswersOnly] = useState(false);
  const [vowels, setVowels] = useState<0 | 1 | 2 | 3>(0); // 0 = any
  const [contains, setContains] = useState('');
  const [excludes, setExcludes] = useState('');
  const [sort, setSort] = useState<Sort>('az');
  const [selected, setSelected] = useState<string | null>(null);

  // distinct letters at the grouping position (for the chip row)
  const secondLetters = useMemo(() => {
    const set = new Set<string>();
    for (const { w } of words) if (w[groupIdx]) set.add(w[groupIdx]!);
    return Array.from(set).sort();
  }, [words, groupIdx]);

  const filtered = useMemo(() => {
    const c = contains.toUpperCase().replace(/[^A-Z]/g, '');
    const x = excludes.toUpperCase().replace(/[^A-Z]/g, '');
    let list = words.filter(({ w, a }) => {
      if (answersOnly && !a) return false;
      if (secondLetter && w[groupIdx] !== secondLetter) return false;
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
  }, [words, answersOnly, secondLetter, contains, excludes, vowels, sort]);

  // group by second letter (skip grouping when a single group is already pinned
  // or when sorting answers-first, where a flat list reads better)
  const groups = useMemo(() => {
    if (secondLetter || sort === 'answers') {
      return [{ label: null as string | null, items: filtered }];
    }
    const map = new Map<string, WordEntry[]>();
    for (const e of filtered) {
      const k = groupLabel(e.w[groupIdx] ?? '');
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, items]) => ({ label, items }));
  }, [filtered, secondLetter, sort, letter, groupIdx]);

  const hasFilter =
    answersOnly || secondLetter || vowels !== 0 || contains || excludes;

  function reset() {
    setSecondLetter(null);
    setAnswersOnly(false);
    setVowels(0);
    setContains('');
    setExcludes('');
  }

  const selectedEntry = selected
    ? words.find((e) => e.w === selected) ?? null
    : null;

  return (
    <div className={styles.explorer}>
      {/* ---- Filters ---- */}
      <div className={styles.filters}>
        <div className={styles.chipRow} role="group" aria-label="Filter by second letter">
          {secondLetters.map((sl) => (
            <button
              key={sl}
              type="button"
              className={`${styles.chip} ${secondLetter === sl ? styles.chipActive : ''}`}
              aria-pressed={secondLetter === sl}
              onClick={() => setSecondLetter(secondLetter === sl ? null : sl)}
            >
              {groupLabel(sl)}
            </button>
          ))}
        </div>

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
          {groups.map((g) => (
            <div className={styles.group} key={g.label ?? 'all'}>
              {g.label && <span className={styles.groupLabel}>{g.label}</span>}
              <div className={styles.grid}>
                {g.items.map((e) => (
                  <button
                    key={e.w}
                    type="button"
                    className={`${styles.pill} ${e.a ? styles.pillAnswer : ''} ${
                      selected === e.w ? styles.pillSelected : ''
                    }`}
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
            </div>
          ))}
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
            {selectedEntry.w.split('').map((ch, i) => (
              <span
                key={i}
                className={styles.previewTile}
                style={{ animationDelay: `${i * 90}ms` } as CSSProperties}
              >
                {ch}
              </span>
            ))}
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
