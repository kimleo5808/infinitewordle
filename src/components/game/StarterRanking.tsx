import { useMemo, useState, type CSSProperties } from 'react';
import styles from './starter.module.css';

export interface Opener {
  word: string;
  eliminationPct: number;
  avgRemaining: number;
  topLettersCovered: string[];
  topLettersCount: number;
  hasDuplicateLetter: boolean;
}
export interface RankingPayload {
  length: number;
  poolSize: number;
  all: Opener[];
  noDup: Opener[];
}

export interface StarterRankingProps {
  payloads: RankingPayload[];
  /** Which length to show first (5 = classic). */
  defaultLength?: number;
}

export function StarterRanking({ payloads, defaultLength = 5 }: StarterRankingProps) {
  const byLen = useMemo(
    () => new Map(payloads.map((p) => [p.length, p])),
    [payloads]
  );
  const lengths = payloads.map((p) => p.length);

  const [length, setLength] = useState(
    byLen.has(defaultLength) ? defaultLength : (lengths[0] ?? 5)
  );
  const [noDup, setNoDup] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const data = byLen.get(length)!;
  const rows = noDup ? data.noDup : data.all;

  // Relative bar scale so the 96–99% cluster shows visible spread (label stays honest).
  const { min, max } = useMemo(() => {
    const pcts = rows.map((r) => r.eliminationPct);
    return { min: Math.min(...pcts), max: Math.max(...pcts) };
  }, [rows]);
  const barWidth = (p: number) =>
    max === min ? 100 : Math.round(25 + 75 * ((p - min) / (max - min)));

  const selectedOpener = selected ? rows.find((r) => r.word === selected) ?? null : null;

  return (
    <div className={styles.ranking}>
      {/* ---- Controls ---- */}
      <div className={styles.controls}>
        <span className={styles.controlGroup}>
          <span className={styles.label}>Word length</span>
          <span className={styles.chipRow} role="group" aria-label="Word length">
            {lengths.map((n) => (
              <button
                key={n}
                type="button"
                className={`${styles.chip} ${length === n ? styles.chipActive : ''}`}
                aria-pressed={length === n}
                onClick={() => {
                  setLength(n);
                  setSelected(null);
                }}
              >
                {n}
              </button>
            ))}
          </span>
        </span>

        <label className={`${styles.toggle} ${noDup ? styles.toggleOn : ''}`}>
          <input
            type="checkbox"
            checked={noDup}
            onChange={(e) => {
              setNoDup(e.target.checked);
              setSelected(null);
            }}
            hidden
          />
          <span className={styles.toggleTrack} aria-hidden="true" />
          No repeated letters
        </label>
      </div>

      {/* ---- Ranked list ---- */}
      <ol className={styles.list}>
        {rows.map((r, i) => (
          <li key={r.word} className={styles.row}>
            <span className={styles.rank}>{String(i + 1).padStart(2, '0')}</span>
            <button
              type="button"
              className={`${styles.word} ${selected === r.word ? styles.wordSel : ''}`}
              onClick={() => setSelected(selected === r.word ? null : r.word)}
              title="Preview & play this opener"
            >
              {r.word}
            </button>
            <span className={styles.barTrack}>
              <span
                className={styles.barFill}
                style={{ width: `${barWidth(r.eliminationPct)}%` }}
              />
            </span>
            <span className={styles.pct}>{r.eliminationPct.toFixed(1)}%</span>
          </li>
        ))}
      </ol>

      <p className={styles.method}>
        <strong>Eliminates</strong> = average share of the {data.poolSize.toLocaleString()}-word
        answer pool ruled out by that opener. Source: Infinite Wordle dataset.
      </p>

      {/* ---- Play panel ---- */}
      {selectedOpener && (
        <div className={styles.playPanel}>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => setSelected(null)}
          >
            Close ✕
          </button>
          <div className={styles.previewRow} aria-label={selectedOpener.word}>
            {selectedOpener.word.split('').map((ch, i) => (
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
            <strong>{selectedOpener.word}</strong> — eliminates{' '}
            {selectedOpener.eliminationPct.toFixed(1)}% · covers{' '}
            {selectedOpener.topLettersCovered.join(', ')}
            {selectedOpener.hasDuplicateLetter ? ' · has a repeated letter' : ''}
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

export default StarterRanking;
