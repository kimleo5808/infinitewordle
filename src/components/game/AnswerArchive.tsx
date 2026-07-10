import { useMemo, useState } from 'react';
import styles from './archive.module.css';

export interface ArchiveRow {
  n: number;
  d: string;
  w: string;
}

export interface AnswerArchiveProps {
  /** All answers, ascending by puzzle number. */
  rows: ArchiveRow[];
  /** Puzzle number to mask (today's answer stays hidden until revealed). */
  todayNum: number;
}

type Sort = 'newest' | 'oldest';
type Reuse = 'all' | 'unique' | 'repeated';

/** How many rows are visible before "Load more". The rest stay in the DOM
 *  (hidden via CSS) so every answer ships in the SSR HTML for crawlers. */
const PAGE = 100;

export function AnswerArchive({ rows, todayNum }: AnswerArchiveProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [reuse, setReuse] = useState<Reuse>('all');
  const [shown, setShown] = useState(PAGE);
  const [revealed, setRevealed] = useState(false);

  // Count each word's uses + remember the previous puzzle number it appeared on.
  const { countOf, lastUsedOf } = useMemo(() => {
    const countOf = new Map<string, number>();
    const seenAt = new Map<string, number>();
    const lastUsedOf = new Map<number, number>();
    for (const r of rows) {
      countOf.set(r.w, (countOf.get(r.w) ?? 0) + 1);
      const prev = seenAt.get(r.w);
      if (prev !== undefined) lastUsedOf.set(r.n, prev);
      seenAt.set(r.w, r.n);
    }
    return { countOf, lastUsedOf };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    let list = rows.filter((r) => {
      if (reuse === 'unique' && (countOf.get(r.w) ?? 0) > 1) return false;
      if (reuse === 'repeated' && (countOf.get(r.w) ?? 0) < 2) return false;
      if (!q) return true;
      return (
        r.w.includes(q) || r.d.includes(q) || String(r.n).includes(q)
      );
    });
    list = sort === 'newest' ? [...list].reverse() : list;
    return list;
  }, [rows, query, reuse, sort, countOf]);

  const total = rows.length;
  const visibleCount = Math.min(shown, filtered.length);

  function onControlChange<T>(setter: (v: T) => void, v: T) {
    setter(v);
    setShown(PAGE); // reset paging when the result set changes
  }

  return (
    <div className={styles.archive}>
      {/* ---- Control bar ---- */}
      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon} aria-hidden="true">⌕</span>
          <input
            className={styles.search}
            type="search"
            value={query}
            onChange={(e) => onControlChange(setQuery, e.target.value)}
            placeholder="Filter by word, date, or puzzle #"
            aria-label="Filter Wordle answers by word, date, or puzzle number"
          />
        </div>

        <span className={styles.segGroup} role="group" aria-label="Sort order">
          {(['newest', 'oldest'] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`${styles.chip} ${sort === s ? styles.chipActive : ''}`}
              aria-pressed={sort === s}
              onClick={() => onControlChange(setSort, s)}
            >
              {s === 'newest' ? 'Newest' : 'Oldest'}
            </button>
          ))}
        </span>

        <span className={styles.segGroup} role="group" aria-label="Reuse filter">
          {(['all', 'unique', 'repeated'] as const).map((r) => (
            <button
              key={r}
              type="button"
              className={`${styles.chip} ${reuse === r ? styles.chipActive : ''}`}
              aria-pressed={reuse === r}
              onClick={() => onControlChange(setReuse, r)}
            >
              {r === 'all' ? 'All' : r === 'unique' ? 'Unique' : 'Repeated'}
            </button>
          ))}
        </span>
      </div>

      <p className={styles.count} aria-live="polite">
        <strong>{filtered.length.toLocaleString()}</strong>
        {filtered.length === total ? ' answers' : ` of ${total.toLocaleString()} answers`}
        {filtered.length > visibleCount && ` · showing ${visibleCount.toLocaleString()}`}
      </p>

      {/* ---- Table (all rows in DOM; overflow hidden via CSS for crawlers) ---- */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.thNum}>#</th>
              <th className={styles.thWord}>Word</th>
              <th className={styles.thDate}>Date</th>
              <th className={styles.thLast}>Last used</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.empty}>No answers match your filter.</td>
              </tr>
            ) : (
              filtered.map((r, i) => {
                const isToday = r.n === todayNum;
                const last = lastUsedOf.get(r.n);
                return (
                  <tr
                    key={r.n}
                    className={i >= visibleCount ? styles.rowHidden : ''}
                  >
                    <td className={styles.tdNum}>{r.n.toLocaleString()}</td>
                    <td className={styles.tdWord}>
                      {isToday && !revealed ? (
                        <button
                          type="button"
                          className={styles.revealInline}
                          onClick={() => setRevealed(true)}
                          aria-label="Reveal today's answer"
                        >
                          <span className={styles.masked} aria-hidden="true">#####</span>
                          <span className={styles.revealHint}>Reveal</span>
                        </button>
                      ) : (
                        <a className={styles.wordLink} href="/">{r.w}</a>
                      )}
                    </td>
                    <td className={styles.tdDate}>{r.d}</td>
                    <td className={styles.tdLast}>
                      {last !== undefined ? `#${last.toLocaleString()}` : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > visibleCount && (
        <button
          type="button"
          className={styles.loadMore}
          onClick={() => setShown((s) => s + PAGE)}
        >
          Load {Math.min(PAGE, filtered.length - visibleCount)} more ▾
        </button>
      )}
    </div>
  );
}

export default AnswerArchive;
