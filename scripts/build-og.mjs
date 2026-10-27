// Render the site's PNG images from their source SVGs.
// PNG is more universally accepted than SVG by social platforms (OG image),
// Google (the logo in Organization/publisher schema), and iOS (home-screen
// icon — Safari ignores an SVG apple-touch-icon).
//
// Run:  node scripts/build-og.mjs
// Output: public/og-image.png, public/logo.png, public/apple-touch-icon.png,
//         public/og/*.png (per-page share images)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

function render(source, output, width) {
  const svg = readFileSync(join(ROOT, 'public', source), 'utf8');
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Georgia',
    },
  });
  const png = resvg.render().asPng();
  writeFileSync(join(ROOT, 'public', output), png);
  console.log(`Wrote public/${output} (${(png.length / 1024).toFixed(1)} KB)`);
}

render('og-image.svg', 'og-image.png', 1200);
// Square brand mark. 512px clears Google's 112px logo minimum with room.
// Keep its font-family free of -apple-system: resvg then skips the whole list
// and draws the W in the Georgia default.
render('apple-touch-icon.svg', 'logo.png', 512);
render('apple-touch-icon.svg', 'apple-touch-icon.png', 180);
render('og/8-letter-wordle.svg', 'og/8-letter-wordle.png', 1200);
render('og/9-letter-wordle.svg', 'og/9-letter-wordle.png', 1200);
render('og/10-letter-wordle.svg', 'og/10-letter-wordle.png', 1200);
render('og/11-letter-wordle.svg', 'og/11-letter-wordle.png', 1200);
render('og/3-letter-wordle.svg', 'og/3-letter-wordle.png', 1200);
render('og/custom-wordle.svg', 'og/custom-wordle.png', 1200);
render('og/timed-wordle.svg', 'og/timed-wordle.png', 1200);
render('og/word-search.svg', 'og/word-search.png', 1200);
render('og/christmas-word-search.svg', 'og/christmas-word-search.png', 1200);
