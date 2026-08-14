// Guards the thing that got the site flagged: template sameness across the
// programmatic clusters. Before the narrative layer, any two pair pages shared
// ~91% of their sentences and Google indexed 4 URLs out of 669. These bounds
// are deliberately looser than current numbers so ordinary copy edits pass,
// but they fail loudly if someone reintroduces a fixed essay with slots.

import { describe, expect, it } from 'vitest';
import { ALL_COMBO_DATA, ALL_PAIR_DATA } from './wordlist';
import { buildComboNarrative, buildPairNarrative, matchHistory } from './wordlist-narrative';

/** Reader/Google view: numbers and dates normalised, real words kept. */
const normReader = (s: string) =>
  s.replace(/\b\d{4}-\d{2}-\d{2}\b/g, '#').replace(/\b\d[\d,]*\b/g, '#').toLowerCase();

/** Skeleton view: word examples collapsed too — pure sentence shape. */
const normSkeleton = (s: string) =>
  normReader(s)
    .replace(/\b[a-z]{4,5}\b(?=,|\s—|\s\(|\))/g, '#w')
    .replace(/\b[a-z]\b/g, '#');

const sentences = (blocks: string[], norm: (s: string) => string) =>
  blocks
    .join(' ')
    .split(/(?<=[.!?])\s+/)
    .map(norm)
    .filter((s) => s.split(' ').length >= 6);

function overlapStats(all: string[][], norm: (s: string) => string) {
  const sets = all.map((b) => sentences(b, norm));
  let total = 0;
  let pairs = 0;
  let worst = 0;
  for (let i = 0; i < sets.length; i++) {
    const a = sets[i]!;
    for (let j = i + 1; j < sets.length; j++) {
      const b = new Set(sets[j]!);
      const r = a.filter((s) => b.has(s)).length / a.length;
      total += r;
      pairs++;
      if (r > worst) worst = r;
    }
  }
  return { mean: total / pairs, worst, pairs };
}

describe('pair cluster narrative', () => {
  const all = ALL_PAIR_DATA.map((d) => buildPairNarrative(d, ALL_PAIR_DATA).blocks);

  it('covers every pair page', () => {
    expect(all.length).toBe(ALL_PAIR_DATA.length);
    expect(all.every((b) => b.length >= 3)).toBe(true);
  });

  it('keeps reader-visible overlap low', () => {
    const { mean, worst } = overlapStats(all, normReader);
    expect(mean).toBeLessThan(0.2);
    expect(worst).toBeLessThan(0.8);
  });

  it('keeps sentence-skeleton overlap bounded', () => {
    const { mean } = overlapStats(all, normSkeleton);
    expect(mean).toBeLessThan(0.3);
  });

  it('never emits an unresolved template slot or broken plural', () => {
    for (const blocks of all) {
      const text = blocks.join(' ');
      expect(text).not.toMatch(/\$\{|undefined|NaN|\[object/);
      expect(text).not.toMatch(/\b1 (words|candidates|appearances|answers)\b/);
    }
  });
});

describe('combo cluster narrative', () => {
  const all = ALL_COMBO_DATA.map((d) => buildComboNarrative(d, ALL_COMBO_DATA).blocks);

  it('covers every combo page', () => {
    expect(all.length).toBe(ALL_COMBO_DATA.length);
    expect(all.every((b) => b.length >= 3)).toBe(true);
  });

  it('keeps reader-visible overlap low', () => {
    const { mean, worst } = overlapStats(all, normReader);
    expect(mean).toBeLessThan(0.2);
    expect(worst).toBeLessThan(0.8);
  });

  it('never emits an unresolved template slot or broken plural', () => {
    for (const blocks of all) {
      const text = blocks.join(' ');
      expect(text).not.toMatch(/\$\{|undefined|NaN|\[object/);
      expect(text).not.toMatch(/\b1 (words|candidates|appearances|answers)\b/);
    }
  });
});

describe('answer archive matching', () => {
  it('finds real history for the overwhelming majority of pairs', () => {
    const withHistory = ALL_PAIR_DATA.filter((d) => matchHistory(d.words).hits.length > 0);
    expect(withHistory.length / ALL_PAIR_DATA.length).toBeGreaterThan(0.95);
  });

  it('orders hits newest first and never marks a used word as unused', () => {
    for (const d of ALL_PAIR_DATA.slice(0, 40)) {
      const { hits, unused } = matchHistory(d.words);
      for (let i = 1; i < hits.length; i++) expect(hits[i - 1]!.n).toBeGreaterThan(hits[i]!.n);
      const used = new Set(hits.map((h) => h.w.toUpperCase()));
      expect(unused.some((w) => used.has(w.toUpperCase()))).toBe(false);
    }
  });
});
