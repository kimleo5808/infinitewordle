import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { STATS, fillStats } from './blog-stats';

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
