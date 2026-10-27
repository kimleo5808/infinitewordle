// Figures and charts for the word search pages, measured on the real
// generator (src/lib/wordsearch.ts, loaded through Node's type stripping).
//
// Three measurements, all about the grids themselves — not about players:
//   1. Scanning cost: how many cells hold a word's first letter versus its
//      rarest letter. The gap is why "hunt the rarest letter" works.
//   2. What the duplicate check prevents: the share of grids that, filled at
//      random and left unchecked, would show some hidden word twice.
//   3. Christmas false starts: per word, how many adjacent letter pairs in a
//      hard grid match its first two letters without being the word.
//
// Not part of prebuild: the numbers only move when the generator or the
// theme lists change.
//
// Run:  node scripts/generate-wordsearch-stats.mjs
// Out:  src/data/wordsearch-stats.json
//       public/charts/ws-*.svg (desktop + -mobile)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, DESKTOP_W, MOBILE_W, sizeOf, svg, text, rect, circle, line } from './_svg.mjs';
import {
  ALL_DIRECTIONS,
  LEVELS,
  LEVEL_ORDER,
  countOccurrences,
  generatePuzzle,
} from '../src/lib/wordsearch.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const themes = JSON.parse(readFileSync(join(ROOT, 'src/data/wordsearch-themes.json'), 'utf8'));

const SEEDS_PER_THEME = 400; // × 10 general themes = 4,000 grids per level
const CHRISTMAS_SEEDS = 2000; // × 6 Christmas themes = 12,000 hard grids
const MIN_SAMPLES = 200;

const letterCounts = (grid) => {
  const counts = Object.create(null);
  for (const row of grid) for (const ch of row) counts[ch] = (counts[ch] ?? 0) + 1;
  return counts;
};

// --- 1 + 2: general themes, every level ---
const levels = {};
for (const level of LEVEL_ORDER) {
  let grids = 0;
  let firstSum = 0;
  let rareSum = 0;
  let placed = 0;
  let uncheckedWithDup = 0;
  let checkedWithDup = 0;
  const dupWords = {};
  for (const theme of themes.general) {
    for (let seed = 1; seed <= SEEDS_PER_THEME; seed++) {
      const p = generatePuzzle(theme.words, level, seed, theme.id);
      const counts = letterCounts(p.grid);
      for (const pl of p.placements) {
        firstSum += counts[pl.word[0]];
        rareSum += Math.min(...[...new Set(pl.word)].map((ch) => counts[ch]));
        placed++;
      }
      if (p.placements.some((pl) => countOccurrences(p.grid, pl.word) !== 1)) checkedWithDup++;

      const raw = generatePuzzle(theme.words, level, seed, theme.id, { check: false });
      let dup = false;
      for (const pl of raw.placements) {
        if (countOccurrences(raw.grid, pl.word) > 1) {
          dup = true;
          dupWords[pl.word] = (dupWords[pl.word] ?? 0) + 1;
        }
      }
      if (dup) uncheckedWithDup++;
      grids++;
    }
  }
  const first = firstSum / placed;
  const rare = rareSum / placed;
  levels[level] = {
    size: LEVELS[level].size,
    words: LEVELS[level].words,
    directions: LEVELS[level].directions.length,
    grids,
    firstLetterCells: +first.toFixed(1),
    rarestLetterCells: +rare.toFixed(1),
    scanCutPct: Math.round((1 - rare / first) * 100),
    uncheckedDuplicatePct: +((uncheckedWithDup / grids) * 100).toFixed(1),
    checkedDuplicates: checkedWithDup,
    topDuplicates: Object.entries(dupWords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word),
  };
  console.log(
    `${level}: ${grids} grids, first ${first.toFixed(1)} vs rarest ${rare.toFixed(1)}, ` +
      `unchecked duplicates ${levels[level].uncheckedDuplicatePct}% (${levels[level].topDuplicates.join(', ')}), ` +
      `checked ${checkedWithDup}`
  );
}

// --- 3: Christmas false starts, hard grids ---
function falseStarts(grid, pl) {
  const size = grid.length;
  let n = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] !== pl.word[0]) continue;
      for (const [dr, dc] of ALL_DIRECTIONS) {
        const r1 = r + dr;
        const c1 = c + dc;
        if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;
        if (grid[r1][c1] !== pl.word[1]) continue;
        if (r === pl.row && c === pl.col && dr === pl.dr && dc === pl.dc) continue;
        n++;
      }
    }
  }
  return n;
}

const fs = {};
const byTheme = [];
let christmasGrids = 0;
for (const theme of themes.christmas) {
  let themeSum = 0;
  let themeN = 0;
  for (let seed = 1; seed <= CHRISTMAS_SEEDS; seed++) {
    const p = generatePuzzle(theme.words, 'hard', seed, theme.id);
    christmasGrids++;
    for (const pl of p.placements) {
      const n = falseStarts(p.grid, pl);
      const d = (fs[pl.word] ??= { sum: 0, n: 0 });
      d.sum += n;
      d.n++;
      themeSum += n;
      themeN++;
    }
  }
  byTheme.push({ id: theme.id, name: theme.name, falseStarts: +(themeSum / themeN).toFixed(1) });
}
byTheme.sort((a, b) => b.falseStarts - a.falseStarts);
const ranked = Object.entries(fs)
  .filter(([, d]) => d.n >= MIN_SAMPLES)
  .map(([word, d]) => ({ word, falseStarts: +(d.sum / d.n).toFixed(1) }))
  .sort((a, b) => b.falseStarts - a.falseStarts || a.word.localeCompare(b.word));
const unique = (list) => new Set(list.flatMap((t) => t.words)).size;

const out = {
  generatedAt: new Date().toISOString(),
  gridsPerLevel: levels.easy.grids,
  gridsTotal: LEVEL_ORDER.reduce((s, l) => s + levels[l].grids, 0),
  levels,
  general: { themes: themes.general.length, words: unique(themes.general) },
  christmas: {
    themeCount: themes.christmas.length,
    words: unique(themes.christmas),
    grids: christmasGrids,
    ranked: ranked.length,
    hardest: ranked.slice(0, 8),
    easiest: ranked.slice(-8).reverse(),
    // Average false starts per hidden word, hardest theme first.
    themes: byTheme,
  },
};
console.log(
  `christmas: ${christmasGrids} hard grids; hardest ${out.christmas.hardest.map((w) => `${w.word} ${w.falseStarts}`).join(', ')}; ` +
    `easiest ${out.christmas.easiest.map((w) => `${w.word} ${w.falseStarts}`).join(', ')}`
);

// ===========================================================================
// Charts
// ===========================================================================
const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const fmt = (n) => n.toLocaleString('en-US');

// --- B1. Cells to check: first letter vs rarest letter ---
function chartRareLetter({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const labelW = narrow ? 0 : 120;
  const x0 = pad + labelW;
  const valueW = narrow ? 70 : 84;
  const iw = w - x0 - pad - valueW;
  const barH = narrow ? 14 : 16;
  const max = Math.max(...LEVEL_ORDER.map((l) => levels[l].firstLetterCells));
  let y = narrow ? 82 : 92;
  let body = '';
  for (const l of LEVEL_ORDER) {
    const L = levels[l];
    const label = `${LEVEL_LABEL[l]} · ${L.size}×${L.size}`;
    if (narrow) {
      body += text(pad, y, label, { size: 13, weight: 600 });
      y += 10;
    } else {
      body += text(pad, y + barH + 4, label, { size: 14, weight: 600 });
    }
    const bars = [
      [L.firstLetterCells, C.grey, 0.75, `${L.firstLetterCells.toFixed(1)} first`],
      [L.rarestLetterCells, C.green, 1, `${L.rarestLetterCells.toFixed(1)} rarest`],
    ];
    bars.forEach(([v, fill, opacity, valueLabel], i) => {
      const by = y + i * (barH + 6);
      body += rect(x0, by, iw * (v / max), barH, { fill, opacity, rx: 3 });
      body += text(x0 + iw * (v / max) + 8, by + barH - 3, valueLabel, { size: narrow ? 11 : 12, weight: 600, opacity: 0.85 });
    });
    y += 2 * (barH + 6) + (narrow ? 20 : 26);
  }
  const h = y + 8;
  const legendY = narrow ? 60 : 66;
  body =
    `
  ${text(pad, 26, 'Cells to check before you find the word', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Average cells holding the letter you scan for' : 'Average cells holding the letter you scan for, per hidden word', { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${rect(pad, legendY - 9, 10, 10, { fill: C.grey, opacity: 0.75, rx: 2 })}
  ${text(pad + 16, legendY, "Word's first letter", { size: 11, opacity: 0.7 })}
  ${rect(pad + (narrow ? 130 : 150), legendY - 9, 10, 10, { fill: C.green, rx: 2 })}
  ${text(pad + (narrow ? 146 : 166), legendY, "Word's rarest letter", { size: 11, opacity: 0.7 })}` +
    body +
    `
  ${text(pad, h - 12, `${fmt(out.gridsTotal)} generated grids · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`;
  return svg({
    w,
    h,
    title: 'Cells to check: first letter versus rarest letter',
    desc: `Paired bars per level: ${LEVEL_ORDER.map((l) => `${LEVEL_LABEL[l]} ${levels[l].firstLetterCells} cells for the first letter, ${levels[l].rarestLetterCells} for the rarest`).join('; ')}.`,
    body,
  });
}

// --- B2. Grids that would show a word twice without the check ---
function chartDuplicates({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const m = narrow ? { t: 62, l: 76, r: 56 } : { t: 70, l: 140, r: 84 };
  const barH = narrow ? 24 : 28;
  const gapY = narrow ? 12 : 16;
  const iw = w - m.l - m.r;
  const max = Math.max(...LEVEL_ORDER.map((l) => levels[l].uncheckedDuplicatePct)) * 1.15;
  let body = '';
  LEVEL_ORDER.forEach((l, i) => {
    const L = levels[l];
    const y = m.t + i * (barH + gapY);
    body += rect(m.l, y, iw, barH, { fill: 'currentColor', opacity: 0.07, rx: 4 });
    body += rect(m.l, y, iw * (L.uncheckedDuplicatePct / max), barH, { fill: C.yellow, opacity: 0.9, rx: 4 });
    // Phones drop the grid size so the label clears the bar.
    const label = narrow ? LEVEL_LABEL[l] : `${LEVEL_LABEL[l]} · ${L.size}×${L.size}`;
    body += text(pad, y + barH / 2 + 5, label, { size: narrow ? 12 : 14, weight: 600 });
    body += text(m.l + iw * (L.uncheckedDuplicatePct / max) + 8, y + barH / 2 + 5, `${L.uncheckedDuplicatePct.toFixed(1)}%`, { size: narrow ? 12 : 14, weight: 700 });
  });
  const noteY = m.t + LEVEL_ORDER.length * (barH + gapY) + 8;
  const checked = LEVEL_ORDER.reduce((s, l) => s + levels[l].checkedDuplicates, 0);
  const h = noteY + 40;
  return svg({
    w,
    h,
    title: 'Grids that would show a word twice without a check',
    desc: `Share of randomly filled grids in which a hidden word appears more than once: ${LEVEL_ORDER.map((l) => `${LEVEL_LABEL[l]} ${levels[l].uncheckedDuplicatePct}%`).join(', ')}. After the check, ${checked}.`,
    body: `
  ${text(pad, 26, narrow ? 'Grids hiding a word twice' : 'Grids that would hide a word twice', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Random fill, before our check' : 'Share of randomly filled grids, before our duplicate check', { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${rect(pad, noteY, 10, 10, { fill: C.green, rx: 2 })}
  ${text(pad + 16, noteY + 9, `After the check: ${checked} of ${fmt(out.gridsTotal)} grids`, { size: narrow ? 11 : 12, weight: 600 })}
  ${text(pad, h - 8, 'infinitewordle.net', { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

// --- C. Christmas false starts: hardest and easiest words ---
function chartFalseStarts({ w, narrow }) {
  const pad = narrow ? 12 : 24;
  const labelW = narrow ? 96 : 130;
  const x0 = pad + labelW;
  const valueW = narrow ? 36 : 48;
  const iw = w - x0 - pad - valueW;
  const rowH = narrow ? 20 : 22;
  const max = out.christmas.hardest[0].falseStarts;
  let y = narrow ? 66 : 72;
  let body = '';
  const group = (title, words, color) => {
    body += text(pad, y, title, { size: narrow ? 12 : 13, weight: 700, fill: color });
    y += 14;
    for (const { word, falseStarts } of words) {
      const cy = y + rowH / 2;
      const x = x0 + iw * (falseStarts / max);
      body += text(pad, cy + 4, word, { size: narrow ? 11 : 12, weight: 600, mono: true });
      body += line(x0, cy, x, cy, { stroke: color, sw: 2, opacity: 0.55 });
      body += circle(x, cy, narrow ? 4 : 5, { fill: color });
      body += text(x + 9, cy + 4, falseStarts.toFixed(1), { size: narrow ? 11 : 12, weight: 600, opacity: 0.85 });
      y += rowH;
    }
    y += 16;
  };
  group('Hardest to spot', out.christmas.hardest, C.holly);
  group('Easiest to spot', out.christmas.easiest, C.pine);
  const h = y + 10;
  return svg({
    w,
    h,
    title: 'False starts per Christmas word in a 15 by 15 grid',
    desc: `Average false starts per grid. Hardest: ${out.christmas.hardest.map((x) => `${x.word} ${x.falseStarts}`).join(', ')}. Easiest: ${out.christmas.easiest.map((x) => `${x.word} ${x.falseStarts}`).join(', ')}.`,
    body: `
  ${text(pad, 26, narrow ? 'False starts per word' : 'False starts per Christmas word', { size: narrow ? 14 : 16, weight: 600 })}
  ${text(pad, 44, narrow ? 'Letter pairs that look like the start of the word' : 'Letter pairs in a hard grid that look like the start of the word, but aren’t', { size: narrow ? 11 : 12, opacity: 0.55 })}
  ${body}
  ${text(pad, h - 12, `${fmt(christmasGrids)} hard grids · infinitewordle.net`, { size: narrow ? 10 : 11, opacity: 0.42 })}`,
  });
}

mkdirSync(join(ROOT, 'public/charts'), { recursive: true });
const files = {
  rareLetter: ['public/charts/ws-rare-letter.svg', chartRareLetter({ w: DESKTOP_W })],
  rareLetterMobile: ['public/charts/ws-rare-letter-mobile.svg', chartRareLetter({ w: MOBILE_W, narrow: true })],
  duplicates: ['public/charts/ws-duplicates.svg', chartDuplicates({ w: DESKTOP_W })],
  duplicatesMobile: ['public/charts/ws-duplicates-mobile.svg', chartDuplicates({ w: MOBILE_W, narrow: true })],
  falseStarts: ['public/charts/ws-christmas-false-starts.svg', chartFalseStarts({ w: DESKTOP_W })],
  falseStartsMobile: ['public/charts/ws-christmas-false-starts-mobile.svg', chartFalseStarts({ w: MOBILE_W, narrow: true })],
};
out.images = {};
for (const [key, [path, content]] of Object.entries(files)) {
  writeFileSync(join(ROOT, path), content);
  out.images[key] = { src: path.replace(/^public/, ''), ...sizeOf(content) };
  console.log(`Wrote ${path} (${(content.length / 1024).toFixed(1)} KB)`);
}

writeFileSync(join(ROOT, 'src/data/wordsearch-stats.json'), JSON.stringify(out, null, 2) + '\n');
console.log('Wrote src/data/wordsearch-stats.json');
