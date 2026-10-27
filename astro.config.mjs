// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://infinitewordle.net',
  trailingSlash: 'always',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    react(),
    mdx(),
    sitemap({
      // Global lastmod = build time. This lands on the sitemap *index* entry,
      // which is the signal Search Console uses to decide whether to re-download
      // the child sitemap — useful and accurate (the child really is rebuilt
      // each deploy). We then strip lastmod from each *URL* in serialize(), so
      // individual pages aren't all stamped "changed" on every deploy (a fake
      // per-page signal Google would just ignore). Priority/changefreq tiered.
      lastmod: new Date(),
      serialize(item) {
        const path = new URL(item.url).pathname;
        let priority = 0.6;
        let changefreq = 'monthly';
        if (path === '/') {
          priority = 1.0;
          changefreq = 'weekly';
        } else if (
          path === '/wordle-answer-today/' ||
          path === '/wordle-hint-today/' ||
          path === '/connections-answer-today/' ||
          path === '/connections-hint-today/'
        ) {
          // Daily-refreshed pages — signal high change frequency.
          priority = 0.9;
          changefreq = 'daily';
        } else if (
          /^\/(unlimited|unblocked|games|wordle-solver|words|wordle-answers|wordle-repeated-answers|best-wordle-starting-words|hardest-wordle-answers|connections|nerdle|dordle|quordle|octordle|sedecordle|(?:[346789]|1[01])-letter-wordle|custom-wordle|timed-wordle|word-search|word-search\/christmas)\/$/.test(
            path
          )
        ) {
          priority = 0.8;
          changefreq = 'weekly';
        } else if (
          /^\/5-letter-words-starting-with-[a-z]-and-ending-in-[a-z]\/$/.test(path) ||
          /^\/5-letter-words-with-[a-z]-and-[a-z]\/$/.test(path)
        ) {
          // Combination word-list clusters (start+end, two-letter) — long-tail.
          priority = 0.6;
          changefreq = 'monthly';
        } else if (/^\/5-letter-words-(starting-with|ending-in)-[a-z]\/$/.test(path)) {
          priority = 0.6;
          changefreq = 'monthly';
        } else if (path === '/blog/') {
          // Hub gains a new card whenever a post ships.
          priority = 0.7;
          changefreq = 'weekly';
        } else if (path.startsWith('/blog/')) {
          // Posts carry live figures recomputed from the answer archive on every
          // build, so they genuinely change — but not weekly.
          priority = 0.7;
          changefreq = 'monthly';
        } else if (
          path === '/how-to-play/' ||
          path === '/about/' ||
          path === '/contact/'
        ) {
          priority = 0.5;
          changefreq = 'monthly';
        } else if (path === '/privacy/' || path === '/terms/') {
          priority = 0.3;
          changefreq = 'yearly';
        }
        return { url: item.url, changefreq, priority };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
