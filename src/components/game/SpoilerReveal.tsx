import { useEffect, useState, type CSSProperties } from 'react';
import { Tile } from './Tile';
import styles from './spoiler.module.css';

export interface SpoilerRevealProps {
  /** Today's answer, uppercase. */
  word: string;
  /** Puzzle number — used as the per-day sessionStorage key so a new day re-hides. */
  puzzleNum: number;
  /** Print date, for the caption. */
  date: string;
}

const REVEAL_STAGGER = 250; // ms between each tile flip (matches the game board)

export function SpoilerReveal({ word, puzzleNum, date }: SpoilerRevealProps) {
  const letters = word.toUpperCase().split('');
  const [revealed, setRevealed] = useState(false);
  const storageKey = `infwordle.revealed.${puzzleNum}`;

  // Restore a prior reveal within the same session so scrolling back doesn't re-hide.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey) === '1') setRevealed(true);
    } catch {
      /* private mode / disabled storage — ignore */
    }
  }, [storageKey]);

  function reveal() {
    setRevealed(true);
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={styles.card}>
      <div
        className={styles.tiles}
        style={{ '--cols': letters.length } as CSSProperties}
        aria-label={revealed ? `Today's answer: ${word}` : "Today's answer, hidden"}
      >
        {letters.map((ch, i) => (
          <Tile
            key={i}
            letter={revealed ? ch : ''}
            state={revealed ? 'correct' : 'empty'}
            revealing={revealed}
            revealDelay={revealed ? i * REVEAL_STAGGER : 0}
          />
        ))}
        {!revealed && (
          <div className={styles.veil} aria-hidden="true" />
        )}
      </div>

      {revealed ? (
        <div className={styles.revealedFoot}>
          <p className={styles.answerLine}>
            The Wordle answer today is <strong>{word}</strong>.
          </p>
          <button
            type="button"
            className={styles.hideBtn}
            onClick={() => {
              setRevealed(false);
              try {
                sessionStorage.removeItem(storageKey);
              } catch {
                /* ignore */
              }
            }}
          >
            Hide answer
          </button>
        </div>
      ) : (
        <div className={styles.hiddenFoot}>
          <button type="button" className={styles.revealBtn} onClick={reveal}>
            <span aria-hidden="true">👁</span> Reveal today&rsquo;s answer
          </button>
          <p className={styles.caption}>
            Puzzle #{puzzleNum.toLocaleString()} · {date}
          </p>
        </div>
      )}
    </div>
  );
}

export default SpoilerReveal;
