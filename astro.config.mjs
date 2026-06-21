// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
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
    sitemap({
      // No global `lastmod`: a single build-time date on every URL just tells
      // search engines "the whole site changed" on each deploy, which dilutes
      // the lastmod signal. We omit it (serialize returns no lastmod) and let
      // crawlers judge freshness. Priority/changefreq are tiered by page type.
      serialize(item) {
        const path = new URL(item.url).pathname;
        let priority = 0.6;
        let changefreq = 'monthly';
        if (path === '/') {
          priority = 1.0;
          changefreq = 'weekly';
        } else if (
          /^\/(unlimited|unblocked|games|wordle-solver|words|nerdle|dordle|quordle|octordle|sedecordle|[467]-letter-wordle)\/$/.test(
            path
          )
        ) {
          priority = 0.8;
          changefreq = 'weekly';
        } else if (/^\/5-letter-words-(starting-with|ending-in)-[a-z]\/$/.test(path)) {
          priority = 0.6;
          changefreq = 'monthly';
        } else if (path === '/how-to-play/' || path === '/about/') {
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
