import { useCallback, useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import gs from './game.module.css';
import s from './timed.module.css';
import { Board } from './Board';
import { Keyboard } from './Keyboard';
import { Toast } from './Toast';
import { initialState, reducer } from './reducer';
import { EMPTY_STATS } from './types';
import { getRandomAnswer, isValidGuess, prefetchValidGuesses } from '../../lib/words';
import { onIdle } from '../../lib/idle';
import { loadTimedWordleRecord, saveTimedWordleRecord, type TimedWordleRecord } from '../../lib/storage';
import { shareOrCopy } from '../../lib/share';
import {
  DEFAULT_DURATION,
  DURATIONS,
  FLIP_MS,
  FLIP_STAGGER_MS,
  WARNING_MS,
  buildTimedShare,
  formatClock,
  summarize,
  type Duration,
  type WordResult,
} from '../../lib/timed';

const LENGTH = 5;
const REVEAL_MS = (LENGTH - 1) * FLIP_STAGGER_MS + FLIP_MS + 60;
const NEXT_AFTER_WIN_MS = 450;
const NEXT_AFTER_MISS_MS = 1000;
const TICK_MS = 200;

type Phase = 'ready' | 'running' | 'over';

export function TimedWordle() {
  const [state, dispatch] = useReducer(reducer, LENGTH, initialState);
  const [phase, setPhase] = useState<Phase>('ready');
  const [duration, setDuration] = useState<Duration>(DEFAULT_DURATION);
  const [remaining, setRemaining] = useState<number>(DEFAULT_DURATION * 1000);
  const [results, setResults] = useState<WordResult[]>([]);
  const [record, setRecord] = useState<TimedWordleRecord>({ best: {}, runs: {}, solved: {} });
  const [newBest, setNewBest] = useState(false);
  const [shakeRow, setShakeRow] = useState<number | null>(null);
  const [justTypedIndex, setJustTypedIndex] = useState(-1);

  const deadline = useRef(0);
  const finished = useRef(false);
  const lastRecorded = useRef(0);
  const nextAnswer = useRef<string | null>(null);
  const seen = useRef<string[]>([]);
  const resultsRef = useRef<WordResult[]>([]);

  // Draw answers one ahead, so a new word never waits on the network.
  const refill = useCallback(() => {
    void getRandomAnswer(LENGTH, seen.current).then((a) => {
      nextAnswer.current = a;
    });
  }, []);
  const takeAnswer = useCallback(async () => {
    const a = nextAnswer.current ?? (await getRandomAnswer(LENGTH, seen.current));
    nextAnswer.current = null;
    seen.current = [...seen.current, a];
    refill();
    return a;
  }, [refill]);

  useEffect(() => {
    setRecord(loadTimedWordleRecord());
    refill();
    return onIdle(() => prefetchValidGuesses(LENGTH));
  }, [refill]);

  const start = useCallback(
    async (firstLetter?: string) => {
      if (phase === 'running') return;
      seen.current = [];
      const answer = await takeAnswer();
      resultsRef.current = [];
      setResults([]);
      finished.current = false;
      setNewBest(false);
      deadline.current = performance.now() + duration * 1000;
      setRemaining(duration * 1000);
      dispatch({ type: 'INIT', answer, stats: EMPTY_STATS, history: [], wordLength: LENGTH });
      if (firstLetter) dispatch({ type: 'TYPE_LETTER', letter: firstLetter });
      setPhase('running');
    },
    [phase, duration, takeAnswer]
  );

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const { solved } = summarize(resultsRef.current);
    const key = String(duration);
    const prev = loadTimedWordleRecord();
    const next: TimedWordleRecord = {
      best: { ...prev.best, [key]: Math.max(prev.best[key] ?? 0, solved) },
      runs: { ...prev.runs, [key]: (prev.runs[key] ?? 0) + 1 },
      solved: { ...prev.solved, [key]: (prev.solved[key] ?? 0) + solved },
    };
    saveTimedWordleRecord(next);
    setRecord(next);
    setNewBest(solved > 0 && solved > (prev.best[key] ?? 0));
    setPhase('over');
  }, [duration]);

  // === The clock ===
  useEffect(() => {
    if (phase !== 'running') return;
    const id = setInterval(() => setRemaining(deadline.current - performance.now()), TICK_MS);
    return () => clearInterval(id);
  }, [phase]);

  // === Flip timer ===
  useEffect(() => {
    if (state.status !== 'revealing') return;
    const t = setTimeout(() => dispatch({ type: 'REVEAL_DONE' }), REVEAL_MS);
    return () => clearTimeout(t);
  }, [state.status, state.guesses.length]);

  // === A word ends: record it, then bring on the next one ===
  // Defined before the time-up check so a word finished on the buzzer counts.
  useEffect(() => {
    if (phase !== 'running') return;
    if (state.status !== 'won' && state.status !== 'lost') return;
    if (lastRecorded.current === state.startedAt) return;
    lastRecorded.current = state.startedAt;
    const won = state.status === 'won';
    resultsRef.current = [...resultsRef.current, { answer: state.answer, guesses: state.guesses.length, solved: won }];
    setResults(resultsRef.current);
    if (!won) dispatch({ type: 'SHOW_TOAST', message: `It was ${state.answer}` });
    const t = setTimeout(
      () => {
        if (performance.now() >= deadline.current) return;
        void takeAnswer().then((answer) => dispatch({ type: 'NEW_GAME', answer }));
      },
      won ? NEXT_AFTER_WIN_MS : NEXT_AFTER_MISS_MS
    );
    return () => clearTimeout(t);
  }, [phase, state.status, state.startedAt, state.answer, state.guesses.length, takeAnswer]);

  // === Time is up: wait for a flipping row, drop an unfinished word ===
  useEffect(() => {
    if (phase === 'running' && remaining <= 0 && state.status !== 'revealing') finish();
  }, [phase, remaining, state.status, finish]);

  // === Small animations ===
  useEffect(() => {
    if (justTypedIndex < 0) return;
    const t = setTimeout(() => setJustTypedIndex(-1), 120);
    return () => clearTimeout(t);
  }, [justTypedIndex]);
  useEffect(() => {
    if (shakeRow === null) return;
    const t = setTimeout(() => setShakeRow(null), 650);
    return () => clearTimeout(t);
  }, [shakeRow]);

  // === Input ===
  const submit = useCallback(async () => {
    if (state.status !== 'playing') return;
    const guess = state.currentGuess;
    const row = state.guesses.length;
    const reject = (message: string) => {
      setShakeRow(row);
      dispatch({ type: 'SHOW_TOAST', message });
    };
    if (guess.length !== LENGTH) return reject('Not enough letters');
    if (state.guesses.includes(guess)) return reject('Already guessed');
    if (!(await isValidGuess(guess, LENGTH))) return reject('Not in word list');
    dispatch({ type: 'SUBMIT' });
  }, [state.status, state.currentGuess, state.guesses]);

  const handleKey = useCallback(
    (key: string) => {
      if (phase === 'ready') {
        if (/^[A-Z]$/.test(key)) void start(key);
        else if (key === 'ENTER') void start();
        return;
      }
      if (phase !== 'running' || state.status !== 'playing') return;
      if (key === 'ENTER') void submit();
      else if (key === 'BACKSPACE') dispatch({ type: 'BACKSPACE' });
      else if (/^[A-Z]$/.test(key) && state.currentGuess.length < LENGTH) {
        setJustTypedIndex(state.currentGuess.length);
        dispatch({ type: 'TYPE_LETTER', letter: key });
      }
    },
    [phase, state.status, state.currentGuess.length, start, submit]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (phase === 'over') return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'BUTTON' || t.tagName === 'INPUT')) {
        if (e.key === 'Enter' || e.key === ' ') return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey, phase]);

  const share = useCallback(async () => {
    const text = buildTimedShare(duration, resultsRef.current, `${window.location.origin}/timed-wordle/`);
    const r = await shareOrCopy(text);
    if (r === 'copied') dispatch({ type: 'SHOW_TOAST', message: 'Copied to clipboard' });
    else if (r === 'failed') dispatch({ type: 'SHOW_TOAST', message: 'Share unavailable' });
  }, [duration]);

  const running = phase === 'running';
  const best = record.best[String(duration)] ?? 0;
  const solvedCount = results.filter((r) => r.solved).length;
  const warn = running && remaining <= WARNING_MS;
  const toast = state.toast && (
    <Toast id={state.toast.id} message={state.toast.message} onHide={(id) => dispatch({ type: 'HIDE_TOAST', id })} />
  );

  if (phase === 'over') {
    const sum = summarize(results);
    return (
      <div className={s.root}>
        <div className={s.result} aria-live="polite">
          <p className={s.resultKicker}>Time’s up</p>
          <p className={s.resultScore}>
            {sum.solved} {sum.solved === 1 ? 'word' : 'words'}
            {newBest && <span className={s.newBest}>New best</span>}
          </p>
          <p className={s.resultSub}>
            in {formatClock(duration * 1000)}
            {sum.avgGuesses !== null && ` · ${sum.avgGuesses.toFixed(1)} guesses each`}
            {` · best ${best}`}
          </p>
          {results.length > 0 && (
            <div className={s.resultTally} aria-hidden="true">
              {results.map((r, i) => (
                <span key={i} className={r.solved ? s.tallySolved : s.tallyMissed} />
              ))}
            </div>
          )}
          {results.length > 0 && (
            <ol className={s.words}>
              {results.map((r, i) => (
                <li key={i} className={r.solved ? s.wordSolved : s.wordMissed}>
                  <span className={s.wordText}>{r.answer}</span>
                  <span className={s.wordMeta}>{r.solved ? `${r.guesses}/6` : 'missed'}</span>
                </li>
              ))}
            </ol>
          )}
          <div className={s.actions}>
            <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={() => setPhase('ready')}>
              Play again
            </button>
            <button type="button" className={`${s.btn} ${s.btnSecondary}`} onClick={share} disabled={results.length === 0}>
              Share
            </button>
          </div>
        </div>
        {toast}
      </div>
    );
  }

  return (
    <div className={s.root} style={{ '--flip-ms': `${FLIP_MS}ms` } as CSSProperties}>
      <div className={`${gs.gameRoot} ${gs.singleRoot}`} style={{ '--cols': LENGTH } as CSSProperties}>
        <div className={s.strip}>
          <div className={s.stripTop}>
            <span className={`${s.clock} ${warn ? s.clockWarn : ''}`} role="timer" aria-label="Time left">
              {formatClock(running ? remaining : duration * 1000)}
            </span>
            {running ? (
              <span className={s.solved}>
                <strong>{solvedCount}</strong> solved
              </span>
            ) : (
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={() => void start()}>
                Start
              </button>
            )}
          </div>
          {running ? (
            <>
              <div className={s.bar} aria-hidden="true">
                <span
                  className={`${s.barFill} ${warn ? s.barWarn : ''}`}
                  style={{ width: `${Math.max(0, (remaining / (duration * 1000)) * 100)}%` }}
                />
              </div>
              <div className={s.tally} aria-label={`${solvedCount} solved, ${results.length - solvedCount} missed`}>
                {results.map((r, i) => (
                  <span key={i} className={`${s.tallyCell} ${r.solved ? s.tallySolved : s.tallyMissed}`} />
                ))}
              </div>
            </>
          ) : (
            <div className={s.readyRow}>
              <span className={s.seg} role="radiogroup" aria-label="Run length">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={d === duration}
                    className={`${s.segBtn} ${d === duration ? s.segOn : ''}`}
                    onClick={() => {
                      setDuration(d);
                      setRemaining(d * 1000);
                    }}
                  >
                    {d / 60} min
                  </button>
                ))}
              </span>
              <span className={s.best}>{best > 0 ? `Best: ${best} ${best === 1 ? 'word' : 'words'}` : 'Or just start typing'}</span>
            </div>
          )}
        </div>

        <Board
          wordLength={LENGTH}
          answer={running ? state.answer : ''}
          guesses={running ? state.guesses : []}
          currentGuess={running ? state.currentGuess : ''}
          status={running ? state.status : 'idle'}
          shakeRow={shakeRow}
          justTypedIndex={justTypedIndex}
          flipStaggerMs={FLIP_STAGGER_MS}
        />
        <Keyboard
          keyStates={running ? state.keyStates : {}}
          onKey={handleKey}
          disabled={running && state.status !== 'playing'}
        />
        {toast}
      </div>
    </div>
  );
}

export default TimedWordle;
