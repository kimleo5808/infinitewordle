import { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './game.module.css';
import { evaluateGuess } from '../../lib/evaluate';
import starter from '../../data/starter-words.json';

type Mark = 'absent' | 'present' | 'correct';
const NEXT: Record<Mark, Mark> = {
  absent: 'present',
  present: 'correct',
  correct: 'absent',
};
const MARK_CLASS = {
  absent: styles.solverAbsent,
  present: styles.solverPresent,
  correct: styles.solverCorrect,
} as Record<Mark, string>;

const WORD_LENGTH = 5;
const RANK_LIMIT = 400; // only run O(n^2) ranking once the set is this small
const LIST_INITIAL = 80;

interface CommittedRow {
  word: string;
  marks: Mark[];
}

interface Suggestion {
  word: string;
  note: string;
}

function patternString(marks: Mark[]): string {
  return marks
    .map((m) => (m === 'correct' ? '2' : m === 'present' ? '1' : '0'))
    .join('');
}

function evalString(guess: string, answer: string): string {
  return evaluateGuess(guess, answer)
    .map((s) => (s === 'correct' ? '2' : s === 'present' ? '1' : '0'))
    .join('');
}

function filterCandidates(answers: string[], rows: CommittedRow[]): string[] {
  if (rows.length === 0) return answers;
  return answers.filter((a) =>
    rows.every((r) => evalString(r.word, a) === patternString(r.marks))
  );
}

/** Expected number of remaining candidates after guessing `guess`. Lower = better. */
function expectedRemaining(guess: string, candidates: string[]): number {
  const buckets: Record<string, number> = Object.create(null);
  for (const c of candidates) {
    const p = evalString(guess, c);
    buckets[p] = (buckets[p] ?? 0) + 1;
  }
  let sumSq = 0;
  for (const k in buckets) sumSq += buckets[k]! * buckets[k]!;
  return sumSq / candidates.length;
}

function rankSuggestions(candidates: string[], total: number): Suggestion[] {
  if (candidates.length <= 1) {
    return candidates.map((w) => ({ word: w, note: 'the answer' }));
  }
  if (candidates.length <= RANK_LIMIT) {
    const scored = candidates.map((w) => ({
      word: w,
      remaining: expectedRemaining(w, candidates),
    }));
    scored.sort((a, b) => a.remaining - b.remaining);
    return scored.slice(0, 6).map((s) => ({
      word: s.word,
      note: `~${Math.max(1, Math.round(s.remaining))} left`,
    }));
  }
  // Too many to rank by entropy live — fall back to letter-coverage heuristic.
  const freq: Record<string, number> = Object.create(null);
  for (const w of candidates) {
    for (const ch of new Set(w)) freq[ch] = (freq[ch] ?? 0) + 1;
  }
  const scored = candidates.map((w) => {
    let s = 0;
    for (const ch of new Set(w)) s += freq[ch] ?? 0;
    return { word: w, s };
  });
  scored.sort((a, b) => b.s - a.s);
  void total;
  return scored.slice(0, 6).map((s) => ({ word: s.word, note: 'high coverage' }));
}

export function WordleSolver() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [rows, setRows] = useState<CommittedRow[]>([]);
  const [letters, setLetters] = useState<string[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let on = true;
    void import('../../data/answers.json').then((m) => {
      if (on) setAnswers((m.default as string[]).map((w) => w.toUpperCase()));
    });
    return () => {
      on = false;
    };
  }, []);

  const commitRow = useCallback(() => {
    if (letters.length !== WORD_LENGTH) return;
    setRows((r) => [...r, { word: letters.join(''), marks: [...marks] }]);
    setLetters([]);
    setMarks([]);
    setShowAll(false);
  }, [letters, marks]);

  const handleKey = useCallback(
    (key: string) => {
      if (key === 'ENTER') commitRow();
      else if (key === 'BACKSPACE') {
        setLetters((l) => l.slice(0, -1));
        setMarks((m) => m.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && letters.length < WORD_LENGTH) {
        setLetters((l) => [...l, key]);
        setMarks((m) => [...m, 'absent']);
      }
    },
    [commitRow, letters.length]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === 'Enter') handleKey('ENTER');
      else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const cycleMark = useCallback((i: number) => {
    setMarks((m) => m.map((mk, idx) => (idx === i ? NEXT[mk] : mk)));
  }, []);

  const removeRow = useCallback((i: number) => {
    setRows((r) => r.filter((_, idx) => idx !== i));
  }, []);

  const { candidates, suggestions } = useMemo(() => {
    if (answers.length === 0) return { candidates: [], suggestions: [] as Suggestion[] };
    const c = filterCandidates(answers, rows);
    let s: Suggestion[];
    if (rows.length === 0) {
      s = starter.top10NoDuplicateLetters.slice(0, 6).map((w) => ({
        word: w.word,
        note: `${w.eliminationPct.toFixed(1)}% cut`,
      }));
    } else {
      s = rankSuggestions(c, answers.length);
    }
    return { candidates: c, suggestions: s };
  }, [answers, rows]);

  const total = answers.length || 1;
  const remaining = candidates.length;
  const compression = rows.length === 0 ? 0 : Math.round((1 - remaining / total) * 100);
  const noMatch = answers.length > 0 && rows.length > 0 && remaining === 0;

  return (
    <div className={`${styles.gameRoot} ${styles.solverRoot}`}>
      {/* Committed guesses */}
      {rows.length > 0 && (
        <div className={styles.solverHistory}>
          {rows.map((r, ri) => (
            <div key={ri} className={styles.solverHistRow}>
              <div className={styles.solverRow}>
                {r.word.split('').map((ch, ci) => (
                  <span key={ci} className={`${styles.solverTile} ${MARK_CLASS[r.marks[ci]!]}`}>
                    {ch}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className={styles.solverRemove}
                onClick={() => removeRow(ri)}
                aria-label={`Remove guess ${r.word}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Active editable row */}
      <div className={styles.solverRow}>
        {Array.from({ length: WORD_LENGTH }, (_, i) => {
          const ch = letters[i];
          const mk = marks[i];
          return (
            <button
              key={i}
              type="button"
              className={`${styles.solverTile} ${ch ? MARK_CLASS[mk!] : styles.solverEmpty}`}
              onClick={() => ch && cycleMark(i)}
              disabled={!ch}
              aria-label={ch ? `${ch}, ${mk}, click to change color` : 'empty'}
            >
              {ch ?? ''}
            </button>
          );
        })}
      </div>

      <p className={styles.solverHint}>
        Type your guess, click each tile to set its color
        (gray → yellow → green), then press <strong>Enter</strong> or Add.
      </p>

      <div className={styles.buttonRow}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={commitRow}
          disabled={letters.length !== WORD_LENGTH}
        >
          Add Guess
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={() => {
            setRows([]);
            setLetters([]);
            setMarks([]);
            setShowAll(false);
          }}
          disabled={rows.length === 0 && letters.length === 0}
        >
          Reset
        </button>
      </div>

      <hr className={styles.divider} aria-hidden="true" />

      {/* Results */}
      <div className={styles.solverResults}>
        {answers.length === 0 ? (
          <p className={styles.solverCount}>Loading word list…</p>
        ) : noMatch ? (
          <p className={styles.solverCount}>
            No words match those clues. Double-check the tile colors above.
          </p>
        ) : (
          <>
            <p className={styles.solverCount}>
              <strong>{remaining.toLocaleString()}</strong>{' '}
              {remaining === 1 ? 'possible word' : 'possible words'}
              {rows.length > 0 && remaining > 0 && (
                <span className={styles.solverCompress}> · {compression}% narrowed</span>
              )}
            </p>

            {suggestions.length > 0 && (
              <div className={styles.solverSuggest}>
                <span className={styles.solverSuggestLabel}>
                  {rows.length === 0 ? 'Best opening words' : 'Best next guesses'}
                </span>
                <div className={styles.solverChips}>
                  {suggestions.map((s) => (
                    <span key={s.word} className={styles.solverChip}>
                      <strong>{s.word}</strong>
                      <span className={styles.solverChipNote}>{s.note}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {rows.length > 0 && remaining > 0 && (
              <div className={styles.solverList}>
                {(showAll ? candidates : candidates.slice(0, LIST_INITIAL)).map((w) => (
                  <span key={w} className={styles.solverListWord}>{w}</span>
                ))}
                {!showAll && candidates.length > LIST_INITIAL && (
                  <button
                    type="button"
                    className={styles.solverMore}
                    onClick={() => setShowAll(true)}
                  >
                    Show {candidates.length - LIST_INITIAL} more
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default WordleSolver;
