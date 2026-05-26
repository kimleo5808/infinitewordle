// Render the Open Graph image (PNG) from the source SVG.
// PNG is more universally accepted by social platforms than SVG.
//
// Run:  node scripts/build-og.mjs
// Output: public/og-image.png

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const svg = readFileSync(join(ROOT, 'public/og-image.svg'), 'utf8');

const resvg = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1200 },
  font: {
    loadSystemFonts: true,
    defaultFontFamily: 'Georgia',
  },
});

const png = resvg.render().asPng();
writeFileSync(join(ROOT, 'public/og-image.png'), png);

const sizeKb = (png.length / 1024).toFixed(1);
console.log(`Wrote public/og-image.png (${sizeKb} KB)`);
