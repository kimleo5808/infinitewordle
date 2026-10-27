// Generate the blog's data visuals as SVG, straight from the answer archive.
//
// Why generated rather than drawn: the daily bots add a row every morning, so a
// hand-made chart is wrong within a week. These are rebuilt from
// src/data/*.json, which means the figures in a post and the figures in its
// charts can never drift apart.
//
// Theme handling: no hard-coded black or white. Text and strokes use
// currentColor, fills use a small token palette echoing the site's variables,
// and the background stays transparent so light and dark both work.
//
// Run:  node scripts/generate-blog-charts.mjs  (also runs as `prebuild`, so every
//       deploy redraws them from the latest archive — before that hook existed
//       they sat frozen at publish day while the bots kept adding answers)
// Out:  public/blog/*.svg

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT = join(ROOT, 'public/blog');
mkdirSync(OUT, { recursive: true });

const ANSWERS = JSON.parse(readFileSync(join(ROOT, 'src/data/wordle-answers.json'), 'utf8'));
const POOL = JSON.parse(readFileSync(join(ROOT, 'src/data/answers.json'), 'utf8')).map((w) =>
  w.toUpperCase()
);
const VALID = JSON.parse(readFileSync(join(ROOT, 'src/data/valid-guesses.json'), 'utf8')).map((w) =>
  w.toUpperCase()
);

// --- palette: mirrors the CSS custom properties, resolved for static SVG ---
const C = {
  green: '#6aaa64', // --color-game-correct
  yellow: '#c9b458', // --color-game-present
  grey: '#9aa0a6',
  accent: '#3f6f4e',
  faint: 'currentColor',
};

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Wrap chart innards in a themed, accessible root svg. */
function svg({ w, h, title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
  ${body}
</svg>
`;
}

const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" fill="${o.fill ?? 'currentColor'}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'start'}" opacity="${o.opacity ?? 1}"${o.mono ? ' font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"' : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;

const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${o.fill ?? 'currentColor'}" opacity="${o.opacity ?? 1}"${o.rx ? ` rx="${o.rx}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1}"` : ''}/>`;

const line = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? 'currentColor'}" stroke-width="${o.sw ?? 1}" opacity="${o.opacity ?? 0.18}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;

// ---------------------------------------------------------------------------
// Shared derivations
// ---------------------------------------------------------------------------
const used = new Set(ANSWERS.map((r) => r.w.toUpperCase()));
const unused = POOL.filter((w) => !used.has(w));

const seen = new Map();
const repeats = [];
for (const r of ANSWERS) {
  const w = r.w.toUpperCase();
  const prior = seen.get(w);
  if (prior) repeats.push({ w, first: prior, again: r });
  else seen.set(w, r);
}
repeats.sort((a, b) => a.again.n - b.again.n);

const LATEST = ANSWERS[ANSWERS.length - 1];

// ===========================================================================
// 1. Cover — answer pool depletion, as Wordle tiles
// ===========================================================================
function coverPoolDepletion() {
  const w = 1200, h = 630;
  // 12 rows keeps the grid clear of the legend at y=592.
  const cols = 40, rows = 12, gap = 5;
  const cell = 22;
  const gridW = cols * cell + (cols - 1) * gap;
  const x0 = (w - gridW) / 2;
  const y0 = 240;
  const total = cols * rows;
  const usedShare = Math.round((POOL.length - unused.length) / POOL.length * total);

  let tiles = '';
  for (let i = 0; i < total; i++) {
    const cx = x0 + (i % cols) * (cell + gap);
    const cy = y0 + Math.floor(i / cols) * (cell + gap);
    const isUsed = i < usedShare;
    tiles += rect(cx, cy, cell, cell, {
      fill: isUsed ? C.green : 'none',
      opacity: isUsed ? 0.9 : 1,
      rx: 3,
      stroke: isUsed ? undefined : 'currentColor',
      sw: 1.5,
    });
  }

  const body = `
  ${text(w / 2, 138, 'Wordle is running out of words', { size: 54, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 182, `${POOL.length.toLocaleString()} answers were ever possible. ${unused.length} have never been used.`, { size: 21, anchor: 'middle', opacity: 0.66 })}
  ${tiles}
  ${rect(x0, 592, 15, 15, { fill: C.green, rx: 3, opacity: 0.9 })}
  ${text(x0 + 24, 604, `Used — ${(POOL.length - unused.length).toLocaleString()}`, { size: 15, opacity: 0.7 })}
  ${rect(x0 + 190, 592, 15, 15, { fill: 'none', stroke: 'currentColor', sw: 1.5, rx: 3 })}
  ${text(x0 + 214, 604, `Remaining — ${unused.length}`, { size: 15, opacity: 0.7 })}
  ${text(w - x0, 604, `infinitewordle.net · through #${LATEST.n}`, { size: 14, anchor: 'end', opacity: 0.42 })}`;

  return svg({
    w, h,
    title: 'Wordle answer pool depletion',
    desc: `A grid of tiles where filled tiles represent the ${POOL.length - unused.length} Wordle answers already used and outlined tiles represent the ${unused.length} that remain unused.`,
    body,
  });
}

// ===========================================================================
// 2. Pool burn-down over time, with projection
// ===========================================================================
function chartPoolBurndown() {
  const w = 800, h = 450;
  const m = { t: 46, r: 26, b: 52, l: 62 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;

  // Remaining count at each year end, plus a projection to exhaustion.
  const byYear = {};
  for (const r of ANSWERS) byYear[r.d.slice(0, 4)] = (byYear[r.d.slice(0, 4)] ?? 0) + 1;
  const years = Object.keys(byYear).sort();
  let cum = 0;
  const pts = [{ label: '2021', remain: POOL.length }];
  for (const y of years) {
    cum += byYear[y];
    pts.push({ label: y, remain: Math.max(0, POOL.length - cum) });
  }
  const perYear = 365;
  let proj = pts[pts.length - 1].remain;
  let py = Number(years[years.length - 1]);
  const projPts = [pts[pts.length - 1]];
  while (proj > 0) {
    py++;
    proj = Math.max(0, proj - perYear);
    projPts.push({ label: String(py), remain: proj, projected: true });
  }

  const all = [...pts, ...projPts.slice(1)];
  const xAt = (i) => m.l + (i / (all.length - 1)) * iw;
  const yAt = (v) => m.t + ih - (v / POOL.length) * ih;

  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = (POOL.length / 4) * g;
    const y = yAt(v);
    grid += line(m.l, y, m.l + iw, y);
    grid += text(m.l - 10, y + 4, Math.round(v).toLocaleString(), { size: 11, anchor: 'end', opacity: 0.5 });
  }

  const solid = pts.map((p, i) => `${xAt(i)},${yAt(p.remain)}`).join(' ');
  const dashStart = pts.length - 1;
  const dashed = projPts.map((p, i) => `${xAt(dashStart + i)},${yAt(p.remain)}`).join(' ');
  const areaPts = `${m.l},${m.t + ih} ${solid} ${xAt(dashStart)},${m.t + ih}`;

  let labels = '';
  all.forEach((p, i) => {
    if (i % 2 === 0 || i === all.length - 1) {
      labels += text(xAt(i), m.t + ih + 22, p.label, { size: 11, anchor: 'middle', opacity: 0.55 });
    }
  });

  const exhaustIdx = all.findIndex((p) => p.remain === 0);
  const marker = exhaustIdx > 0
    ? line(xAt(exhaustIdx), m.t, xAt(exhaustIdx), m.t + ih, { stroke: C.yellow, sw: 1.5, opacity: 0.8, dash: '4 3' }) +
      text(xAt(exhaustIdx) - 8, m.t + 16, `pool empty · ${all[exhaustIdx].label}`, { size: 12, anchor: 'end', fill: C.yellow, weight: 600 })
    : '';

  const body = `
  ${text(m.l, 24, 'Answers remaining in the pool', { size: 16, weight: 600 })}
  ${text(m.l, 40, `${POOL.length.toLocaleString()} curated answers, one consumed per day`, { size: 12, opacity: 0.55 })}
  ${grid}
  <polygon points="${areaPts}" fill="${C.green}" opacity="0.14"/>
  <polyline points="${solid}" fill="none" stroke="${C.green}" stroke-width="2.5"/>
  <polyline points="${dashed}" fill="none" stroke="${C.grey}" stroke-width="2" stroke-dasharray="5 4"/>
  ${marker}
  ${labels}
  ${text(m.l, h - 10, 'Solid = actual · dashed = projection at current rate', { size: 11, opacity: 0.45 })}`;

  return svg({
    w, h,
    title: 'Wordle answer pool burn-down',
    desc: `Area chart showing the answer pool falling from ${POOL.length} in 2021 to ${unused.length} remaining today, with a dashed projection to exhaustion.`,
    body,
  });
}

// ===========================================================================
// 3. Repeat timeline — first appearance to reappearance
// ===========================================================================
function chartRepeatTimeline() {
  const rowH = 21;
  const w = 800;
  const m = { t: 62, r: 24, b: 44, l: 74 };
  const h = m.t + repeats.length * rowH + m.b;
  const iw = w - m.l - m.r;
  const maxN = LATEST.n;
  const xAt = (n) => m.l + (n / maxN) * iw;

  let rows = '';
  repeats.forEach((r, i) => {
    const y = m.t + i * rowH + rowH / 2;
    rows += line(xAt(r.first.n), y, xAt(r.again.n), y, { stroke: 'currentColor', sw: 1, opacity: 0.22 });
    rows += `<circle cx="${xAt(r.first.n)}" cy="${y}" r="3.4" fill="${C.grey}"/>`;
    rows += `<circle cx="${xAt(r.again.n)}" cy="${y}" r="4.2" fill="${C.green}"/>`;
    rows += text(m.l - 10, y + 4, r.w, { size: 11.5, anchor: 'end', mono: true, ls: '0.06em' });
  });

  let axis = '';
  for (let n = 0; n <= maxN; n += 400) {
    axis += line(xAt(n), m.t - 8, xAt(n), m.t + repeats.length * rowH, { opacity: 0.1 });
    axis += text(xAt(n), h - 22, `#${n}`, { size: 11, anchor: 'middle', opacity: 0.5 });
  }

  const body = `
  ${text(m.l - 74 + 12, 24, 'Every repeated Wordle answer', { size: 16, weight: 600 })}
  ${text(m.l - 74 + 12, 42, `${repeats.length} words have appeared twice — all reappearances since ${repeats[0]?.again.d.slice(0, 7) ?? 'n/a'}`, { size: 12, opacity: 0.55 })}
  ${axis}
  ${rows}
  <circle cx="${m.l}" cy="${h - 8}" r="3.4" fill="${C.grey}"/>
  ${text(m.l + 10, h - 4, 'first appearance', { size: 11, opacity: 0.55 })}
  <circle cx="${m.l + 132}" cy="${h - 8}" r="4.2" fill="${C.green}"/>
  ${text(m.l + 143, h - 4, 'reappearance', { size: 11, opacity: 0.55 })}`;

  return svg({
    w, h,
    title: 'Timeline of repeated Wordle answers',
    desc: `Each row is a word that has been the answer twice, with a line connecting its first puzzle number to the puzzle number where it returned. All ${repeats.length} reappearances cluster at the right-hand end.`,
    body,
  });
}

// ===========================================================================
// 4. Repeats per year
// ===========================================================================
function chartRepeatsByYear() {
  const w = 800, h = 400;
  const m = { t: 60, r: 26, b: 54, l: 54 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;

  const years = [...new Set(ANSWERS.map((r) => r.d.slice(0, 4)))].sort();
  const counts = years.map((y) => ({
    y,
    n: repeats.filter((r) => r.again.d.startsWith(y)).length,
    total: ANSWERS.filter((r) => r.d.startsWith(y)).length,
  }));
  const max = Math.max(...counts.map((c) => c.n), 1);
  const bw = iw / counts.length;

  let bars = '';
  counts.forEach((c, i) => {
    const bh = (c.n / max) * ih;
    const x = m.l + i * bw + bw * 0.22;
    const bwid = bw * 0.56;
    bars += rect(x, m.t + ih - bh, bwid, bh, { fill: c.n ? C.green : C.grey, opacity: c.n ? 0.85 : 0.3, rx: 3 });
    bars += text(x + bwid / 2, m.t + ih - bh - 9, String(c.n), { size: 14, weight: 600, anchor: 'middle' });
    bars += text(x + bwid / 2, m.t + ih + 20, c.y, { size: 12, anchor: 'middle', opacity: 0.6 });
    bars += text(x + bwid / 2, m.t + ih + 37, `${c.total} puzzles`, { size: 10, anchor: 'middle', opacity: 0.4 });
  });

  const body = `
  ${text(m.l, 26, 'Repeated answers per year', { size: 16, weight: 600 })}
  ${text(m.l, 44, 'Zero for four and a half years, then a policy change', { size: 12, opacity: 0.55 })}
  ${line(m.l, m.t + ih, m.l + iw, m.t + ih, { opacity: 0.25 })}
  ${bars}`;

  return svg({
    w, h,
    title: 'Repeated Wordle answers by year',
    desc: `Bar chart of repeated answers per year. Every year from 2021 to 2025 shows zero; the current year shows ${counts[counts.length - 1]?.n ?? 0}.`,
    body,
  });
}

// ===========================================================================
// 5. Cover — the S trap
// ===========================================================================
function coverPluralTrap() {
  const w = 1200, h = 630;
  const cell = 96, gap = 12;
  const gridW = 5 * cell + 4 * gap;
  const x0 = (w - gridW) / 2;
  const y0 = 268;
  const letters = ['', '', '', '', 'S'];

  let tiles = '';
  letters.forEach((L, i) => {
    const x = x0 + i * (cell + gap);
    const isLast = i === 4;
    tiles += rect(x, y0, cell, cell, {
      fill: isLast ? C.grey : 'none',
      opacity: isLast ? 0.22 : 1,
      rx: 6,
      stroke: 'currentColor',
      sw: isLast ? 2 : 2,
    });
    if (L) {
      // The letter has to stay legible under the strike, so keep it dark and
      // draw a thinner rule across it rather than through it.
      tiles += text(x + cell / 2, y0 + cell / 2 + 18, L, { size: 54, weight: 700, anchor: 'middle', opacity: 0.85, mono: true });
      tiles += line(x + 10, y0 + cell - 10, x + cell - 10, y0 + 10, { stroke: C.yellow, sw: 3.5, opacity: 1 });
    }
  });

  const poolS = POOL.filter((x) => x.endsWith('S')).length;
  const ansS = ANSWERS.filter((r) => r.w.toUpperCase().endsWith('S')).length;

  const body = `
  ${text(w / 2, 150, 'Wordle almost never ends in S', { size: 54, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 196, `${ansS} of ${ANSWERS.length.toLocaleString()} answers — ${(ansS / ANSWERS.length * 100).toFixed(1)}% — despite ${(VALID.filter((x) => x.endsWith('S')).length / VALID.length * 100).toFixed(0)}% of guessable words doing so`, { size: 20, anchor: 'middle', opacity: 0.66 })}
  ${tiles}
  ${text(w / 2, 448, 'Guessing the plural is the most common way to waste a turn', { size: 19, anchor: 'middle', opacity: 0.6 })}
  ${text(w / 2, 580, `infinitewordle.net · ${poolS} of ${POOL.length.toLocaleString()} pool words end in S`, { size: 14, anchor: 'middle', opacity: 0.42 })}`;

  return svg({
    w, h,
    title: 'Wordle answers rarely end in S',
    desc: `Five Wordle tiles with the final tile showing a struck-through letter S, illustrating that only ${ansS} of ${ANSWERS.length} answers have ended in S.`,
    body,
  });
}

// ===========================================================================
// 6. The three-layer S funnel
// ===========================================================================
function chartPluralFunnel() {
  const barH = 62, gapY = 38;
  const m = { t: 70, l: 40, r: 40 };
  const w = 800;
  const h = m.t + 3 * barH + 2 * gapY + 28; // fit the content, no dead space
  const iw = w - m.l - m.r;

  const layers = [
    { label: 'Every guessable word', total: VALID.length, s: VALID.filter((x) => x.endsWith('S')).length },
    { label: 'Answer pool', total: POOL.length, s: POOL.filter((x) => x.endsWith('S')).length },
    { label: 'Answers actually used', total: ANSWERS.length, s: ANSWERS.filter((r) => r.w.toUpperCase().endsWith('S')).length },
  ];

  let bars = '';
  layers.forEach((L, i) => {
    const y = m.t + i * (barH + gapY);
    const pctv = (L.s / L.total) * 100;
    bars += rect(m.l, y, iw, barH, { fill: 'currentColor', opacity: 0.07, rx: 5 });
    bars += rect(m.l, y, iw * (pctv / 100), barH, { fill: i === 0 ? C.grey : C.yellow, opacity: i === 0 ? 0.55 : 0.9, rx: 5 });
    bars += text(m.l + 14, y - 9, L.label, { size: 14, weight: 600 });
    bars += text(m.l + iw, y - 9, `${L.s.toLocaleString()} of ${L.total.toLocaleString()}`, { size: 12, anchor: 'end', opacity: 0.55 });
    bars += text(m.l + Math.max(iw * (pctv / 100) + 12, 14), y + barH / 2 + 7, `${pctv.toFixed(1)}% end in S`, { size: 17, weight: 600 });
  });

  const body = `
  ${text(m.l, 28, 'Where the plurals go', { size: 16, weight: 600 })}
  ${text(m.l, 46, 'Two filters stand between the dictionary and the daily answer', { size: 12, opacity: 0.55 })}
  ${bars}`;

  return svg({
    w, h,
    title: 'Three-layer filter removing plural answers',
    desc: `Three horizontal bars showing the share of words ending in S at each stage: the full guess list, the curated answer pool, and answers actually used.`,
    body,
  });
}

// ===========================================================================
// 7. Ending-letter distribution
// ===========================================================================
function chartEndingLetters() {
  const w = 800, h = 420;
  // t: room for the tallest bar's value label below the subtitle at y=44.
  const m = { t: 74, r: 24, b: 46, l: 44 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;

  const counts = {};
  for (const r of ANSWERS) {
    const c = r.w.toUpperCase()[4];
    counts[c] = (counts[c] ?? 0) + 1;
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const max = Math.max(...letters.map((l) => counts[l] ?? 0));
  const bw = iw / 26;

  let bars = '';
  letters.forEach((L, i) => {
    const n = counts[L] ?? 0;
    const bh = (n / max) * ih;
    const x = m.l + i * bw + bw * 0.18;
    const bwid = bw * 0.64;
    const isS = L === 'S';
    bars += rect(x, m.t + ih - bh, bwid, bh, {
      fill: isS ? C.yellow : C.green,
      opacity: isS ? 0.95 : 0.7,
      rx: 2,
    });
    bars += text(x + bwid / 2, m.t + ih + 18, L, { size: 11, anchor: 'middle', opacity: isS ? 1 : 0.6, weight: isS ? 600 : 400, mono: true });
    if (n >= max * 0.35 || isS) {
      bars += text(x + bwid / 2, m.t + ih - bh - 7, String(n), { size: 11, anchor: 'middle', weight: 600, opacity: 0.85 });
    }
  });

  const body = `
  ${text(m.l, 26, 'Last letter of every Wordle answer', { size: 16, weight: 600 })}
  ${text(m.l, 44, `${ANSWERS.length.toLocaleString()} puzzles · S highlighted`, { size: 12, opacity: 0.55 })}
  ${line(m.l, m.t + ih, m.l + iw, m.t + ih, { opacity: 0.25 })}
  ${bars}`;

  return svg({
    w, h,
    title: 'Distribution of final letters in Wordle answers',
    desc: `Bar chart of how often each letter A to Z appears as the final letter of a Wordle answer, with S highlighted as an outlier low value.`,
    body,
  });
}

// ===========================================================================
// 8. First vs last letter, diverging
// ===========================================================================
function chartFirstVsLast() {
  const w = 800, h = 470;
  const m = { t: 74, b: 34 };
  const mid = w / 2;
  const rowH = 14.4;

  const first = {}, last = {};
  for (const r of ANSWERS) {
    const u = r.w.toUpperCase();
    first[u[0]] = (first[u[0]] ?? 0) + 1;
    last[u[4]] = (last[u[4]] ?? 0) + 1;
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const max = Math.max(...letters.flatMap((l) => [first[l] ?? 0, last[l] ?? 0]));
  const half = mid - 46;

  let rows = '';
  letters.forEach((L, i) => {
    const y = m.t + i * rowH;
    const f = first[L] ?? 0, l = last[L] ?? 0;
    const fw = (f / max) * half, lw = (l / max) * half;
    const hot = L === 'S';
    rows += rect(mid - 22 - fw, y, fw, rowH - 3.4, { fill: hot ? C.yellow : C.accent, opacity: hot ? 0.95 : 0.62, rx: 2 });
    rows += rect(mid + 22, y, lw, rowH - 3.4, { fill: hot ? C.yellow : C.green, opacity: hot ? 0.95 : 0.62, rx: 2 });
    rows += text(mid, y + rowH - 6, L, { size: 11, anchor: 'middle', mono: true, weight: hot ? 700 : 400, opacity: hot ? 1 : 0.65 });
    if (hot) {
      rows += text(mid - 26 - fw, y + rowH - 6, String(f), { size: 10.5, anchor: 'end', weight: 600 });
      rows += text(mid + 26 + lw, y + rowH - 6, String(l), { size: 10.5, weight: 600 });
    }
  });

  const body = `
  ${text(24, 28, 'S opens words. S almost never closes them.', { size: 16, weight: 600 })}
  ${text(24, 46, `Across ${ANSWERS.length.toLocaleString()} answers — the sharpest asymmetry in the alphabet`, { size: 12, opacity: 0.55 })}
  ${text(mid - 30, 64, 'FIRST LETTER', { size: 10.5, anchor: 'end', opacity: 0.5, ls: '0.1em' })}
  ${text(mid + 30, 64, 'LAST LETTER', { size: 10.5, opacity: 0.5, ls: '0.1em' })}
  ${rows}`;

  return svg({
    w, h,
    title: 'First letter versus last letter of Wordle answers',
    desc: `A diverging bar chart comparing how often each letter starts versus ends a Wordle answer. S is highlighted: common as a first letter, almost absent as a last letter.`,
    body,
  });
}

// ---------------------------------------------------------------------------
// ===========================================================================
// Rhymes (wordle-words-that-rhyme). Keys from src/data/rhymes.json — see
// scripts/generate-pronunciations.mjs. Same grouping as src/lib/blog-stats.ts.
// ===========================================================================
const RHYME_KEY = JSON.parse(readFileSync(join(ROOT, 'src/data/rhymes.json'), 'utf8')).keys;
const rhymeGroups = (() => {
  const by = new Map();
  for (const w of POOL) {
    const k = RHYME_KEY[w];
    if (!k) continue;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(w);
  }
  return [...by.entries()].map(([key, words]) => ({ key, words: words.sort() }));
})();
const rhymeSets = rhymeGroups.filter((g) => g.words.length > 1).sort((a, b) => b.words.length - a.words.length);
const rhymeKeyed = rhymeGroups.reduce((a, g) => a + g.words.length, 0);
const rhymedCount = rhymeSets.reduce((a, g) => a + g.words.length, 0);
const spellingFamilies = (() => {
  const by = new Map();
  for (const w of POOL) {
    if (!RHYME_KEY[w]) continue;
    const t = w.slice(1);
    if (!by.has(t)) by.set(t, []);
    by.get(t).push(w);
  }
  return [...by.entries()]
    .filter(([, ws]) => ws.length > 1)
    .map(([tail, ws]) => {
      const sounds = new Map();
      for (const w of ws.sort()) {
        const k = RHYME_KEY[w];
        if (!sounds.has(k)) sounds.set(k, []);
        sounds.get(k).push(w);
      }
      return { tail, sounds: [...sounds.values()].sort((a, b) => b.length - a.length) };
    });
})();
const eyeFamilies = spellingFamilies.filter((f) => f.sounds.length > 1);

/** A five-letter word as a row of small Wordle tiles. */
function tileWord(x, y, word, { cell = 30, gap = 4, filled = true, opacity = 1 } = {}) {
  let out = '';
  [...word].forEach((L, i) => {
    const cx = x + i * (cell + gap);
    out += rect(cx, y, cell, cell, {
      fill: filled ? C.green : 'none',
      opacity: filled ? 0.9 * opacity : opacity,
      rx: 3,
      stroke: filled ? undefined : 'currentColor',
      sw: 1.5,
    });
    out += text(cx + cell / 2, y + cell / 2 + cell * 0.18, L, {
      size: Math.round(cell * 0.5),
      weight: 700,
      anchor: 'middle',
      fill: filled ? '#ffffff' : 'currentColor',
      opacity: filled ? 1 : 0.75 * opacity,
    });
  });
  return out;
}

function coverRhymes() {
  const w = 1200, h = 630;
  // Labels sit above each row rather than beside it, so the tiles can use the
  // full width and stay legible when the cover is shown at column width.
  const cell = 36, gap = 4, wordGap = 28;
  const wordW = 5 * cell + 4 * gap;
  const rowW = 5 * wordW + 4 * wordGap;
  const x0 = (w - rowW) / 2;
  // Row 1 looks like one family; EIGHT is the odd one out by sound.
  // Row 2 looks nothing alike; every word rhymes with row 1's LIGHT.
  const looks = ['FIGHT', 'LIGHT', 'NIGHT', 'SIGHT', 'EIGHT'];
  const sounds = ['QUITE', 'WHITE', 'WRITE', 'SPITE', 'TRITE'];
  const y1 = 282, y2 = 432;

  let rows = '';
  looks.forEach((word, i) => {
    const x = x0 + i * (wordW + wordGap);
    const odd = word === 'EIGHT';
    rows += tileWord(x, y1, word, { cell, gap, filled: !odd });
    if (odd) rows += text(x + wordW / 2, y1 + cell + 26, 'doesn’t rhyme', { size: 16, anchor: 'middle', opacity: 0.6 });
  });
  sounds.forEach((word, i) => {
    rows += tileWord(x0 + i * (wordW + wordGap), y2, word, { cell, gap });
  });

  const body = `
  ${text(w / 2, 128, 'Which Wordle words rhyme?', { size: 56, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 176, `${rhymedCount.toLocaleString()} of ${rhymeKeyed.toLocaleString()} answer words have a perfect rhyme. ${eyeFamilies.length} look-alike families don’t.`, { size: 22, anchor: 'middle', opacity: 0.66 })}
  ${text(x0, y1 - 18, 'LOOKS ALIKE', { size: 15, weight: 600, opacity: 0.55, ls: '0.08em' })}
  ${text(x0, y2 - 18, 'SOUNDS ALIKE', { size: 15, weight: 600, opacity: 0.55, ls: '0.08em' })}
  ${rows}
  ${text(w / 2, 590, 'infinitewordle.net · rhymes checked against the CMU Pronouncing Dictionary', { size: 15, anchor: 'middle', opacity: 0.42 })}`;

  return svg({
    w, h,
    title: 'Which Wordle words rhyme',
    desc: 'Two rows of Wordle tiles. The first row, FIGHT, LIGHT, NIGHT, SIGHT and EIGHT, looks like one family, but EIGHT does not rhyme. The second row, QUITE, WHITE, WRITE, SPITE and TRITE, is spelled differently yet every word rhymes with LIGHT.',
    body,
  });
}

function chartRhymeSetSizes() {
  const w = 800, h = 420;
  const m = { t: 74, r: 24, b: 52, l: 44 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const counts = new Map();
  for (const s of rhymeSets) counts.set(s.words.length, (counts.get(s.words.length) ?? 0) + 1);
  const maxSize = rhymeSets[0].words.length;
  const sizes = Array.from({ length: maxSize - 1 }, (_, i) => i + 2);
  const max = Math.max(...counts.values());
  const bw = iw / sizes.length;

  let bars = '';
  sizes.forEach((size, i) => {
    const n = counts.get(size) ?? 0;
    const bh = (n / max) * ih;
    const x = m.l + i * bw + bw * 0.15;
    const bwid = bw * 0.7;
    bars += rect(x, m.t + ih - bh, bwid, bh, { fill: C.accent, opacity: size === maxSize ? 1 : 0.75, rx: 2 });
    bars += text(x + bwid / 2, m.t + ih + 18, String(size), { size: 11, anchor: 'middle', opacity: 0.6, mono: true });
    if (n) bars += text(x + bwid / 2, m.t + ih - bh - 7, String(n), { size: 11, anchor: 'middle', weight: 600, opacity: 0.85 });
  });

  const top = rhymeSets[0];
  const body = `
  ${text(m.l, 26, 'How big are Wordle’s rhyme sets?', { size: 16, weight: 600 })}
  ${text(m.l, 44, `${rhymeSets.length} sets of perfect rhymes in the answer pool · largest: ${top.words.slice(0, 4).join(', ')}… (${top.words.length})`, { size: 12, opacity: 0.55 })}
  ${line(m.l, m.t + ih, m.l + iw, m.t + ih, { opacity: 0.25 })}
  ${bars}
  ${text(m.l + iw / 2, h - 12, 'Words in the rhyme set', { size: 12, anchor: 'middle', opacity: 0.55 })}`;

  return svg({
    w, h,
    title: 'Sizes of rhyme sets among Wordle answer words',
    desc: `Bar chart of how many perfect-rhyme sets of each size exist in the Wordle answer pool. Pairs are the most common size; the largest holds ${top.words.length} words.`,
    body,
  });
}

function chartEyeRhymes() {
  const pick = ['OUGH', 'IGHT', 'OWER', 'ROWN', 'ATCH', 'OVER'];
  const fams = pick.map((t) => eyeFamilies.find((f) => f.tail === t)).filter(Boolean);
  const w = 800, rowH = 56, top = 78;
  const h = top + fams.length * rowH + 30;
  const labelW = 86, pillW = 66, pillH = 28, pillGap = 5, groupGap = 18;

  let rows = '';
  fams.forEach((f, r) => {
    const y = top + r * rowH;
    rows += text(24, y + pillH / 2 + 5, `-${f.tail}`, { size: 14, weight: 600, mono: true, opacity: 0.8 });
    let x = 24 + labelW;
    f.sounds.forEach((group, gi) => {
      group.forEach((word) => {
        rows += rect(x, y, pillW, pillH, {
          fill: gi === 0 ? C.accent : 'none',
          opacity: gi === 0 ? 0.85 : 1,
          rx: 14,
          stroke: gi === 0 ? undefined : 'currentColor',
          sw: 1.25,
        });
        rows += text(x + pillW / 2, y + pillH / 2 + 4.5, word, {
          size: 12, weight: 600, anchor: 'middle', mono: true,
          fill: gi === 0 ? '#ffffff' : 'currentColor', opacity: gi === 0 ? 1 : 0.8,
        });
        x += pillW + pillGap;
      });
      x += groupGap - pillGap;
    });
  });

  const body = `
  ${text(24, 26, 'Same spelling, different sound', { size: 16, weight: 600 })}
  ${text(24, 44, `Each row shares its last four letters. Gaps split it by sound — filled words rhyme with each other. ${eyeFamilies.length} of ${spellingFamilies.length} such families split.`, { size: 12, opacity: 0.55 })}
  ${rows}`;

  return svg({
    w, h,
    title: 'Eye rhymes in Wordle answer words',
    desc: `Six families of Wordle answer words that share their last four letters but not their sound: -OUGH splits four ways (ROUGH and TOUGH, BOUGH, COUGH, DOUGH), EIGHT stands apart from the -IGHT words, and -OWER, -ROWN, -ATCH and -OVER each split by pronunciation.`,
    body,
  });
}

function chartOneSoundManySpellings() {
  const set = rhymeSets.find((s) => s.key === 'EH R');
  const bySpelling = new Map();
  for (const word of set.words) {
    const sp = word.slice(-3);
    if (!bySpelling.has(sp)) bySpelling.set(sp, []);
    bySpelling.get(sp).push(word);
  }
  const cols = [...bySpelling.entries()].sort((a, b) => b[1].length - a[1].length);
  const w = 800, top = 96, lineH = 26;
  const tallest = Math.max(...cols.map(([, ws]) => ws.length));
  const h = top + tallest * lineH + 40;
  const colW = (w - 48) / cols.length;

  let body = `
  ${text(24, 26, `One sound, ${['two', 'three', 'four', 'five', 'six', 'seven'][cols.length - 2] ?? cols.length} spellings`, { size: 16, weight: 600 })}
  ${text(24, 44, `All ${set.words.length} words rhyme with CHAIR. Wordle, which scores letters, sees ${cols.length} different endings.`, { size: 12, opacity: 0.55 })}`;
  cols.forEach(([sp, words], i) => {
    const x = 24 + i * colW;
    body += rect(x, 62, colW - 12, 26, { fill: C.accent, opacity: 0.12, rx: 4 });
    body += text(x + 10, 80, `-${sp}`, { size: 13, weight: 600, mono: true, opacity: 0.85 });
    body += text(x + colW - 22, 80, String(words.length), { size: 12, anchor: 'end', opacity: 0.5 });
    words.forEach((word, j) => {
      body += text(x + 10, top + 16 + j * lineH, word, { size: 14, mono: true, opacity: 0.85 });
    });
  });

  return svg({
    w, h,
    title: 'One rhyme sound spelled five ways',
    desc: `The ${set.words.length} Wordle answer words that rhyme with CHAIR, grouped by spelling: ${cols.map(([sp, ws]) => `-${sp} (${ws.join(', ')})`).join('; ')}.`,
    body,
  });
}

// ===========================================================================
// Homophones (wordle-homophones). Pairs of pool words with the same
// first-listed pronunciation — same rule as src/lib/blog-stats.ts.
// ===========================================================================
const PRON = JSON.parse(readFileSync(join(ROOT, 'src/data/pronunciations.json'), 'utf8')).prons;
const firstPlayed = new Map();
for (const r of ANSWERS) {
  const w = r.w.toUpperCase();
  if (!firstPlayed.has(w)) firstPlayed.set(w, r.d);
}
const homophonePairs = (() => {
  const by = new Map();
  for (const w of POOL) {
    const p = PRON[w];
    if (!p) continue;
    if (!by.has(p)) by.set(p, []);
    by.get(p).push(w);
  }
  return [...by.values()].filter((ws) => ws.length === 2).map((ws) => ws.sort());
})();

/** Wordle's scoring, duplicates handled: greens first, then yellows from what's left. */
function feedback(guess, answer) {
  const res = Array(5).fill('absent');
  const left = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) res[i] = 'correct';
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] !== 'correct' && left[guess[i]] > 0) {
      res[i] = 'present';
      left[guess[i]]--;
    }
  }
  return res;
}

/** A row of tiles coloured the way Wordle would score `guess` against `answer`. */
function scoredWord(x, y, guess, answer, cell) {
  const gap = Math.round(cell * 0.12);
  // Wordle's own absent grey: the chart palette's lighter grey can't carry white letters.
  const fills = { correct: C.green, present: C.yellow, absent: '#787c7e' };
  let out = '';
  feedback(guess, answer).forEach((state, i) => {
    const cx = x + i * (cell + gap);
    out += rect(cx, y, cell, cell, { fill: fills[state], rx: 3 });
    out += text(cx + cell / 2, y + cell / 2 + cell * 0.18, guess[i], {
      size: Math.round(cell * 0.5), weight: 700, anchor: 'middle', fill: '#ffffff',
    });
  });
  return out;
}

function coverHomophones() {
  const w = 1200, h = 630;
  const cell = 40, gap = 5;
  const wordW = 5 * cell + 4 * gap;
  const mid = 150;
  const x0 = (w - (2 * wordW + mid)) / 2;
  const rows = [['BRAKE', 'BREAK'], ['RIGHT', 'WRITE'], ['PEACE', 'PIECE']];
  const both = homophonePairs.filter(([a, b]) => firstPlayed.has(a) && firstPlayed.has(b)).length;

  let body = `
  ${text(w / 2, 128, 'Same sound, different answer', { size: 56, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 176, `${homophonePairs.length} pairs of Wordle answer words sound identical. In ${both}, both spellings have been the answer.`, { size: 22, anchor: 'middle', opacity: 0.66 })}`;
  rows.forEach(([a, b], r) => {
    const y = 244 + r * 96;
    body += tileWord(x0, y, a, { cell, gap });
    body += text(x0 + wordW + mid / 2, y + cell / 2 + 6, 'sounds like', { size: 17, anchor: 'middle', opacity: 0.55 });
    body += tileWord(x0 + wordW + mid, y, b, { cell, gap });
  });
  body += text(w / 2, 590, 'infinitewordle.net · pronunciations from the CMU Pronouncing Dictionary', { size: 15, anchor: 'middle', opacity: 0.42 });

  return svg({
    w, h,
    title: 'Wordle homophones',
    desc: 'Three pairs of Wordle answer words shown as tiles, each pair pronounced the same: BRAKE and BREAK, RIGHT and WRITE, PEACE and PIECE.',
    body,
  });
}

function chartHomophoneTimeline() {
  const both = homophonePairs
    .filter(([a, b]) => firstPlayed.has(a) && firstPlayed.has(b))
    .map(([a, b]) => {
      const [first, second] = firstPlayed.get(a) <= firstPlayed.get(b) ? [a, b] : [b, a];
      return { first, second, d1: firstPlayed.get(first), d2: firstPlayed.get(second) };
    })
    .sort((p, q) => p.d1.localeCompare(q.d1));
  const w = 800, rowH = 22, top = 92;
  const h = top + both.length * rowH + 44;
  const m = { l: 24 + 132, r: 24 + 76 };
  const iw = w - m.l - m.r;
  const t0 = Date.parse(ANSWERS[0].d), t1 = Date.parse(LATEST.d);
  const xOf = (d) => m.l + ((Date.parse(d) - t0) / (t1 - t0)) * iw;
  const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

  let body = `
  ${text(24, 26, 'Both spellings, both answers', { size: 16, weight: 600 })}
  ${text(24, 44, `The ${both.length} homophone pairs where each spelling has been a Wordle answer. Filled dot: the spelling played first.`, { size: 12, opacity: 0.55 })}`;
  for (let y = 2022; y <= Number(LATEST.d.slice(0, 4)); y++) {
    const x = xOf(`${y}-01-01`);
    body += line(x, top - 14, x, top + both.length * rowH - 6, { opacity: 0.12 });
    body += text(x, top - 20, String(y), { size: 11, anchor: 'middle', opacity: 0.5 });
  }
  both.forEach((p, i) => {
    const y = top + i * rowH + rowH / 2 - 4;
    const x1 = xOf(p.d1), x2 = xOf(p.d2);
    body += text(24, y + 4, `${p.first} · ${p.second}`, { size: 11.5, mono: true, opacity: 0.8 });
    body += line(x1, y, x2, y, { stroke: C.accent, sw: 2, opacity: 0.5 });
    body += `<circle cx="${x1}" cy="${y}" r="4.5" fill="${C.accent}"/>`;
    body += `<circle cx="${x2}" cy="${y}" r="4.5" fill="none" stroke="${C.accent}" stroke-width="1.75"/>`;
    const gap = days(p.d1, p.d2);
    body += text(w - 24, y + 4, gap < 60 ? `${gap} days` : `${(gap / 365).toFixed(1)} yrs`, { size: 11, anchor: 'end', opacity: gap < 60 ? 0.9 : 0.5, weight: gap < 60 ? 600 : 400 });
  });

  return svg({
    w, h,
    title: 'Homophone pairs where both spellings were Wordle answers',
    desc: `Timeline of the ${both.length} pairs of Wordle homophones where both spellings have been the answer, from ${both[0].first} and ${both[0].second} onward, with the gap between the two puzzles. The closest pair is ${[...both].sort((a, b) => days(a.d1, a.d2) - days(b.d1, b.d2))[0].first} and ${[...both].sort((a, b) => days(a.d1, a.d2) - days(b.d1, b.d2))[0].second}.`,
    body,
  });
}

function chartGuessTheTwin() {
  // Guess one spelling when the answer is the other.
  const rows = [['BRAKE', 'BREAK'], ['PLANE', 'PLAIN'], ['PIECE', 'PEACE'], ['STEAK', 'STAKE'], ['THERE', 'THEIR'], ['WRITE', 'RIGHT']];
  const w = 800, rowH = 58, top = 72, cell = 38;
  const h = top + rows.length * rowH + 10;
  let body = `
  ${text(24, 26, 'Right sound, wrong spelling', { size: 16, weight: 600 })}
  ${text(24, 44, 'How Wordle scores one spelling of a homophone when the answer is the other.', { size: 12, opacity: 0.55 })}`;
  rows.forEach(([guess, answer], i) => {
    const y = top + i * rowH;
    body += scoredWord(24, y, guess, answer, cell);
    const fb = feedback(guess, answer);
    const g = fb.filter((s) => s === 'correct').length;
    const yel = fb.filter((s) => s === 'present').length;
    body += text(24 + 5 * cell + 4 * Math.round(cell * 0.12) + 28, y + cell / 2 + 5, `answer: ${answer}`, { size: 14, mono: true, weight: 600, opacity: 0.85 });
    body += text(w - 24, y + cell / 2 + 5, `${g} green · ${yel} yellow`, { size: 13, anchor: 'end', opacity: 0.6 });
  });

  return svg({
    w, h,
    title: 'Wordle feedback when guessing the other spelling of a homophone',
    desc: `Six homophone guesses scored against their twin: ${rows.map(([gs, a]) => { const fb = feedback(gs, a); return `${gs} against ${a} gives ${fb.filter((s) => s === 'correct').length} green and ${fb.filter((s) => s === 'present').length} yellow`; }).join('; ')}.`,
    body,
  });
}

function chartHomophoneSquares() {
  const w = 800, h = 380;
  const m = { t: 74, r: 24, b: 46, l: 44 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const diffs = [0, 1, 2, 3, 4].map((i) => homophonePairs.filter(([a, b]) => a[i] !== b[i]).length);
  const max = Math.max(...diffs);
  const bw = iw / 5;
  const total = diffs.reduce((a, n) => a + n, 0);
  let bars = '';
  diffs.forEach((n, i) => {
    const bh = (n / max) * ih;
    const x = m.l + i * bw + bw * 0.22;
    const bwid = bw * 0.56;
    const middle = i === 2 || i === 3;
    bars += rect(x, m.t + ih - bh, bwid, bh, { fill: C.accent, opacity: middle ? 0.95 : 0.45, rx: 2 });
    bars += text(x + bwid / 2, m.t + ih - bh - 8, String(n), { size: 12, anchor: 'middle', weight: 600, opacity: 0.85 });
    bars += text(x + bwid / 2, m.t + ih + 20, `Square ${i + 1}`, { size: 12, anchor: 'middle', opacity: 0.6 });
  });
  const body = `
  ${text(m.l, 26, 'Where homophone spellings differ', { size: 16, weight: 600 })}
  ${text(m.l, 44, `${homophonePairs.length} pairs · ${Math.round(((diffs[2] + diffs[3]) / total) * 100)}% of the differing squares are squares 3 and 4`, { size: 12, opacity: 0.55 })}
  ${line(m.l, m.t + ih, m.l + iw, m.t + ih, { opacity: 0.25 })}
  ${bars}`;

  return svg({
    w, h,
    title: 'Which squares differ between the spellings of Wordle homophones',
    desc: `Bar chart of how many of the ${homophonePairs.length} homophone pairs differ at each of the five squares: ${diffs.map((n, i) => `square ${i + 1}, ${n}`).join('; ')}. The middle squares carry most of the difference.`,
    body,
  });
}

// ===========================================================================
// Silent letters (wordle-silent-letters). Families come from
// src/data/silent-letters.json — the rules live in generate-pronunciations.mjs.
// ===========================================================================
const SILENT = JSON.parse(readFileSync(join(ROOT, 'src/data/silent-letters.json'), 'utf8'));
const silentWordCount = new Set(SILENT.families.flatMap((f) => f.words)).size;

/** A word as tiles, with the silent squares drawn as faint dashed outlines. */
function tileSilent(x, y, word, silent, cell) {
  const gap = Math.round(cell * 0.12);
  let out = '';
  [...word].forEach((L, i) => {
    const cx = x + i * (cell + gap);
    const quiet = silent.includes(i);
    out += quiet
      ? `<rect x="${cx}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5" opacity="0.45"/>`
      : rect(cx, y, cell, cell, { fill: C.green, opacity: 0.9, rx: 4 });
    out += text(cx + cell / 2, y + cell / 2 + cell * 0.18, L, {
      size: Math.round(cell * 0.5), weight: 700, anchor: 'middle',
      fill: quiet ? 'currentColor' : '#ffffff', opacity: quiet ? 0.3 : 1,
    });
  });
  return out;
}

function coverSilent() {
  const w = 1200, h = 630, cell = 60;
  const wordW = 5 * cell + 4 * Math.round(cell * 0.12);
  const rows = [['KNIFE', [0]], ['WRIST', [0]], ['LIGHT', [2, 3]]];
  let body = `
  ${text(w / 2, 120, 'Letters you never hear', { size: 56, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 168, `${silentWordCount} Wordle answer words carry a silent letter. Dashed squares are the ones you don’t say.`, { size: 22, anchor: 'middle', opacity: 0.66 })}`;
  rows.forEach(([word, silent], r) => {
    body += tileSilent((w - wordW) / 2, 212 + r * (cell + 22), word, silent, cell);
  });
  body += text(w / 2, 590, 'infinitewordle.net · checked against the CMU Pronouncing Dictionary', { size: 15, anchor: 'middle', opacity: 0.42 });
  return svg({
    w, h,
    title: 'Silent letters in Wordle answers',
    desc: 'Three Wordle words as tiles with their silent letters drawn as faint dashed squares: the K in KNIFE, the W in WRIST, and the GH in LIGHT.',
    body,
  });
}

function chartSilentFamilies() {
  const fams = SILENT.families;
  const used = new Set(ANSWERS.map((r) => r.w.toUpperCase()));
  const w = 800, rowH = 30, top = 72;
  const h = top + fams.length * rowH + 30;
  const labelW = 46, x0 = 24 + labelW, maxW = 400;
  const max = Math.max(...fams.map((f) => f.words.length));
  let body = `
  ${text(24, 26, 'Silent letters in Wordle’s answer list', { size: 16, weight: 600 })}
  ${text(24, 44, `${silentWordCount} words across ${fams.length} silent letters · darker part: already been the answer`, { size: 12, opacity: 0.55 })}`;
  fams.forEach((f, i) => {
    const y = top + i * rowH;
    const total = (f.words.length / max) * maxW;
    const played = (f.words.filter((x) => used.has(x)).length / max) * maxW;
    body += text(24, y + 15, f.letter, { size: 14, weight: 700, mono: true, opacity: 0.85 });
    body += rect(x0, y + 3, total, 18, { fill: C.accent, opacity: 0.3, rx: 2 });
    body += rect(x0, y + 3, played, 18, { fill: C.accent, opacity: 0.9, rx: 2 });
    body += text(x0 + total + 8, y + 16, `${f.words.length}  ·  ${f.pattern}`, { size: 12, opacity: 0.65 });
  });
  return svg({
    w, h,
    title: 'Silent letters among Wordle answer words, by letter',
    desc: `Horizontal bar chart of silent-letter words in the Wordle answer list by silent letter: ${fams.map((f) => `${f.letter}, ${f.words.length} words`).join('; ')}.`,
    body,
  });
}

function chartSilentStart() {
  // What you hear first, and the spellings that hide behind it.
  const groups = [
    ['N', [['KN', /^KN/], ['GN', /^GN/]]],
    ['R', [['WR', /^WR/], ['RH', /^RH/]]],
    ['G', [['GH', /^GH/]]],
    ['S', [['PS', /^PS/]]],
    ['H', [['WH', /^WHO/]]],
    ['a vowel', [['H', /^H/]]],
  ];
  const w = 800, rowH = 44, top = 92;
  const rows = groups.flatMap(([sound, spellings]) =>
    spellings.map(([sp, re]) => ({ sound, sp, words: SILENT.silentStart.filter((x) => re.test(x)) }))
  ).filter((r) => r.words.length);
  const h = top + rows.length * rowH + 20;
  let body = `
  ${text(24, 26, 'The first sound isn’t the first letter', { size: 16, weight: 600 })}
  ${text(24, 44, `${SILENT.silentStart.length} answer words start with a silent letter. If your board points at the sound, try the spelling.`, { size: 12, opacity: 0.55 })}
  ${text(24, 74, 'YOU HEAR', { size: 11, weight: 600, opacity: 0.5, ls: '0.08em' })}
  ${text(130, 74, 'SQUARE 1 MAY BE', { size: 11, weight: 600, opacity: 0.5, ls: '0.08em' })}
  ${text(280, 74, 'WORDS', { size: 11, weight: 600, opacity: 0.5, ls: '0.08em' })}`;
  let prevSound = null;
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    body += line(24, y - 4, w - 24, y - 4, { opacity: r.sound === prevSound ? 0.06 : 0.18 });
    if (r.sound !== prevSound) body += text(24, y + 22, r.sound === 'a vowel' ? 'a vowel' : `“${r.sound}…”`, { size: 15, weight: 600, opacity: 0.85 });
    prevSound = r.sound;
    body += rect(130, y + 5, 52, 26, { fill: C.accent, opacity: 0.15, rx: 4 });
    body += text(156, y + 23, r.sp, { size: 14, weight: 700, mono: true, anchor: 'middle', opacity: 0.9 });
    const shown = r.words.slice(0, 7).join('  ');
    body += text(280, y + 23, r.words.length > 7 ? `${shown}  +${r.words.length - 7}` : shown, { size: 13, mono: true, opacity: 0.8 });
  });
  return svg({
    w, h,
    title: 'Wordle answers whose first letter is silent',
    desc: `Table of Wordle answer words that begin with a silent letter, grouped by the sound you hear first: ${rows.map((r) => `${r.sp} (${r.words.join(', ')})`).join('; ')}.`,
    body,
  });
}

function chartSoundCounts() {
  const counts = new Map();
  for (const word of POOL) {
    const p = PRON[word];
    if (!p) continue;
    const n = p.split(' ').length;
    if (!counts.has(n)) counts.set(n, []);
    counts.get(n).push(word);
  }
  const sizes = [...counts.keys()].sort((a, b) => a - b);
  const w = 800, h = 400;
  const m = { t: 74, r: 24, b: 66, l: 44 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const max = Math.max(...[...counts.values()].map((v) => v.length));
  const bw = iw / sizes.length;
  let bars = '';
  sizes.forEach((n, i) => {
    const words = counts.get(n);
    const bh = Math.max(2, (words.length / max) * ih);
    const x = m.l + i * bw + bw * 0.2;
    const bwid = bw * 0.6;
    const five = n === 5;
    bars += rect(x, m.t + ih - bh, bwid, bh, { fill: C.accent, opacity: five ? 0.45 : 0.9, rx: 2 });
    bars += text(x + bwid / 2, m.t + ih - bh - 8, words.length.toLocaleString(), { size: 12, anchor: 'middle', weight: 600, opacity: 0.85 });
    bars += text(x + bwid / 2, m.t + ih + 20, `${n} sounds`, { size: 12, anchor: 'middle', opacity: 0.6 });
    if (words.length <= 12) bars += text(x + bwid / 2, m.t + ih + 38, words.length === 1 ? words[0] : `e.g. ${words.includes('EIGHT') ? 'EIGHT' : words[0]}`, { size: 11, anchor: 'middle', mono: true, opacity: 0.7 });
  });
  const body = `
  ${text(m.l, 26, 'Five letters, how many sounds?', { size: 16, weight: 600 })}
  ${text(m.l, 44, 'Wordle answer words by number of speech sounds. Lighter bar: one sound per letter.', { size: 12, opacity: 0.55 })}
  ${line(m.l, m.t + ih, m.l + iw, m.t + ih, { opacity: 0.25 })}
  ${bars}`;
  return svg({
    w, h,
    title: 'How many speech sounds Wordle answer words have',
    desc: `Bar chart of Wordle answer words by number of speech sounds: ${sizes.map((n) => `${n} sounds, ${counts.get(n).length} words`).join('; ')}. EIGHT has two sounds; USUAL has seven.`,
    body,
  });
}

// ===========================================================================
// First rows (wordle-share-grid): how each opener would have scored against
// every archived answer. Keep OPENERS in step with src/lib/blog-stats.ts.
// ===========================================================================
const OPENERS = ['SLATE', 'CRANE', 'STARE', 'RAISE', 'ADIEU', 'AUDIO'];
const ROW_FILL = { correct: C.green, present: C.yellow, absent: '#787c7e' };

function openerStats(word) {
  const rows = ANSWERS.map((r) => feedback(word, r.w.toUpperCase()));
  const n = rows.length;
  const counts = new Map();
  for (const r of rows) {
    const k = r.join(',');
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return {
    word,
    n,
    anyGreen: rows.filter((r) => r.includes('correct')).length / n,
    allGrey: rows.filter((r) => r.every((s) => s === 'absent')).length / n,
    distinct: counts.size,
    top: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, c]) => ({ row: k.split(','), share: c / n })),
    greenBySquare: [0, 1, 2, 3, 4].map((i) => rows.filter((r) => r[i] === 'correct').length / n),
  };
}
const openerData = OPENERS.map(openerStats);
const pctLabel = (x) => `${(x * 100).toFixed(1)}%`;

/** A row of coloured squares with no letters — the share-grid look. */
function gridRow(x, y, row, cell) {
  const gap = Math.round(cell * 0.14);
  return row.map((s, i) => rect(x + i * (cell + gap), y, cell, cell, { fill: ROW_FILL[s], rx: Math.max(2, cell * 0.08) })).join('');
}

function coverShareGrid() {
  const w = 1200, h = 630, cell = 44;
  const slate = openerData[0];
  const rowW = 5 * cell + 4 * Math.round(cell * 0.14);
  const x0 = (w - rowW - 170) / 2;
  let body = `
  ${text(w / 2, 118, 'Every first row your opener can make', { size: 52, weight: 600, anchor: 'middle' })}
  ${text(w / 2, 164, `SLATE against all ${slate.n.toLocaleString()} Wordle answers: ${slate.distinct} different first rows. These five come up most.`, { size: 21, anchor: 'middle', opacity: 0.66 })}`;
  slate.top.forEach((t, i) => {
    const y = 206 + i * (cell + 18);
    body += gridRow(x0, y, t.row, cell);
    body += text(x0 + rowW + 34, y + cell / 2 + 8, pctLabel(t.share), { size: 24, weight: 600, opacity: 0.8 });
  });
  body += text(w / 2, 600, `infinitewordle.net · through puzzle #${LATEST.n}`, { size: 15, anchor: 'middle', opacity: 0.42 });
  return svg({
    w, h,
    title: 'The most common first rows for SLATE',
    desc: `The five most common Wordle first rows for the opener SLATE across ${slate.n} puzzles, shown as coloured squares with their share: ${slate.top.map((t) => `${t.row.join(' ')} ${pctLabel(t.share)}`).join('; ')}.`,
    body,
  });
}

function chartOpenerOutcomes() {
  const w = 800, rowH = 52, top = 84;
  const h = top + openerData.length * rowH + 20;
  const x0 = 104, maxW = 560;
  let body = `
  ${text(24, 26, 'How six openers score on their first row', { size: 16, weight: 600 })}
  ${text(24, 44, `Against all ${openerData[0].n.toLocaleString()} Wordle answers so far`, { size: 12, opacity: 0.55 })}
  ${rect(24, 58, 12, 12, { fill: C.green, rx: 2 })}${text(42, 68, 'at least one green', { size: 12, opacity: 0.7 })}
  ${rect(180, 58, 12, 12, { fill: '#787c7e', rx: 2 })}${text(198, 68, 'all grey', { size: 12, opacity: 0.7 })}`;
  openerData.forEach((o, i) => {
    const y = top + i * rowH;
    body += text(24, y + 22, o.word, { size: 14, weight: 700, mono: true, opacity: 0.85 });
    body += rect(x0, y + 4, o.anyGreen * maxW, 16, { fill: C.green, rx: 2 });
    body += text(x0 + o.anyGreen * maxW + 8, y + 17, pctLabel(o.anyGreen), { size: 12, weight: 600, opacity: 0.8 });
    body += rect(x0, y + 24, o.allGrey * maxW, 12, { fill: '#787c7e', rx: 2 });
    body += text(x0 + o.allGrey * maxW + 8, y + 34, pctLabel(o.allGrey), { size: 11, opacity: 0.65 });
  });
  return svg({
    w, h,
    title: 'First-row results for six Wordle openers',
    desc: `For each opener, the share of puzzles where its first row had at least one green, and the share where it was all grey: ${openerData.map((o) => `${o.word} ${pctLabel(o.anyGreen)} green, ${pctLabel(o.allGrey)} all grey`).join('; ')}.`,
    body,
  });
}

function chartTopRows() {
  const pair = [openerData.find((o) => o.word === 'SLATE'), openerData.find((o) => o.word === 'ADIEU')];
  const w = 800, cell = 30, top = 92, rowH = 46;
  const h = top + 5 * rowH + 16;
  const rowW = 5 * cell + 4 * Math.round(cell * 0.14);
  let body = `
  ${text(24, 26, 'The five most common first rows', { size: 16, weight: 600 })}
  ${text(24, 44, 'Share of all puzzles so far. A consonant opener’s favorite row is all grey; a vowel opener’s is a lone yellow.', { size: 12, opacity: 0.55 })}`;
  pair.forEach((o, c) => {
    const x = 24 + c * 400;
    body += text(x, 76, o.word, { size: 15, weight: 700, mono: true, opacity: 0.85 });
    o.top.forEach((t, i) => {
      const y = top + i * rowH;
      body += gridRow(x, y, t.row, cell);
      body += text(x + rowW + 18, y + cell / 2 + 5, pctLabel(t.share), { size: 14, weight: 600, opacity: 0.8 });
    });
  });
  return svg({
    w, h,
    title: 'Most common first rows for SLATE and ADIEU',
    desc: pair.map((o) => `${o.word}: ${o.top.map((t) => `${t.row.join(' ')} ${pctLabel(t.share)}`).join('; ')}`).join('. '),
    body,
  });
}

function chartGreenSquares() {
  const w = 800, cell = 86, gap = 6, top = 84, labelW = 92;
  const h = top + openerData.length * (44 + gap) + 34;
  const max = Math.max(...openerData.flatMap((o) => o.greenBySquare));
  let body = `
  ${text(24, 26, 'How often each square turns green', { size: 16, weight: 600 })}
  ${text(24, 44, 'Share of puzzles where the opener’s letter landed in the right square', { size: 12, opacity: 0.55 })}`;
  for (let i = 0; i < 5; i++) body += text(24 + labelW + i * (cell + gap) + cell / 2, 72, `Square ${i + 1}`, { size: 11, anchor: 'middle', opacity: 0.55 });
  openerData.forEach((o, r) => {
    const y = top + r * (44 + gap);
    body += text(24, y + 27, o.word, { size: 14, weight: 700, mono: true, opacity: 0.85 });
    o.greenBySquare.forEach((v, i) => {
      const x = 24 + labelW + i * (cell + gap);
      body += rect(x, y, cell, 44, { fill: C.green, opacity: 0.08 + 0.92 * (v / max), rx: 3 });
      body += text(x + cell / 2 - 14, y + 28, o.word[i], { size: 13, weight: 700, mono: true, anchor: 'middle', opacity: 0.55 });
      // "<1%" rather than a rounded 0%: ADIEU's U has landed, just twice.
      const label = v > 0 && v < 0.005 ? '<1%' : `${Math.round(v * 100)}%`;
      body += text(x + cell / 2 + 10, y + 28, label, { size: 13, weight: 600, anchor: 'middle', fill: v / max > 0.55 ? '#ffffff' : 'currentColor', opacity: 0.9 });
    });
  });
  return svg({
    w, h,
    title: 'How often each square turns green, by opener',
    desc: `Heat map of how often each of the five squares turns green on the first row for six openers: ${openerData.map((o) => `${o.word} ${o.greenBySquare.map((v) => `${Math.round(v * 100)}%`).join(', ')}`).join('; ')}.`,
    body,
  });
}

const charts = [
  ['wordle-answer-database-cover.svg', coverPoolDepletion()],
  ['pool-burndown.svg', chartPoolBurndown()],
  ['repeat-timeline.svg', chartRepeatTimeline()],
  ['repeats-by-year.svg', chartRepeatsByYear()],
  ['wordle-plural-answers-cover.svg', coverPluralTrap()],
  ['plural-funnel.svg', chartPluralFunnel()],
  ['ending-letters.svg', chartEndingLetters()],
  ['first-vs-last-letter.svg', chartFirstVsLast()],
  ['wordle-words-that-rhyme-cover.svg', coverRhymes()],
  ['rhyme-set-sizes.svg', chartRhymeSetSizes()],
  ['eye-rhymes.svg', chartEyeRhymes()],
  ['one-sound-many-spellings.svg', chartOneSoundManySpellings()],
  ['wordle-homophones-cover.svg', coverHomophones()],
  ['homophone-timeline.svg', chartHomophoneTimeline()],
  ['guess-the-twin.svg', chartGuessTheTwin()],
  ['homophone-squares.svg', chartHomophoneSquares()],
  ['wordle-silent-letters-cover.svg', coverSilent()],
  ['silent-letter-families.svg', chartSilentFamilies()],
  ['silent-first-letters.svg', chartSilentStart()],
  ['sound-counts.svg', chartSoundCounts()],
  ['wordle-share-grid-cover.svg', coverShareGrid()],
  ['opener-outcomes.svg', chartOpenerOutcomes()],
  ['top-first-rows.svg', chartTopRows()],
  ['green-squares.svg', chartGreenSquares()],
];

let bytes = 0;
for (const [name, content] of charts) {
  writeFileSync(join(OUT, name), content);
  bytes += content.length;
  console.log(`  ${name.padEnd(38)} ${(content.length / 1024).toFixed(1)} KB`);
}
console.log(`\nWrote ${charts.length} charts, ${(bytes / 1024).toFixed(1)} KB total, from ${ANSWERS.length} archived answers (through #${LATEST.n}, ${LATEST.d}).`);
