// Strip blocked words from the answer pools.
//
// Answer pools are the words the game can pick as a solution, so anything in
// ANSWER_BLOCKED has to go. valid-guesses is deliberately left alone — a player
// who types a rude word still has it accepted, the game just never chooses one.
//
// Idempotent: re-running after a pool is regenerated is safe and cheap.
//
// Run:  node scripts/apply-blocklist.mjs [--dry]

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ANSWER_BLOCKED, DISPLAY_BLOCKED } from './_blocklist.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const dry = process.argv.includes('--dry');

const POOLS = [
  'answers.json', 'answers-4.json', 'answers-6.json', 'answers-7.json', 'answers-8.json',
  'answers-9.json', 'answers-10.json', 'answers-11.json', 'answers-3.json',
];

let totalRemoved = 0;
for (const file of POOLS) {
  const path = join(ROOT, 'src/data', file);
  const words = JSON.parse(readFileSync(path, 'utf8'));
  const kept = words.filter((w) => !ANSWER_BLOCKED.has(String(w).toUpperCase()));
  const removed = words.filter((w) => ANSWER_BLOCKED.has(String(w).toUpperCase()));

  if (!removed.length) {
    console.log(`  ${file.padEnd(18)} ${words.length} words — already clean`);
    continue;
  }
  totalRemoved += removed.length;
  console.log(
    `  ${file.padEnd(18)} ${words.length} → ${kept.length}  (-${removed.length}: ${removed.join(', ')})`
  );
  if (!dry) {
    // These pools are stored as a single compact line with no trailing newline.
    // Preserve that exactly, so the diff is the removed words and nothing else.
    const raw = readFileSync(path, 'utf8');
    const trailing = raw.endsWith('\n') ? '\n' : '';
    writeFileSync(path, JSON.stringify(kept) + trailing);
  }
}

console.log(
  `\n${dry ? '[dry run] would remove' : 'Removed'} ${totalRemoved} answer(s). ` +
    `Blocklist: ${DISPLAY_BLOCKED.size} display-blocked, ${ANSWER_BLOCKED.size} answer-blocked.`
);
if (!dry && totalRemoved) {
  console.log('Now re-run the word-list generators so the lists pick up the change:');
  console.log('  node scripts/generate-wordlist-data.mjs');
  console.log('  node scripts/generate-wordlist-combo.mjs');
  console.log('  node scripts/generate-wordlist-pair.mjs');
}
