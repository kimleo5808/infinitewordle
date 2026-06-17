// Generate the Nerdle equation answer pool + frequency stats.
//
// A classic Nerdle answer is an 8-character equation "LHS=RHS" where:
//   - chars are digits 0-9 and operators + - * /, plus exactly one =
//   - LHS evaluates (PEMDAS, integer-only, exact division) to RHS
//   - numbers have no leading zeros; the result is a non-negative integer
//
// We enumerate every valid LHS of length 3-6, compute its value, and keep it
// when LHS + '=' + value is exactly 8 chars. Then we sample an answer pool and
// compute digit / operator / '=' position frequencies for the page's data block.
//
// Run:  node scripts/generate-nerdle.mjs
// Output: src/data/nerdle-answers.json, src/data/nerdle-stats.json

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const DIGITS = '0123456789'.split('');
const OPS = ['+', '-', '*', '/'];
const TOTAL = 8;

const isOp = (c) => c === '+' || c === '-' || c === '*' || c === '/';

/** Tokenize a LHS expression; return tokens or null if structurally invalid. */
function tokenize(expr) {
  const tokens = [];
  let num = '';
  for (const ch of expr) {
    if (isOp(ch)) {
      if (num === '') return null; // leading op or op after op
      tokens.push(num);
      tokens.push(ch);
      num = '';
    } else {
      num += ch;
    }
  }
  if (num === '') return null; // trailing op
  tokens.push(num);
  // no leading zeros (single 0 is fine)
  for (const t of tokens) {
    if (!isOp(t) && t.length > 1 && t[0] === '0') return null;
  }
  return tokens;
}

/** Evaluate tokenized LHS with PEMDAS + exact integer division. null if invalid. */
function evaluate(tokens) {
  // pass 1: * and /
  const stack = [Number(tokens[0])];
  const ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const n = Number(tokens[i + 1]);
    if (op === '*') stack[stack.length - 1] *= n;
    else if (op === '/') {
      const a = stack[stack.length - 1];
      if (n === 0 || a % n !== 0) return null; // div by zero / non-integer
      stack[stack.length - 1] = a / n;
    } else {
      ops.push(op);
      stack.push(n);
    }
  }
  // pass 2: + and -
  let val = stack[0];
  for (let i = 0; i < ops.length; i++) {
    val = ops[i] === '+' ? val + stack[i + 1] : val - stack[i + 1];
  }
  return val;
}

/** Full validation + value for a LHS string. */
function evalLhs(expr) {
  const tokens = tokenize(expr);
  if (!tokens) return null;
  return evaluate(tokens);
}

// --- Enumerate valid LHS strings (length 3-6) via pruned recursion ---
const equations = [];
const MAX_LHS = 6;

function recurse(prefix) {
  const len = prefix.length;
  // try to close out at this length
  if (len >= 3 && !isOp(prefix[len - 1])) {
    const val = evalLhs(prefix);
    if (val !== null && val >= 0) {
      const rhs = String(val);
      if (len + 1 + rhs.length === TOTAL) {
        equations.push(`${prefix}=${rhs}`);
      }
    }
  }
  if (len >= MAX_LHS) return;
  const lastOp = len === 0 || isOp(prefix[len - 1]);
  // next char: digits always allowed; operators only after a digit
  for (const d of DIGITS) recurse(prefix + d);
  if (!lastOp) for (const o of OPS) recurse(prefix + o);
}

const t0 = Date.now();
recurse('');
const allRaw = [...new Set(equations)];

// Quality filter for the ANSWER pool: drop trivial equations with a zero
// operand on the left side (e.g. "0+0*10=0", "5*0+3=3") — real Nerdle answers
// avoid these. Guess validation (in the app) still accepts any valid equation.
function isQualityAnswer(eq) {
  const lhs = eq.slice(0, eq.indexOf('='));
  const tokens = tokenize(lhs);
  if (!tokens) return false;
  for (const t of tokens) {
    if (!isOp(t) && Number(t) === 0) return false; // no zero operand on LHS
  }
  return true;
}
const all = allRaw.filter(isQualityAnswer);
console.log(
  `Valid equations: ${allRaw.length} raw, ${all.length} after quality filter (${((Date.now() - t0) / 1000).toFixed(1)}s)`
);

// --- Frequency stats over the full valid set ---
const digitCount = Object.fromEntries(DIGITS.map((d) => [d, 0]));
const opCount = { '+': 0, '-': 0, '*': 0, '/': 0 };
const eqPos = Array(TOTAL).fill(0);
let totalChars = 0;
for (const eq of all) {
  for (let i = 0; i < eq.length; i++) {
    const c = eq[i];
    totalChars++;
    if (c >= '0' && c <= '9') digitCount[c]++;
    else if (isOp(c)) opCount[c]++;
    else if (c === '=') eqPos[i]++;
  }
}
const digitFreq = DIGITS.map((d) => ({
  digit: d,
  pct: +((digitCount[d] / all.length) * 100).toFixed(1),
})).sort((a, b) => b.pct - a.pct);
const opFreq = OPS.map((o) => ({
  op: o,
  pct: +((opCount[o] / all.length) * 100).toFixed(1),
})).sort((a, b) => b.pct - a.pct);
const eqPosPct = eqPos.map((n, i) => ({ pos: i + 1, pct: +((n / all.length) * 100).toFixed(1) }));

// --- Recommended openers (verified valid + present in the set) ---
const candidateOpeners = ['48-32=16', '46-27=19', '50-43=7', '20+13=33', '63-47=16', '9*8-5=67'];
const openers = candidateOpeners.filter((e) => all.includes(e));

// --- Sample the answer pool (random shuffle, capped for a lean bundle) ---
const CAP = 2600;
const shuffled = all.slice();
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}
const answers = shuffled.slice(0, CAP).sort();

writeFileSync(join(ROOT, 'src/data/nerdle-answers.json'), JSON.stringify(answers), 'utf8');
writeFileSync(
  join(ROOT, 'src/data/nerdle-stats.json'),
  JSON.stringify(
    {
      poolSize: all.length,
      sampledAnswers: answers.length,
      digitFreq,
      opFreq,
      eqPosPct,
      mostCommonEqPos: eqPosPct.slice().sort((a, b) => b.pct - a.pct)[0],
      openers,
    },
    null,
    2
  ),
  'utf8'
);

console.log(`Wrote nerdle-answers.json (${answers.length}) + nerdle-stats.json`);
console.log('Top digits:', digitFreq.slice(0, 3).map((d) => `${d.digit}=${d.pct}%`).join(', '));
console.log('Operators:', opFreq.map((o) => `${o.op}=${o.pct}%`).join(', '));
console.log('= most common at position', eqPosPct.slice().sort((a, b) => b.pct - a.pct)[0].pos);
console.log('Validated openers:', openers.join(', '));
console.log('Samples:', answers.slice(0, 8).join('  '));
