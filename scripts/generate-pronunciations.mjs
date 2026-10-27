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
const variants = {};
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
  const distinct = [...new Set(list.map((p) => p.map((x) => x.replace(/\d/, '')).join(' ')))];
  full[w] = distinct[0];
  // Other ways the word is said (CLOSE with an S or a Z), kept apart so
  // homophones still match on the first pronunciation only.
  if (distinct.length > 1) variants[w] = distinct.slice(1);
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
        'Words with identical strings are homophones. `variants` holds any other ' +
        'distinct pronunciations cmudict lists.',
      prons: full,
      variants,
    },
    null,
    0
  ) + '\n'
);
console.log(
  `Wrote src/data/pronunciations.json — ${Object.keys(full).length} pronunciations, ` +
    `${Object.keys(variants).length} words with more than one.`
);

// ---------------------------------------------------------------------------
// Silent letters. Each rule names a spelling pattern AND checks the phonemes,
// so a word only counts when the dictionary confirms the letter is silent.
// Defined here, once, so the blog figures (src/lib/blog-stats.ts) and the
// charts (generate-blog-charts.mjs) can't drift apart.
//
// Positional rules rather than "the letter is in the word but not in the
// sound": KNACK has a silent K and a spoken one (the CK), and a whole-word
// check would miss it. Final silent E and vowel teams are left out — every
// other word has one, which says nothing.
// ---------------------------------------------------------------------------
const hasPhone = (ph, ...ps) => ps.some((p) => ph.includes(p));
const SILENT_RULES = [
  { letter: 'W', pattern: 'W before R, or in WHO- and SWO-', test: (w, ph) =>
      (w.startsWith('WR') && ph[0] === 'R') ||
      (w.startsWith('WHO') && ph[0] === 'HH') ||
      (w.startsWith('SWO') && ph[1] !== 'W') },
  { letter: 'GH', pattern: 'GH with no sound of its own', test: (w, ph) =>
      w.includes('GH') && !w.startsWith('GH') && !hasPhone(ph, 'F', 'G') },
  { letter: 'K', pattern: 'K before N', test: (w, ph) => w.startsWith('KN') && ph[0] === 'N' },
  { letter: 'U', pattern: 'U after G or B', test: (w, ph) =>
      (/^GU[AEIY]/.test(w) && ph[1] !== 'W') ||
      (/GUE$/.test(w) && ph.at(-1) === 'G') ||
      (/BUI/.test(w) && !hasPhone(ph, 'UW', 'W')) },
  { letter: 'B', pattern: 'B after M, or before T', test: (w, ph) =>
      (w.endsWith('MB') && ph.at(-1) === 'M') || (w.includes('BT') && !hasPhone(ph, 'B')) },
  { letter: 'L', pattern: 'L before K, M, F or V, and in -OULD', test: (w, ph) =>
      /AL[KMFV]|OLK|OULD/.test(w) && !hasPhone(ph, 'L') },
  { letter: 'H', pattern: 'H at the start, or after R or G', test: (w, ph) =>
      (w.startsWith('H') && ph[0] !== 'HH') ||
      (w.startsWith('RH') && ph[0] === 'R') ||
      (w.startsWith('GH') && ph[0] === 'G') },
  { letter: 'G', pattern: 'G before N', test: (w, ph) =>
      (w.startsWith('GN') && ph[0] === 'N') ||
      (w.endsWith('GN') && ph.at(-1) === 'N' && !hasPhone(ph, 'G')) },
  // TI before a vowel is a changed sound (RATIO's "sh"), not a silent T.
  { letter: 'T', pattern: 'T at the end of French loanwords', test: (w, ph) =>
      /T/.test(w.replace(/TH|TCH|TI(?=[AEOU])/g, '')) && !hasPhone(ph, 'T') },
  { letter: 'C', pattern: 'C after S', test: (w, ph) =>
      /^SC[EIY]/.test(w) && ph[0] === 'S' && ph[1] !== 'K' },
  { letter: 'S', pattern: 'S before L', test: (w, ph) =>
      /S/.test(w.replace(/SH/g, '')) && !hasPhone(ph, 'S', 'Z', 'SH', 'ZH') },
  { letter: 'P', pattern: 'P before S', test: (w, ph) => w.startsWith('PS') && ph[0] === 'S' },
];

// A letter counts as silent only if it is silent in every pronunciation the
// dictionary lists. That keeps out OFTEN, whose T many people say, and SEGUE,
// whose first cmudict entry drops the "way".
const allPhones = (w) => [full[w], ...(variants[w] ?? [])].map((p) => p.split(' '));
const families = SILENT_RULES.map(({ letter, pattern, test }) => ({
  letter,
  pattern,
  words: Object.keys(full).filter((w) => allPhones(w).every((ph) => test(w, ph))).sort(),
}))
  .filter((f) => f.words.length > 0)
  .sort((a, b) => b.words.length - a.words.length);

// Words whose first letter is silent: the first sound you hear is not the
// letter in square 1.
const silentStart = [...new Set(families.flatMap((f) => f.words))]
  .filter((w) => {
    const ph = full[w].split(' ');
    return (
      /^(KN|WR|GN|PS|RH|GH)/.test(w) ||
      (w.startsWith('WHO') && ph[0] === 'HH') ||
      (w.startsWith('H') && ph[0] !== 'HH')
    );
  })
  .sort();

writeFileSync(
  join(ROOT, 'src/data/silent-letters.json'),
  JSON.stringify(
    {
      method:
        'Pattern rules checked against every cmudict pronunciation: a letter is silent only ' +
        'if no listed pronunciation sounds it.',
      families,
      silentStart,
    },
    null,
    0
  ) + '\n'
);
console.log(
  `Wrote src/data/silent-letters.json — ${families.length} families, ` +
    `${new Set(families.flatMap((f) => f.words)).size} words, ${silentStart.length} with a silent first letter.`
);
