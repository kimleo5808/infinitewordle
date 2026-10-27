// Generate pronunciation data for every word in the Wordle answer pool: its
// rhyme key (rhymes.json) and its full pronunciation (pronunciations.json,
// which is how homophones are found).
//
// Rhymes are about sound, not spelling — BOUGH, COUGH, DOUGH and ROUGH share
// four letters and four different endings. So this goes through a
// pronouncing dictionary rather than comparing letters: the CMU Pronouncing
// Dictionary (cmudict), which gives ARPAbet phonemes with stress marks.
//
// Rhyme key = the phonemes from the word's last primary-stressed vowel to the
// end, stress marks dropped (the standard definition of a perfect rhyme).
// Words with no primary stress fall back to the last secondary-stressed vowel,
// then to the last vowel. Two words rhyme exactly when their keys match.
//
// The first pronunciation listed is the canonical one. Words whose OTHER
// pronunciations give a different key (WOUND, the injury vs the past tense of
// wind) are recorded under `alt` so pages can say so rather than guess.
//
// The pool is static, so the output is committed and the build never touches
// the network. Which rhymes have been answers is worked out at build time from
// the live archive (src/lib/blog-stats.ts).
//
// Source is downloaded once and cached under scripts/.cache/.
//
// Run:  node scripts/generate-pronunciations.mjs
// Output: src/data/rhymes.json, src/data/pronunciations.json

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CACHE = join(__dirname, '.cache');

const SOURCE = {
  url: 'https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict',
  file: join(CACHE, 'cmudict.dict'),
};

async function ensureSource({ url, file }) {
  if (existsSync(file)) return readFileSync(file, 'utf8');
  if (!existsSync(CACHE)) mkdirSync(CACHE, { recursive: true });
  console.log(`Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`);
  const data = await res.text();
  writeFileSync(file, data, 'utf8');
  return data;
}

/** Phonemes from the last primary-stressed vowel to the end, stress dropped. */
function rhymeKey(phones) {
  let i = phones.findLastIndex((p) => p.endsWith('1'));
  if (i < 0) i = phones.findLastIndex((p) => p.endsWith('2'));
  if (i < 0) i = phones.findLastIndex((p) => /\d$/.test(p));
  return phones
    .slice(Math.max(i, 0))
    .map((p) => p.replace(/\d/, ''))
    .join(' ');
}

const dict = await ensureSource(SOURCE);

// word -> pronunciations, in dictionary order. Lines look like
//   wound W UW1 N D
//   wound(2) W AW1 N D
// sometimes with a trailing "# comment".
const prons = new Map();
for (const line of dict.split(/\r?\n/)) {
  const m = line.match(/^([a-z']+)(?:\(\d+\))?\s+([^#]+)/);
  if (!m) continue;
  const word = m[1].toUpperCase();
  if (!prons.has(word)) prons.set(word, []);
  prons.get(word).push(m[2].trim().split(/\s+/));
}

const POOL = JSON.parse(readFileSync(join(ROOT, 'src/data/answers.json'), 'utf8')).map((w) =>
  w.toUpperCase()
);

const keys = {};
const alt = {};
const full = {};
const missing = [];
for (const w of [...POOL].sort()) {
  const list = prons.get(w);
  if (!list) {
    missing.push(w);
    continue;
  }
  keys[w] = rhymeKey(list[0]);
  // First-listed pronunciation only, stress dropped. Matching on any listed
  // variant would pair FREED with FRIED through one odd cmudict entry.
  full[w] = list[0].map((p) => p.replace(/\d/, '')).join(' ');
  const others = [...new Set(list.slice(1).map(rhymeKey))].filter((k) => k !== keys[w]);
  if (others.length) alt[w] = others;
}

const out = {
  source: 'CMU Pronouncing Dictionary, https://github.com/cmusphinx/cmudict',
  license:
    'Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved. ' +
    'Derived from cmudict under its BSD-style license; see the source repository for the full text.',
  method:
    'Rhyme key = phonemes from the last primary-stressed vowel to the end, stress marks dropped, ' +
    'from the first listed pronunciation. Words sharing a key are perfect rhymes.',
  keys,
  alt,
  missing,
};

writeFileSync(join(ROOT, 'src/data/rhymes.json'), JSON.stringify(out, null, 0) + '\n');
console.log(
  `Wrote src/data/rhymes.json — ${Object.keys(keys).length} of ${POOL.length} pool words keyed, ` +
    `${Object.keys(alt).length} with an alternate rhyme, ${missing.length} not in cmudict.`
);

writeFileSync(
  join(ROOT, 'src/data/pronunciations.json'),
  JSON.stringify(
    {
      source: out.source,
      license: out.license,
      method:
        'First listed pronunciation, ARPAbet phonemes with stress marks dropped. ' +
        'Words with identical strings are homophones.',
      prons: full,
    },
    null,
    0
  ) + '\n'
);
console.log(`Wrote src/data/pronunciations.json — ${Object.keys(full).length} pronunciations.`);
