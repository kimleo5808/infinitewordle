// Update src/data/connections.json with NYT Connections puzzles.
//
// Data source: the NYT's own dated feed
//   https://www.nytimes.com/svc/connections/v2/YYYY-MM-DD.json
// returning { id, print_date, editor, categories: [{ title, cards:[{content,position}] }] }.
// Categories arrive in difficulty order (yellow → purple); we keep that order.
//
// We store a lean row per puzzle: { id, d, groups:[{t, w:[...]}] } — card
// positions are dropped (the game shuffles deterministically at render time).
//
// Usage:
//   node scripts/update-connections.mjs                      # today (ET) + look-back
//   node scripts/update-connections.mjs --date=2026-07-11
//   node scripts/update-connections.mjs --backfill=2023-06-12:2026-07-10
//
// Same throttle / retry / resume / periodic-save behaviour as the Wordle updater.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA = join(ROOT, 'src/data/connections.json');

const args = process.argv.slice(2);
const getArg = (name) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
};
const DELAY_MS = Number(getArg('delay') ?? 300);
const MAX_RETRIES = 4;
const SAVE_EVERY = 50;
// The default (cron) run also re-checks this many days before today, so a
// day GitHub skipped fills itself in on the next run. See the Wordle updater.
const LOOKBACK_DAYS = 7;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, opts) {
  let lastErr;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, opts);
      if (res.status === 404) return res;
      if (!res.ok && res.status >= 500) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < MAX_RETRIES) await sleep(DELAY_MS * 2 ** attempt);
    }
  }
  throw lastErr;
}

function etToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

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

function shiftDate(date, days) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function fetchPuzzle(date) {
  const url = `https://www.nytimes.com/svc/connections/v2/${date}.json`;
  const res = await fetchWithRetry(url, {
    headers: { 'User-Agent': 'infinitewordle-connections-bot/1.0 (+https://infinitewordle.net)' },
  });
  if (res.status === 404) return null; // no puzzle that day
  if (!res.ok) throw new Error(`NYT ${res.status} for ${date}`);
  const j = await res.json();
  if (!j || !Array.isArray(j.categories) || j.categories.length !== 4) {
    throw new Error(`Bad payload for ${date}`);
  }
  const groups = j.categories.map((c) => ({
    t: String(c.title).trim(),
    w: c.cards.map((card) => String(card.content).trim()),
  }));
  return { id: j.id, d: j.print_date ?? date, groups };
}

function save(byId) {
  const sorted = [...byId.values()].sort((a, b) => a.id - b.id);
  const body = sorted.map((r) => '  ' + JSON.stringify(r)).join(',\n');
  writeFileSync(DATA, `[\n${body}\n]\n`);
  return sorted.length;
}

async function main() {
  const rows = JSON.parse(readFileSync(DATA, 'utf8'));
  const byId = new Map(rows.map((r) => [r.id, r]));
  const haveDates = new Set(rows.map((r) => r.d));

  const backfill = getArg('backfill');
  const explicit = getArg('date');
  const target = backfill ? null : explicit ?? etToday();
  const dates = backfill
    ? dateRange(...backfill.split(':'))
    : explicit
      ? [target]
      : dateRange(shiftDate(target, -LOOKBACK_DAYS), target);

  let changed = 0;
  let sinceSave = 0;
  for (const date of dates) {
    if (date !== target && haveDates.has(date)) continue;

    let puzzle;
    try {
      puzzle = await fetchPuzzle(date);
      await sleep(DELAY_MS);
    } catch (err) {
      console.error(`✗ ${date}: ${err.message}`);
      if (!backfill) process.exitCode = 1;
      continue;
    }
    if (!puzzle) continue; // 404 = no puzzle that date

    const existing = byId.get(puzzle.id);
    if (existing && existing.d === puzzle.d) continue; // already have it

    byId.set(puzzle.id, puzzle);
    haveDates.add(puzzle.d);
    changed++;
    sinceSave++;
    console.log(`✓ #${puzzle.id} ${puzzle.d} → ${puzzle.groups.map((g) => g.t).join(' / ')}`);

    if (backfill && sinceSave >= SAVE_EVERY) {
      save(byId);
      sinceSave = 0;
    }
  }

  if (changed === 0) {
    console.log('No changes.');
    return;
  }
  const total = save(byId);
  console.log(`Wrote ${total} puzzles (${changed} changed).`);
}

main();
