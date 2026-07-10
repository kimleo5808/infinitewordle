// Update src/data/wordle-answers.json with the NYT Wordle answer for a date.
//
// Data source: the New York Times' own dated endpoint
//   https://www.nytimes.com/svc/wordle/v2/YYYY-MM-DD.json
// which returns { id, solution, print_date, days_since_launch, editor }.
// This is the same public feed every Wordle-answer site mirrors. We store only
// { n: days_since_launch, d: print_date, w: SOLUTION } — mechanical hints are
// derived at render time (see src/lib/wordle-hints.ts), so the archive stays
// small even at 2,000+ rows.
//
// Meaning ("m") is best-effort from the free dictionaryapi.dev and only added
// for the row(s) this run touches; most archive rows have no meaning (the
// archive doesn't render one). Missing meaning is fine — pages handle it.
//
// Usage:
//   node scripts/update-daily-answer.mjs                 # today (America/New_York)
//   node scripts/update-daily-answer.mjs --date=2026-07-11
//   node scripts/update-daily-answer.mjs --backfill=2026-01-01:2026-07-10
//   node scripts/update-daily-answer.mjs --no-meaning    # skip dictionary lookup
//
// Exit code 0 = file updated or already current; non-zero = fetch failure.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA = join(ROOT, 'src/data/wordle-answers.json');

const args = process.argv.slice(2);
const getArg = (name) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
};
const wantMeaning = !args.includes('--no-meaning');
const DELAY_MS = Number(getArg('delay') ?? 300); // throttle between requests
const MAX_RETRIES = 4; // per request, with exponential backoff
const SAVE_EVERY = 25; // flush to disk every N new rows during a backfill

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch with exponential backoff on network/5xx errors. 404 = no puzzle, don't retry. */
async function fetchWithRetry(url, opts) {
  let lastErr;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, opts);
      if (res.status === 404) return res; // definitive: caller handles
      if (!res.ok && res.status >= 500) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < MAX_RETRIES) {
        const backoff = DELAY_MS * 2 ** attempt; // 300 → 600 → 1200 → 2400ms
        await sleep(backoff);
      }
    }
  }
  throw lastErr;
}

/** Today's date in America/New_York as YYYY-MM-DD (Wordle resets midnight local). */
function etToday() {
  // en-CA formats as YYYY-MM-DD; timeZone pins it to ET regardless of runner TZ.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Enumerate YYYY-MM-DD strings from start..end inclusive. */
function dateRange(start, end) {
  const out = [];
  const cur = new Date(start + 'T00:00:00Z');
  const stop = new Date(end + 'T00:00:00Z');
  while (cur <= stop) {
    out.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

// Wordle #0 = 2021-06-19. days_since_launch is the puzzle number, but the NYT
// feed omits it for the earliest dates — fall back to computing it from the
// print date so #0 doesn't come back as `undefined`.
const LAUNCH = Date.UTC(2021, 5, 19);
const puzzleNumFromDate = (date) =>
  Math.round((new Date(date + 'T00:00:00Z').getTime() - LAUNCH) / 86400000);

async function fetchAnswer(date) {
  const url = `https://www.nytimes.com/svc/wordle/v2/${date}.json`;
  const res = await fetchWithRetry(url, {
    headers: { 'User-Agent': 'infinitewordle-answer-bot/1.0 (+https://infinitewordle.net)' },
  });
  if (!res.ok) throw new Error(`NYT ${res.status} for ${date}`);
  const j = await res.json();
  if (!j || typeof j.solution !== 'string') throw new Error(`Bad payload for ${date}`);
  const printDate = j.print_date ?? date;
  // NOTE: use days_since_launch, NOT id — `id` is an unrelated internal counter.
  const n =
    typeof j.days_since_launch === 'number'
      ? j.days_since_launch
      : puzzleNumFromDate(printDate);
  return { n, d: printDate, w: j.solution.toUpperCase() };
}

async function fetchMeaning(word) {
  try {
    const res = await fetchWithRetry(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`
    );
    if (!res.ok) return undefined;
    const j = await res.json();
    const def = j?.[0]?.meanings?.[0]?.definitions?.[0]?.definition;
    if (typeof def === 'string' && def.length <= 160) return def.trim();
  } catch {
    /* best-effort only */
  }
  return undefined;
}

/** Sort by puzzle number and write compact one-row-per-line JSON. */
function save(byNum) {
  const sorted = [...byNum.values()].sort((a, b) => a.n - b.n);
  const body = sorted.map((r) => '  ' + JSON.stringify(r)).join(',\n');
  writeFileSync(DATA, `[\n${body}\n]\n`);
  return sorted.length;
}

async function main() {
  const rows = JSON.parse(readFileSync(DATA, 'utf8'));
  const byNum = new Map(rows.map((r) => [r.n, r]));
  // Resume support: dates we already have (keyed by print_date) are skipped
  // without a network call, so an interrupted backfill re-runs cheaply.
  const haveDates = new Set(rows.map((r) => r.d));

  const backfill = getArg('backfill');
  const dates = backfill
    ? dateRange(...backfill.split(':'))
    : [getArg('date') ?? etToday()];

  let changed = 0;
  let sinceSave = 0;
  for (const date of dates) {
    // Skip already-recorded dates during a backfill (resume); still refresh a
    // single explicit --date/today run in case NYT changed the answer.
    if (backfill && haveDates.has(date)) continue;

    let entry;
    try {
      entry = await fetchAnswer(date);
      await sleep(DELAY_MS); // throttle to stay polite / avoid rate limits
    } catch (err) {
      console.error(`✗ ${date}: ${err.message}`);
      if (!backfill) process.exitCode = 1; // single-day failure is fatal for cron
      continue;
    }

    const existing = byNum.get(entry.n);
    if (existing && existing.w === entry.w && existing.d === entry.d) {
      // Already have the correct answer; only fill meaning if missing.
      if (wantMeaning && !existing.m) {
        const m = await fetchMeaning(entry.w);
        if (m) {
          existing.m = m;
          changed++;
        }
      }
      continue;
    }

    if (wantMeaning) {
      const m = await fetchMeaning(entry.w);
      if (m) entry.m = m;
    }
    byNum.set(entry.n, entry);
    haveDates.add(entry.d);
    changed++;
    sinceSave++;
    console.log(`✓ #${entry.n} ${entry.d} → ${entry.w}${entry.m ? ' (with meaning)' : ''}`);

    // Periodic flush so an interrupted long backfill keeps its progress.
    if (backfill && sinceSave >= SAVE_EVERY) {
      save(byNum);
      sinceSave = 0;
    }
  }

  if (changed === 0) {
    console.log('No changes.');
    return;
  }

  const total = save(byNum);
  console.log(`Wrote ${total} rows (${changed} changed).`);
}

main();
