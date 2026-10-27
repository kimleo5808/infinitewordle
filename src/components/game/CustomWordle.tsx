import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import s from './custom.module.css';
import { GameBoard } from './GameBoard';
import { getAnswerPool, isValidGuess } from '../../lib/words';
import {
  DEFAULT_GUESSES,
  HINT_MAX,
  MAX_GUESSES,
  MAX_LETTERS,
  MIN_GUESSES,
  MIN_LETTERS,
  checkWord,
  decodePuzzle,
  encodePuzzle,
  normalizeWord,
  rateWord,
  type CustomPuzzle,
  type Difficulty,
} from '../../lib/custom';

export interface CustomWordleProps {
  /** The best no-repeat opener for each length, from starter-words-N.json. */
  openers: Record<number, string>;
  /** Blocked words, as hashWord() hashes. */
  blocked: string[];
}

type Mode = 'create' | 'play' | 'broken';

const LEVEL_LABEL = { easy: 'Easy', fair: 'Fair', tricky: 'Tricky', hard: 'Hard' } as const;
const GUESS_OPTIONS = Array.from({ length: MAX_GUESSES - MIN_GUESSES + 1 }, (_, i) => MIN_GUESSES + i);

export function CustomWordle({ openers, blocked }: CustomWordleProps) {
  const blockedSet = useMemo(() => new Set(blocked), [blocked]);
  // The server renders the creator; until the link is read, a puzzle link
  // keeps that hidden (see the inline script on the page) so it never flashes.
  const [pending, setPending] = useState(true);
  const [mode, setMode] = useState<Mode>('create');
  const [puzzle, setPuzzle] = useState<CustomPuzzle | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('p');
    if (code) {
      const p = decodePuzzle(code);
      if (p && checkWord(p.word, blockedSet) === null) {
        setPuzzle(p);
        setMode('play');
      } else {
        setMode('broken');
      }
    }
    setPending(false);
  }, [blockedSet]);

  if (mode === 'play' && puzzle) {
    return (
      <div className={s.root}>
        <p className={s.playMeta}>
          Made for you · {puzzle.word.length} letters · {puzzle.guesses} guesses
        </p>
        {puzzle.hint && (
          <p className={s.hint}>
            <span aria-hidden="true">💡 </span>
            {puzzle.hint}
          </p>
        )}
        <GameBoard
          wordLength={puzzle.word.length}
          fixedAnswer={puzzle.word}
          maxGuesses={puzzle.guesses}
          extraValidWords={[puzzle.word]}
          persist={false}
          shareTitle="Custom Wordle"
          shareUrl={window.location.href}
          primaryAction={{
            label: 'Make your own',
            onClick: () => window.location.assign('/custom-wordle/'),
          }}
        />
      </div>
    );
  }

  return (
    <div className={s.root} {...(pending ? { 'data-custom-pending': '' } : {})}>
      {mode === 'broken' && (
        <p className={s.broken}>This puzzle link is broken. Make a new one below.</p>
      )}
      <Creator openers={openers} blockedSet={blockedSet} />
    </div>
  );
}

function Creator({ openers, blockedSet }: { openers: Record<number, string>; blockedSet: ReadonlySet<string> }) {
  const [word, setWord] = useState('');
  const [guesses, setGuesses] = useState(DEFAULT_GUESSES);
  const [hint, setHint] = useState('');
  const [rating, setRating] = useState<{ word: string; result: Difficulty } | null>(null);
  const [link, setLink] = useState<{ url: string; key: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [popAt, setPopAt] = useState(-1);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const problem = word.length === 0 ? null : checkWord(word, blockedSet);
  const ready = word.length >= MIN_LETTERS && problem === null;
  const key = `${word}|${guesses}|${hint}`;
  const stale = link !== null && link.key !== key;

  // Rate the word once typing pauses.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const t = setTimeout(() => {
      void Promise.all([getAnswerPool(word.length), isValidGuess(word, word.length)]).then(([pool, inDict]) => {
        if (cancelled) return;
        const result = rateWord(word, {
          pool,
          dictionary: new Set(inDict ? [word] : []),
          opener: openers[word.length]!,
          maxGuesses: guesses,
        });
        setRating({ word, result });
      });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [word, ready, guesses, openers]);

  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(copyTimer.current), []);

  const onType = (value: string) => {
    const next = normalizeWord(value);
    setPopAt(next.length > word.length ? next.length - 1 : -1);
    setWord(next);
  };

  const create = () => {
    if (!ready) return;
    const code = encodePuzzle({ word, guesses, hint: hint.trim() });
    setLink({ url: `${window.location.origin}/custom-wordle/?p=${code}`, key });
    setCopied(false);
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the link stays selectable in the box */
    }
  };

  const share = async () => {
    if (!link) return;
    try {
      await navigator.share({ title: 'Custom Wordle', text: 'I made you a Wordle. Can you solve it?', url: link.url });
    } catch {
      /* cancelled */
    }
  };

  // One open square after the letters typed so far, never fewer than five.
  const slots = Math.max(5, Math.min(MAX_LETTERS, word.length + (word.length < MAX_LETTERS ? 1 : 0)));
  const current = rating && rating.word === word ? rating.result : null;

  return (
    <div className={s.card}>
      <label htmlFor="cw-word" className={s.label}>
        Your word
      </label>
      <div className={s.tiles} style={{ '--cols': slots } as CSSProperties} aria-hidden="true">
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className={`${s.tile} ${word[i] ? s.filled : ''} ${i === popAt ? s.pop : ''}`}>
            {word[i] ?? ''}
          </span>
        ))}
      </div>
      <div className={s.inputRow}>
        <input
          id="cw-word"
          className={s.input}
          value={word}
          onChange={(e) => onType(e.target.value)}
          placeholder="Type a word"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={MAX_LETTERS}
        />
        <span className={s.count}>
          {word.length} / {MIN_LETTERS}–{MAX_LETTERS} letters
        </span>
      </div>

      <div className={s.meter} aria-live="polite">
        {problem === 'blocked' ? (
          <p className={s.meterError}>Please choose another word.</p>
        ) : !ready ? (
          <p className={s.meterIdle}>Type at least {MIN_LETTERS} letters to see how hard your word is.</p>
        ) : !current ? (
          <p className={s.meterIdle}>Checking…</p>
        ) : (
          <Reading d={current} word={word} guesses={guesses} />
        )}
      </div>

      <div className={s.options}>
        <fieldset className={s.guesses}>
          <legend>Guesses</legend>
          <span className={s.seg} role="radiogroup" aria-label="Number of guesses">
            {GUESS_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={n === guesses}
                className={`${s.segBtn} ${n === guesses ? s.segOn : ''}`}
                onClick={() => setGuesses(n)}
              >
                {n}
              </button>
            ))}
          </span>
          {ready && word.length <= 4 && guesses < MAX_GUESSES && (
            <span className={s.tip}>Short words are harder: try {MAX_GUESSES}.</span>
          )}
        </fieldset>
        <input
          className={s.hintInput}
          value={hint}
          onChange={(e) => setHint(e.target.value.slice(0, HINT_MAX))}
          placeholder={'Optional hint, e.g. “Our dog’s name”'}
          aria-label="Optional hint"
          maxLength={HINT_MAX}
        />
      </div>

      <button type="button" className={s.primary} disabled={!ready} onClick={create}>
        {stale ? 'Update link' : 'Create link'}
      </button>

      {link && (
        <div className={`${s.result} ${stale ? s.stale : ''}`}>
          <input
            className={`${s.hintInput} ${s.link}`}
            value={link.url}
            readOnly
            aria-label="Your puzzle link"
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className={s.actions}>
            <button type="button" className={s.secondary} onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
            {canShare && (
              <button type="button" className={s.secondary} onClick={share}>
                Share
              </button>
            )}
            <a className={s.secondary} href={link.url} target="_blank" rel="noopener">
              Open puzzle
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function Reading({ d, word, guesses }: { d: Difficulty; word: string; guesses: number }) {
  const lookalikes = d.family.members.length - 1;
  return (
    <>
      <div className={s.meterHead}>
        <span className={`${s.level} ${s[`level_${d.level ?? 'unknown'}`]}`}>
          {d.level ? LEVEL_LABEL[d.level] : 'Hard to judge'}
        </span>
        {d.overLimit && d.level && (
          <span className={s.warn}>May not be solvable in {guesses} guesses</span>
        )}
      </div>
      <ul className={s.readings}>
        {d.inDictionary ? (
          <li>
            Our solver needs <strong>{d.solverGuesses} guesses</strong>
          </li>
        ) : (
          <li>Players can’t know a name or made-up word is possible: add a hint.</li>
        )}
        <li>
          {lookalikes === 0 ? (
            'No lookalikes in our answer list'
          ) : (
            <>
              <span className={s.family}>{d.family.pattern}</span> fits{' '}
              <strong>{d.family.members.length} answers</strong>:{' '}
              {d.family.members.filter((w) => w !== word).slice(0, 6).join(' ')}
              {d.family.members.length > 7 ? ' …' : ''}
            </>
          )}
        </li>
        <li>
          {d.common
            ? 'A common word most players know'
            : d.inDictionary
              ? 'In the dictionary, but uncommon: some players may not know it'
              : 'Not in our word list: fine for names and inside jokes'}
        </li>
      </ul>
    </>
  );
}

export default CustomWordle;
