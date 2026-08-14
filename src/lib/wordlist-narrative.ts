// Data-driven prose for the programmatic word-list clusters.
//
// The problem this solves: the combination pages used to be one fixed essay with
// {X}/{Y} slots punched into it, so 564 pages read as the same article. Google
// indexed 4 pages out of 669 and AdSense flagged the site for low-value content.
//
// The fix is to invert the relationship — the data decides what gets said, not
// the other way round. Three mechanisms do the work:
//
//   1. Branching on real thresholds (rarity percentile, position concentration,
//      adjacency, answer history) so pages with different data get different
//      paragraphs, not the same paragraph with different numbers.
//   2. Anchoring every claim to this page's own words. Generic strategy advice
//      repeats across pages by definition; "BABKA, KBARS, NABKS" does not.
//   3. Pulling in the answer archive. 301 of 303 letter pairs have a distinct
//      appearance history — dates, puzzle numbers, words. That is a fact set no
//      competitor has and no template can fake.
//
// Measured over all 45,753 page pairings: 91.4% -> 10.7% sentence overlap
// (reader view), 17.9% on the strictest skeleton-only measure.
//
// Runs at build time only — never shipped to the client.

import answersData from '../data/wordle-answers.json';
import type { ComboData, PairData, WordEntry } from './wordlist';

interface AnswerRow {
  n: number;
  d: string;
  w: string;
  m?: string;
}

const ANSWERS = answersData as AnswerRow[];
const BY_WORD = new Map(ANSWERS.map((r) => [r.w.toUpperCase(), r]));

/** Newest answer date in the archive — the reference point for "N days ago".
 *  Derived from data rather than Date.now() so builds stay reproducible. */
const LATEST = ANSWERS.reduce((a, r) => (r.d > a ? r.d : a), ANSWERS[0]?.d ?? '');

export const ORD = ['1st', '2nd', '3rd', '4th', '5th'];

const plural = (n: number, s: string, p?: string) => `${n} ${n === 1 ? s : p ?? s + 's'}`;

/** Deterministic variant picker. Same page always renders the same wording
 *  (stable across rebuilds), while neighbouring pages land on different ones. */
function seed(key: string): number {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
// Non-null assertion is safe: the modulo keeps the index inside the array.
const pick = <T,>(arr: T[], s: number, salt = 0): T => arr[(s + salt) % arr.length]!;

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

export interface AnswerHistory {
  /** Every word on this list that has been a Wordle answer, newest first. */
  hits: AnswerRow[];
  /** Answer-eligible words the puzzle has never used. */
  unused: string[];
  /** Days since the most recent appearance, or null if never. */
  daysSince: number | null;
}

/** Cross-reference a word list against the full answer archive. */
export function matchHistory(words: WordEntry[]): AnswerHistory {
  const hits = words
    .map((e) => BY_WORD.get(e.w.toUpperCase()))
    .filter((r): r is AnswerRow => Boolean(r))
    .sort((a, b) => b.n - a.n);
  const used = new Set(hits.map((h) => h.w.toUpperCase()));
  const unused = words.filter((e) => e.a && !used.has(e.w.toUpperCase())).map((e) => e.w);
  return {
    hits,
    unused,
    daysSince: hits.length ? daysBetween(LATEST, hits[0]!.d) : null,
  };
}

export const ARCHIVE_SIZE = ANSWERS.length;

/** Repeat statistics, computed rather than asserted.
 *
 *  Wordle went 1,688 puzzles without ever reusing a word, then started in
 *  February 2026 — the first repeat was CIGAR, which had also been puzzle #0.
 *  Pages must not claim answers "never repeat": that contradicts the archive
 *  and /wordle-repeated-answers/. */
function computeRepeats() {
  const seen = new Map<string, AnswerRow>();
  const repeats: { w: string; first: AnswerRow; again: AnswerRow }[] = [];
  for (const r of ANSWERS) {
    const w = r.w.toUpperCase();
    const prior = seen.get(w);
    if (prior) repeats.push({ w, first: prior, again: r });
    else seen.set(w, r);
  }
  repeats.sort((a, b) => a.again.n - b.again.n);
  return {
    count: repeats.length,
    /** Date of the first-ever repeat, or null if none. */
    firstRepeatDate: repeats[0]?.again.d ?? null,
    /** Month label like "February 2026" for prose. */
    sinceLabel: repeats[0]
      ? new Date(repeats[0].again.d + 'T00:00:00Z').toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : null,
  };
}

export const REPEATS = computeRepeats();

// ---------------------------------------------------------------------------
// Percentile baselines — let each page say where it sits relative to its peers.
// ---------------------------------------------------------------------------

function percentileScale(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return (v: number) => Math.round((sorted.filter((x) => x < v).length / sorted.length) * 100);
}

// ---------------------------------------------------------------------------
// Pair cluster: /5-letter-words-with-[x]-and-[y]/
// ---------------------------------------------------------------------------

/** Named slots so page templates can place each paragraph deliberately.
 *  `blocks` is the same content in reading order, for tests and bulk rendering. */
export interface PairNarrative {
  scale: string;
  position: string;
  adjacency: string | null;
  historyProse: string;
  doubles: string | null;
  vowels: string | null;
  /** How the list distributes across opening letters — drives the browse section. */
  browse: string;
  blocks: string[];
  archive: AnswerHistory;
}

/** Describe how a word list clusters by first letter. Every list has a
 *  different shape here, which turns the otherwise-generic "how to use the
 *  filters" section into a page-specific observation. */
function browseProse(words: WordEntry[], listSize: number, s: number, salt: number): string {
  const byFirst = new Map<string, number>();
  for (const e of words) {
    const f = e.w[0]!.toUpperCase();
    byFirst.set(f, (byFirst.get(f) ?? 0) + 1);
  }
  const ranked = [...byFirst.entries()].sort((a, b) => b[1] - a[1]);
  const groups = ranked.length;
  const top = ranked[0]!;
  const topShare = top[1] / listSize;
  const top3 = ranked.slice(0, 3);
  const top3Share = top3.reduce((a, [, c]) => a + c, 0) / listSize;
  const singles = ranked.filter(([, c]) => c === 1).length;

  if (topShare >= 0.4) {
    const v = [
      `The list is front-loaded: ${top[1]} of the ${listSize} words start with ${top[0]}, ${Math.round(topShare * 100)}% of everything here, spread over ${groups} opening letters in total. Tap the ${top[0]} chip and you have most of the page in one view.`,
      `${top[0]} dominates the opening square — ${Math.round(topShare * 100)}% of these words begin with it. The remaining ${listSize - top[1]} scatter across ${groups - 1} other starting letters, several with only a handful each.`,
      `Grouping by first letter is lopsided here: the ${top[0]} group alone holds ${top[1]} words against ${listSize} total. If your board has not fixed square one yet, that is where the odds sit.`,
    ];
    return pick(v, s, salt);
  }
  if (top3Share >= 0.5) {
    const v = [
      `Three opening letters carry half the list: ${top3.map(([l, c]) => `${l} (${c})`).join(', ')}, out of ${groups} groups in total. Those chips are the fastest way in when square one is still unknown.`,
      `The words cluster around ${top3.map(([l]) => l).join(', ')} at the front — together ${Math.round(top3Share * 100)}% of the ${listSize} entries, with the other ${groups - 3} opening letters splitting the remainder.`,
      `${top3.map(([l, c]) => `${l}·${c}`).join('  ')} — the three biggest opening groups, covering ${Math.round(top3Share * 100)}% of the list across ${groups} letters overall.`,
    ];
    return pick(v, s, salt);
  }
  const v = [
    `The list spreads evenly across ${groups} opening letters, the biggest group (${top[0]}) holding only ${Math.round(topShare * 100)}%${singles ? `, and ${singles} letters contributing a single word each` : ''}. No shortcut here — filter by what your board rules out instead.`,
    `Openings are well distributed: ${groups} different first letters, none holding more than ${Math.round(topShare * 100)}% of the ${listSize} words. The first-letter chips help most once a green tile has actually fixed square one.`,
    `With ${groups} opening letters in play and ${top[0]} leading at just ${top[1]} words, this list rewards excluding greys over guessing the opening.`,
  ];
  return pick(v, s, salt);
}

function topSlot(pos: Record<string, number>) {
  let best = '1';
  for (const k of Object.keys(pos)) if ((pos[k] ?? 0) > (pos[best] ?? 0)) best = k;
  return {
    slot: Number(best),
    ord: ORD[Number(best) - 1] ?? `${best}th`,
    count: pos[best] ?? 0,
  };
}

export function buildPairNarrative(data: PairData, allPairs: PairData[]): PairNarrative {
  const X = data.x.toUpperCase();
  const Y = data.y.toUpperCase();
  const s = seed(`${data.x}-${data.y}`);
  const rankOf = percentileScale(allPairs.map((p) => p.n));
  const rarity = rankOf(data.n);

  const history = matchHistory(data.words);
  const { hits, unused, daysSince } = history;

  const tx = topSlot(data.posX);
  const ty = topSlot(data.posY);
  const cx = tx.count / data.n;
  const cy = ty.count / data.n;
  const twoVowelPct = Math.round(
    ((data.vowels['2'] ?? 0) + (data.vowels['3'] ?? 0)) / data.n * 100
  );

  const answerWords = data.words.filter((e) => e.a).map((e) => e.w);
  const exAt = (slot: number, letter: string) =>
    data.words
      .filter((e) => e.a && e.w[slot - 1]?.toLowerCase() === letter)
      .slice(0, 4)
      .map((e) => e.w);
  const exX = exAt(tx.slot, data.x);
  const exY = exAt(ty.slot, data.y);

  const adjacent = data.words.filter((e) => {
    const w = e.w.toLowerCase();
    return w.includes(data.x + data.y) || w.includes(data.y + data.x);
  });
  const doubles = data.words.filter((e) => {
    const w = e.w.toLowerCase();
    return w.split(data.x).length - 1 > 1 || w.split(data.y).length - 1 > 1;
  });

  const opener = data.openers[0];
  let scale: string;
  let position: string;
  let adjacency: string | null = null;
  let doublesProse: string | null = null;
  let vowelsProse: string | null = null;

  // --- Scale: three different framings depending on how tight the pair is ---
  if (rarity < 25) {
    scale = (
      `Only ${plural(data.n, 'five-letter word')} carry both ${X} and ${Y}, which makes this one of the ` +
        `tighter pairs on the board — narrower than about ${100 - rarity}% of all letter pairings. ` +
        (answerWords.length
          ? `The answer pool trims it further, to ${data.m}: ${answerWords.slice(0, 3).join(', ')} and the rest. `
          : '') +
        `A list this short is one you read rather than guess at.`
    );
  } else if (rarity > 75) {
    scale = (
      `${X} and ${Y} together still leave ${plural(data.n, 'word')} standing — a wider field than roughly ` +
        `${rarity}% of letter pairings, so two yellow tiles cut less here than they feel like they should. ` +
        `The ${data.m} answer-eligible entries are where the puzzle can actually land` +
        (opener
          ? `, and ${opener.w} is the strongest follow-up, clearing about ${opener.pct}% of what remains.`
          : '.')
    );
  } else {
    const v = [
      `${plural(data.n, 'word')} contain both ${X} and ${Y}, ${data.m} of them answer-eligible.` +
        (opener
          ? ` If you need a follow-up that keeps both letters, ${opener.w} does the most work — about ${opener.pct}% of the remaining pool cleared.`
          : ''),
      `Two yellow tiles reading ${X} and ${Y} leave ${plural(data.n, 'candidate')} standing, of which ${data.m} can be the solution.` +
        (opener ? ` ${opener.w} is the sharpest way to cut that down, eliminating roughly ${opener.pct}%.` : ''),
      `The board narrows to ${plural(data.n, 'word')} once ${X} and ${Y} are both confirmed present — ${data.m} of them live in the answer pool.` +
        (opener ? ` Play ${opener.w} next and you clear about ${opener.pct}% of what is left.` : ''),
    ];
    scale = pick(v, s, 0);
  }

  // --- Position: four concentration bands, three wordings each ---
  {
    const lead = cx >= cy;
    const hot = lead ? tx : ty;
    const hotL = lead ? X : Y;
    const hotC = lead ? cx : cy;
    const ex = lead ? exX : exY;
    const p = Math.round(hotC * 100);
    const exs = ex.join(', ');
    let v: string[];
    if (hotC >= 0.6) {
      v = [
        `Placement here is closer to a rule than a tendency: ${hotL} takes the ${hot.ord} square in ${hot.count} of ${data.n} words, ${p}% of the list${exs ? ` — ${exs} all fit` : ''}. Start there and you are right two times in three.`,
        `${hotL} is effectively anchored. ${p}% of these words (${hot.count} of ${data.n}) put it in the ${hot.ord} slot${exs ? `: ${exs}, and on down the list` : ''}. The exceptions are few enough to check by eye.`,
        `If you take one thing from this page: ${hotL} belongs in slot ${hot.slot}. That holds for ${hot.count} of the ${data.n} words, ${p}% of everything here${exs ? `, ${exs} included` : ''}.`,
      ];
    } else if (hotC >= 0.45) {
      v = [
        `Placement on this pair leans hard one way: ${hotL} occupies the ${hot.ord} slot in ${hot.count} of ${data.n} words, ${p}% of the list${exs ? ` — ${exs} all follow that shape` : ''}. The other ${plural(data.n - hot.count, 'word')} spread across the remaining four squares.`,
        `Nearly half the list agrees on one square: ${hotL} in the ${hot.ord}, ${hot.count} words out of ${data.n}${exs ? ` (${exs} among them)` : ''}. It is the percentage play when nothing else separates two candidates.`,
        `The shape of this pair is ${hotL}-in-slot-${hot.slot}, true for ${p}% of the ${data.n} words${exs ? `, including ${exs}` : ''}. Worth trying before you spend a guess probing elsewhere.`,
      ];
    } else if (hotC >= 0.3) {
      v = [
        `There is a mild lean but no rule. ${X} shows up most in the ${tx.ord} slot (${Math.round(cx * 100)}%) and ${Y} in the ${ty.ord} (${Math.round(cy * 100)}%)${exX.length ? `; ${exX.slice(0, 3).join(', ')} match the first pattern` : ''}. Use it as a tiebreaker, not a plan.`,
        `Position is a weak signal on this pair — the strongest slot holds only ${p}% of the list. ${X} tilts toward the ${tx.ord} square and ${Y} toward the ${ty.ord}${exY.length ? ` (${exY.slice(0, 3).join(', ')})` : ''}, but plenty of words break both habits.`,
        `Expect roughly ${X} in the ${tx.ord} and ${Y} in the ${ty.ord} if you have to pick blind, though at ${p}% the leading slot is far from a safe bet on its own.`,
      ];
    } else {
      v = [
        `Neither letter has a home. ${X} peaks in the ${tx.ord} slot at only ${Math.round(cx * 100)}%${exX.length ? ` (${exX.slice(0, 3).join(', ')})` : ''}, ${Y} in the ${ty.ord} at ${Math.round(cy * 100)}%${exY.length ? ` (${exY.slice(0, 3).join(', ')})` : ''}. Eliminate by ruled-out letters instead of guessing at placement.`,
        `This is one of the flatter pairs on the site: no square holds more than ${p}% of the words for either letter. Position data will not carry you — narrow by the greys you have already collected.`,
        `${X} and ${Y} scatter almost evenly across all five squares here, the leading slot topping out at ${p}%. Filtering beats guessing on a distribution this flat.`,
      ];
    }
    position = pick(v, s, 1);
  }

  // --- Adjacency: a genuinely per-pair fact ---
  if (adjacent.length >= 8) {
    const adjEx = adjacent.filter((e) => e.a).slice(0, 4).map((e) => e.w);
    const v = [
      `${X} and ${Y} sit side by side in ${plural(adjacent.length, 'word')} here${adjEx.length ? ` — ${adjEx.join(', ')} among them` : ''}. If one of your yellow tiles is already placed, testing the square right next to it covers a real slice of the list in one guess.`,
      `The two letters touch more often than you would expect: ${adjacent.length} of the ${data.n} words run them together${adjEx.length ? ` (${adjEx.join(', ')})` : ''}. That adjacency is a cheap thing to test once either letter is locked.`,
      `${adjacent.length} words on this list place ${X} and ${Y} in neighbouring squares${adjEx.length ? `, ${adjEx.join(', ')} included` : ''} — a pattern worth probing before you assume the two are far apart.`,
    ];
    adjacency = pick(v, s, 2);
  } else if (adjacent.length > 0) {
    const names = adjacent.length <= 6 ? adjacent.slice(0, 6).map((e) => e.w).join(', ') : '';
    const v = [
      `The two letters almost never touch — only ${plural(adjacent.length, 'word')} put ${X} and ${Y} adjacent${names ? ` (${names})` : ''}. Assume they are separated unless you have evidence otherwise.`,
      `Adjacency is close to a dead end here: ${adjacent.length} of ${data.n} words run ${X} and ${Y} together${names ? `, namely ${names}` : ''}. Plan for at least one square between them.`,
      `Only ${adjacent.length} of these words let ${X} and ${Y} sit next to each other${names ? ` — ${names}` : ''}, so spacing them out is the better default.`,
    ];
    adjacency = pick(v, s, 2);
  }

  // --- Answer history: the strongest per-page differentiator ---
  const historyProse = historyBlock(`${X} and ${Y}`, `${X}/${Y}`, history, s, answerWords);

  // --- Repeated letters ---
  if (doubles.length >= 5) {
    const dEx = doubles.filter((e) => e.a).slice(0, 4).map((e) => e.w);
    const v = [
      `Watch for repeats: ${plural(doubles.length, 'word')} on this list use ${X} or ${Y} twice${dEx.length ? ` (${dEx.join(', ')})` : ''}. A single yellow tile does not rule out a second copy of the same letter.`,
      `${doubles.length} of these words double up on ${X} or ${Y}${dEx.length ? ` — ${dEx.join(', ')} among them` : ''}. If your clues fit but nothing on the shortlist works, a repeat is the usual culprit.`,
      `Repeated letters are live here: ${doubles.length} entries carry ${X} or ${Y} more than once${dEx.length ? `, including ${dEx.join(', ')}` : ''}. Worth checking before you rule a candidate out.`,
    ];
    doublesProse = pick(v, s, 4);
  }

  // --- Vowel load ---
  if (twoVowelPct >= 70) {
    vowelsProse = `${twoVowelPct}% of these words carry two or more vowels, so vowel coverage is largely settled — spend the remaining guesses on consonants.`;
  } else if (twoVowelPct <= 40) {
    vowelsProse = `Just ${twoVowelPct}% hold two or more vowels; this is a consonant-heavy pocket of the dictionary, and a missing second vowel may simply not be there.`;
  }

  const browse = browseProse(data.words, data.n, s, 5);

  return {
    scale,
    position,
    adjacency,
    historyProse,
    doubles: doublesProse,
    vowels: vowelsProse,
    browse,
    blocks: [scale, position, adjacency, historyProse, doublesProse, vowelsProse, browse].filter(
      (b): b is string => Boolean(b)
    ),
    archive: history,
  };
}

// ---------------------------------------------------------------------------
// Combo cluster: /5-letter-words-starting-with-[start]-and-ending-in-[end]/
// ---------------------------------------------------------------------------

export interface ComboNarrative {
  scale: string;
  second: string | null;
  historyProse: string;
  vowels: string | null;
  /** Shape of the second-letter distribution — drives the browse section. */
  browse: string;
  blocks: string[];
  archive: AnswerHistory;
}

export function buildComboNarrative(data: ComboData, allCombos: ComboData[]): ComboNarrative {
  const S = data.start.toUpperCase();
  const E = data.end.toUpperCase();
  const s = seed(`${data.start}~${data.end}`);
  const rankOf = percentileScale(allCombos.map((c) => c.n));
  const rarity = rankOf(data.n);

  const history = matchHistory(data.words);
  const answerWords = data.words.filter((e) => e.a).map((e) => e.w);

  const second = data.seconds[0];
  const secondPct = second ? Math.round((second.count / data.n) * 100) : 0;
  const twoVowelPct = Math.round(
    ((data.vowels['2'] ?? 0) + (data.vowels['3'] ?? 0)) / data.n * 100
  );
  const opener = data.openers[0];

  let scale: string;
  let secondProse: string | null = null;
  let vowelsProse: string | null = null;

  // --- Scale, framed around the two green tiles this cluster represents ---
  if (rarity < 25) {
    scale = (
      `${S}…${E} is one of the narrower shapes in the dictionary: ${plural(data.n, 'five-letter word')} ` +
        `open with ${S} and close with ${E}, and ${data.m} of them can be the daily answer` +
        (answerWords.length ? ` — ${answerWords.slice(0, 3).join(', ')} among them` : '') +
        `. With both ends green you are usually three letters from done.`
    );
  } else if (rarity > 75) {
    scale = (
      `Locking ${S} at the front and ${E} at the back still leaves ${plural(data.n, 'word')} — more than ` +
        `about ${rarity}% of the start/end shapes we track. ${data.m} of those sit in the answer pool` +
        (opener ? `, and ${opener.w} clears roughly ${opener.pct}% of the field in one guess.` : '.')
    );
  } else {
    const v = [
      `${plural(data.n, 'word')} start with ${S} and end with ${E}, ${data.m} of them answer-eligible.` +
        (opener ? ` ${opener.w} is the most efficient probe from here, clearing about ${opener.pct}%.` : ''),
      `With square one green on ${S} and square five green on ${E}, ${plural(data.n, 'candidate')} remain — ${data.m} of them capable of being the solution.` +
        (opener ? ` ${opener.w} eliminates roughly ${opener.pct}% of what is left.` : ''),
      `The ${S}…${E} shape covers ${plural(data.n, 'word')}, with ${data.m} in the answer pool.` +
        (opener ? ` Follow up with ${opener.w} — about ${opener.pct}% of the remaining answers gone.` : ''),
    ];
    scale = pick(v, s, 0);
  }

  // --- Second letter: the highest-value unknown once both ends are fixed ---
  if (second) {
    const exSecond = data.words
      .filter((e) => e.a && e.w[1]?.toUpperCase() === second.l.toUpperCase())
      .slice(0, 4)
      .map((e) => e.w);
    const runnerUp = data.seconds[1];
    let v: string[];
    if (secondPct >= 35) {
      v = [
        `Square two does most of the remaining work, and it leans heavily toward ${second.l}: ${second.count} of the ${data.n} words, ${secondPct}% of the list${exSecond.length ? ` (${exSecond.join(', ')})` : ''}. Guessing ${S}${second.l} as your opening two letters is the percentage play.`,
        `Once both ends are green, the second letter is where the puzzle actually lives — and here it is ${second.l} far more often than anything else, ${secondPct}% of the time${exSecond.length ? `, as in ${exSecond.join(', ')}` : ''}.`,
        `${second.l} dominates square two on this shape (${second.count} words, ${secondPct}%)${runnerUp ? `, with ${runnerUp.l} a distant second at ${runnerUp.count}` : ''}. Try ${S}${second.l} before anything else.`,
      ];
    } else {
      v = [
        `No single second letter dominates: ${second.l} leads with just ${second.count} of ${data.n} words (${secondPct}%)${runnerUp ? `, ${runnerUp.l} close behind at ${runnerUp.count}` : ''}. Square two is a genuine unknown on this shape.`,
        `The second letter stays open here — ${second.l} is the most common at only ${secondPct}%${exSecond.length ? ` (${exSecond.join(', ')})` : ''}. Expect to spend a guess narrowing it rather than assuming.`,
        `Square two spreads thin: ${second.l} tops the table at ${second.count} words out of ${data.n}${runnerUp ? ` and ${runnerUp.l} follows with ${runnerUp.count}` : ''}, so the middle of the word is where your remaining guesses should go.`,
      ];
    }
    secondProse = pick(v, s, 1);
  }

  // --- Answer history ---
  const historyProse = historyBlock(`${S} and ending in ${E}`, `${S}…${E}`, history, s, answerWords);

  // --- Vowel load ---
  if (twoVowelPct >= 70) {
    vowelsProse = `${twoVowelPct}% of these words carry two or more vowels, so the middle is vowel-rich — test consonants with your next probe.`;
  } else if (twoVowelPct <= 40) {
    vowelsProse = `Only ${twoVowelPct}% hold two or more vowels, which makes this a consonant-dense shape; a single vowel in the middle is the common case.`;
  }

  // Browse section: how the middle splits, seen from the whole distribution
  // rather than just its leader (which `second` already covers).
  const covered = data.seconds.reduce((a, x) => a + x.count, 0);
  const listed = data.seconds.length;
  const tail = data.n - covered;
  let browse: string;
  if (listed <= 3) {
    browse =
      `The middle barely varies: only ${listed} distinct second ${listed === 1 ? 'letter' : 'letters'} ` +
      `appear across these ${data.n} words${data.seconds.length ? ` (${data.seconds.map((x) => `${S}${x.l}·${x.count}`).join(', ')})` : ''}. ` +
      `That makes square two an easy elimination rather than a real unknown.`;
  } else {
    const v = [
      `The chips above split the list by that second square. ${data.seconds.slice(0, 4).map((x) => `${S}${x.l} holds ${x.count}`).join(', ')}${tail > 0 ? `, with ${plural(tail, 'word')} spread thinner still` : ''} — pick the group your yellow tile allows and the rest falls away.`,
      `Second-letter groups run ${data.seconds.slice(0, 4).map((x) => `${x.l} (${x.count})`).join(', ')}${tail > 0 ? ` and a tail of ${tail} more` : ''}. On a ${S}···${E} board that grouping mirrors exactly the order the clues arrive in.`,
      `Reading by square two: ${data.seconds.slice(0, 5).map((x) => `${S}${x.l}·${x.count}`).join('  ')}${tail > 0 ? `  +${tail} others` : ''}. Tap the group that matches your board rather than scrolling the whole ${data.n}-word column.`,
    ];
    browse = pick(v, s, 5);
  }

  return {
    scale,
    second: secondProse,
    historyProse,
    vowels: vowelsProse,
    browse,
    blocks: [scale, secondProse, historyProse, vowelsProse, browse].filter(
      (b): b is string => Boolean(b)
    ),
    archive: history,
  };
}

// ---------------------------------------------------------------------------
// Shared: the answer-archive paragraph, branched by how much history exists.
// ---------------------------------------------------------------------------

function historyBlock(
  longLabel: string,
  shortLabel: string,
  history: AnswerHistory,
  s: number,
  answerWords: string[]
): string {
  const { hits, unused, daysSince } = history;

  if (hits.length >= 20) {
    const newest = hits[0]!;
    const last = hits[hits.length - 1]!;
    const recentNames = hits.slice(0, 4).map((h) => `${h.w} (#${h.n})`);
    const v = [
      `The daily puzzle has drawn on this shape heavily: ${plural(hits.length, 'word')} with ${longLabel} have been answers, leaving ${plural(unused.length, 'answer-eligible word')} unused. Recent ones include ${recentNames.join(', ')}, the latest ${daysSince} days ago on ${newest.d}. The run goes back to ${last.w} on ${last.d}.`,
      `${shortLabel} words are regulars in the daily answer. ${hits.length} have already been used — most recently ${newest.w} (#${newest.n}) on ${newest.d}, ${daysSince} days back — starting with ${last.w} in ${last.d.slice(0, 4)}. ${plural(unused.length, 'answer word')} on this list ${unused.length === 1 ? 'has' : 'have'} never come up.`,
      `Across ${ARCHIVE_SIZE} puzzles this shape has supplied ${plural(hits.length, 'answer')}, from ${last.w} (#${last.n}) through to ${newest.w} (#${newest.n}, ${newest.d}). ${recentNames.slice(1, 4).join(', ')} landed in between. Still unused: ${plural(unused.length, 'answer-eligible word')}.`,
    ];
    return pick(v, s, 3);
  }

  if (hits.length > 0) {
    const listed = hits.slice(0, 10).map((h) => `${h.w} (#${h.n}, ${h.d})`).join(', ');
    const tail = unused.length
      ? `That leaves ${plural(unused.length, 'candidate')} the puzzle has never used — ${unused.slice(0, 5).join(', ')}${unused.length > 5 ? ' among them' : ''}.`
      : 'Every answer-eligible word here has already had its turn.';
    const v = [
      `This shape is rare in the daily puzzle. In ${ARCHIVE_SIZE} Wordles, only ${plural(hits.length, 'word')} with ${longLabel} ${hits.length === 1 ? 'has' : 'have'} been the answer: ${listed}. ${tail}`,
      `The puzzle has been sparing with ${shortLabel}. Its entire history across ${ARCHIVE_SIZE} rounds: ${listed}. ${tail}`,
      `${plural(hits.length, 'appearance')} in ${ARCHIVE_SIZE} puzzles makes this a genuinely uncommon shape — ${listed}. ${tail}`,
    ];
    return pick(v, s, 3);
  }

  return (
    `In ${ARCHIVE_SIZE} puzzles, no word with ${longLabel} has ever been the answer. ` +
    (answerWords.length
      ? `All ${plural(answerWords.length, 'answer-eligible word')} — ${answerWords.slice(0, 6).join(', ')} — remain unused.`
      : `The shape has no answer-eligible words at all, so it can only ever appear as a guess.`)
  );
}
