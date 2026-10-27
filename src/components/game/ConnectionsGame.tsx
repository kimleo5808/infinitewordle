import { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './connections.module.css';
import { shuffledCards, LEVEL_LABELS, type Puzzle } from '../../lib/connections-puzzle';

export interface ConnectionsGameProps {
  /** The puzzle bank (past NYT puzzles used for unlimited play). */
  puzzles: Puzzle[];
  /** Puzzle id to start on (keeps SSR deterministic). Defaults to the last. */
  startId?: number;
}

interface Card {
  word: string;
  level: number;
}
interface Solved {
  level: number;
  title: string;
  words: string[];
}

const MAX_MISTAKES = 4;

export function ConnectionsGame({ puzzles, startId }: ConnectionsGameProps) {
  const byId = useMemo(() => new Map(puzzles.map((p) => [p.id, p])), [puzzles]);
  const initialId = startId != null && byId.has(startId) ? startId : puzzles[puzzles.length - 1]!.id;

  const [puzzleId, setPuzzleId] = useState(initialId);
  const puzzle = byId.get(puzzleId)!;

  const [deck, setDeck] = useState<Card[]>(() => shuffledCards(puzzle));
  const [selected, setSelected] = useState<string[]>([]);
  const [solved, setSolved] = useState<Solved[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [message, setMessage] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  // Reset all game state for a given puzzle.
  const load = useCallback((p: Puzzle) => {
    setPuzzleId(p.id);
    setDeck(shuffledCards(p));
    setSelected([]);
    setSolved([]);
    setMistakes(0);
    setStatus('playing');
    setMessage(null);
  }, []);

  function newPuzzle() {
    if (puzzles.length < 2) return load(puzzle);
    let p = puzzle;
    while (p.id === puzzleId) p = puzzles[Math.floor(Math.random() * puzzles.length)]!;
    load(p);
  }

  function toggle(word: string) {
    if (status !== 'playing') return;
    setSelected((sel) =>
      sel.includes(word)
        ? sel.filter((w) => w !== word)
        : sel.length >= 4
          ? sel
          : [...sel, word]
    );
  }

  function shuffle() {
    setDeck((d) => {
      const a = [...d];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j]!, a[i]!];
      }
      return a;
    });
  }

  const flash = (m: string) => {
    setMessage(m);
    window.setTimeout(() => setMessage((cur) => (cur === m ? null : cur)), 1600);
  };

  function submit() {
    if (status !== 'playing' || selected.length !== 4) return;
    const cards = selected.map((w) => deck.find((c) => c.word === w)!);
    const levels = cards.map((c) => c.level);
    const allSame = levels.every((l) => l === levels[0]);

    if (allSame) {
      const level = levels[0]!;
      const group = puzzle.groups[level]!;
      const nextSolved = [...solved, { level, title: group.t, words: group.w }];
      setSolved(nextSolved);
      setDeck((d) => d.filter((c) => !selected.includes(c.word)));
      setSelected([]);
      if (nextSolved.length === 4) {
        setStatus('won');
        flash(mistakes === 0 ? 'Perfect!' : 'Solved!');
      }
      return;
    }

    // Wrong guess
    const counts = new Map<number, number>();
    for (const l of levels) counts.set(l, (counts.get(l) ?? 0) + 1);
    const oneAway = [...counts.values()].some((c) => c === 3);
    const m = mistakes + 1;
    setMistakes(m);
    setShake(true);
    window.setTimeout(() => setShake(false), 500);
    if (m >= MAX_MISTAKES) {
      // Reveal remaining groups in difficulty order.
      const remaining = puzzle.groups
        .map((g, level) => ({ level, title: g.t, words: g.w }))
        .filter((g) => !solved.some((s) => s.level === g.level));
      setSolved([...solved, ...remaining]);
      setDeck([]);
      setSelected([]);
      setStatus('lost');
      flash('Next time!');
    } else if (oneAway) {
      flash('One away…');
    } else {
      flash('Not a group');
    }
  }

  // Clear a stale message when the puzzle changes.
  useEffect(() => setMessage(null), [puzzleId]);

  const remainingRows = Math.max(0, 4 - solved.length);

  return (
    <div className={styles.game}>
      <div className={styles.header}>
        <span className={styles.puzzleMeta}>
          Puzzle #{puzzle.n} · {puzzle.d}
        </span>
        {message && <span className={styles.toast}>{message}</span>}
      </div>

      <p className={styles.prompt}>Create four groups of four.</p>

      <div className={styles.board}>
        {/* Solved group bars */}
        {solved.map((g) => (
          <div key={g.level} className={`${styles.solvedBar} ${styles[`lvl${g.level}`]}`}>
            <span className={styles.solvedTitle}>{g.title}</span>
            <span className={styles.solvedWords}>{g.words.join(', ')}</span>
          </div>
        ))}

        {/* Remaining cards grid */}
        {remainingRows > 0 && (
          <div className={`${styles.grid} ${shake ? styles.shake : ''}`}>
            {deck.map((c) => {
              const isSel = selected.includes(c.word);
              return (
                <button
                  key={c.word}
                  type="button"
                  className={`${styles.card} ${isSel ? styles.cardSel : ''}`}
                  onClick={() => toggle(c.word)}
                  disabled={status !== 'playing'}
                  data-len={c.word.length > 9 ? 'long' : undefined}
                >
                  {c.word}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mistakes */}
      <div className={styles.mistakes}>
        <span className={styles.mistakesLabel}>Mistakes remaining:</span>
        <span className={styles.dots}>
          {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
            <span
              key={i}
              className={`${styles.dot} ${i < MAX_MISTAKES - mistakes ? styles.dotOn : ''}`}
            />
          ))}
        </span>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {status === 'playing' ? (
          <>
            <button type="button" className={styles.btn} onClick={shuffle}>
              Shuffle
            </button>
            <button
              type="button"
              className={styles.btn}
              onClick={() => setSelected([])}
              disabled={selected.length === 0}
            >
              Deselect all
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={submit}
              disabled={selected.length !== 4}
            >
              Submit
            </button>
          </>
        ) : (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={newPuzzle}
          >
            Play another puzzle →
          </button>
        )}
      </div>

      {status !== 'playing' && (
        <p className={styles.endNote}>
          {status === 'won'
            ? `Solved puzzle #${puzzle.n} with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`
            : `The groups are revealed above. Difficulty runs ${LEVEL_LABELS.join(' → ').toLowerCase()}.`}
        </p>
      )}
    </div>
  );
}

export default ConnectionsGame;
