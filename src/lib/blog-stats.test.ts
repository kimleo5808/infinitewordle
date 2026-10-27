import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  STATS,
  fillStats,
  HOMOPHONE_PAIRS,
  HOMOPHONE_CLASSIFIED,
  SILENT_FAMILIES,
  scoreGuess,
} from './blog-stats';

describe('fillStats', () => {
  it('fills placeholders with formatted live figures', () => {
    expect(fillStats('{{archiveSize}} puzzles')).toBe(
      `${STATS.archiveSize.toLocaleString('en-US')} puzzles`
    );
    expect(fillStats('{{ answersEndingSPct }}%')).toBe(`${STATS.answersEndingSPct}%`);
  });

  it('leaves text without placeholders alone', () => {
    expect(fillStats('CIGAR on February 2, 2026')).toBe('CIGAR on February 2, 2026');
  });

  it('throws on an unknown key instead of shipping it', () => {
    expect(() => fillStats('{{archivSize}} puzzles')).toThrow(/archivSize/);
  });
});

describe('blog post frontmatter', () => {
  const dir = join(__dirname, '../content/blog');
  const posts = readdirSync(dir).filter((f) => /\.mdx?$/.test(f));

  it.each(posts)('%s has only known placeholders', (file) => {
    const frontmatter = readFileSync(join(dir, file), 'utf8').split(/^---$/m)[1]!;
    const filled = fillStats(frontmatter);
    expect(filled).not.toMatch(/\{\{|\}\}/);
  });
});

describe('homophones', () => {
  it('matches every hand-classified accent and variant pair to a real pair', () => {
    const classified = HOMOPHONE_PAIRS.filter((p) => p.kind !== 'universal').length;
    expect(classified).toBe(HOMOPHONE_CLASSIFIED);
  });

  it('pairs words that share a first pronunciation, not just any variant', () => {
    const ids = HOMOPHONE_PAIRS.map((p) => p.words.join('/'));
    expect(ids).toContain('BRAKE/BREAK');
    expect(ids).not.toContain('FREED/FRIED');
  });
});

describe('silent letters', () => {
  const inFamily = (letter: string, w: string) =>
    SILENT_FAMILIES.find((f) => f.letter === letter)?.words.includes(w) ?? false;

  it('finds silent letters the dictionary confirms', () => {
    expect(inFamily('K', 'KNACK')).toBe(true); // silent K beside a spoken CK
    expect(inFamily('W', 'SWORD')).toBe(true);
    expect(inFamily('U', 'GUIDE')).toBe(true);
    expect(inFamily('H', 'GHOST')).toBe(true);
  });

  it('leaves out letters that are said, or changed rather than dropped', () => {
    const all = new Set(SILENT_FAMILIES.flatMap((f) => f.words));
    // ARGUE's U is "yoo"; SEGUE's is the "w" in "seg-way"; RATIO's T is "sh";
    // many people say OFTEN's T; ROUGH's GH is an F.
    for (const w of ['ARGUE', 'SEGUE', 'RATIO', 'OFTEN', 'ROUGH']) expect(all.has(w)).toBe(false);
  });
});

describe('scoreGuess', () => {
  it('scores greens, yellows and greys the way Wordle does', () => {
    expect(scoreGuess('BRAKE', 'BREAK')).toEqual([2, 2, 1, 1, 1]);
    expect(scoreGuess('WRITE', 'RIGHT')).toEqual([0, 1, 1, 1, 0]);
  });

  it("doesn't hand out more yellows than the answer has copies", () => {
    // CREPE has two Es: one is green in square 3, so SPEED's second E gets the
    // only yellow left and its D and S go grey.
    expect(scoreGuess('SPEED', 'CREPE')).toEqual([0, 1, 2, 1, 0]);
  });
});
