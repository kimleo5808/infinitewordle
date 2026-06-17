// Nerdle equation logic: validate a guessed equation and pick a random answer.
// An equation is the 8-character "LHS=RHS" form with digits 0-9 and + - * /,
// evaluated with PEMDAS and integer-only (exact) division.

export const NERDLE_LENGTH = 8;

const isOp = (c: string) => c === '+' || c === '-' || c === '*' || c === '/';

function tokenize(expr: string): string[] | null {
  const tokens: string[] = [];
  let num = '';
  for (const ch of expr) {
    if (isOp(ch)) {
      if (num === '') return null; // leading operator or two operators in a row
      tokens.push(num, ch);
      num = '';
    } else if (ch >= '0' && ch <= '9') {
      num += ch;
    } else {
      return null; // unexpected char
    }
  }
  if (num === '') return null; // trailing operator
  tokens.push(num);
  for (const t of tokens) {
    if (!isOp(t) && t.length > 1 && t[0] === '0') return null; // leading zero
  }
  return tokens;
}

function evaluate(tokens: string[]): number | null {
  const nums: number[] = [Number(tokens[0])];
  const ops: string[] = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i]!;
    const n = Number(tokens[i + 1]);
    if (op === '*') nums[nums.length - 1]! *= n;
    else if (op === '/') {
      const a = nums[nums.length - 1]!;
      if (n === 0 || a % n !== 0) return null;
      nums[nums.length - 1] = a / n;
    } else {
      ops.push(op);
      nums.push(n);
    }
  }
  let val = nums[0]!;
  for (let i = 0; i < ops.length; i++) {
    val = ops[i] === '+' ? val + nums[i + 1]! : val - nums[i + 1]!;
  }
  return val;
}

/** True if `guess` is a syntactically and arithmetically valid Nerdle equation. */
export function isValidEquation(guess: string): boolean {
  if (guess.length !== NERDLE_LENGTH) return false;
  if (!/^[0-9+\-*/=]+$/.test(guess)) return false;
  const parts = guess.split('=');
  if (parts.length !== 2) return false; // exactly one '='
  const [lhs, rhs] = parts;
  if (!rhs || !/^(0|[1-9]\d*)$/.test(rhs)) return false; // RHS = non-neg int, no leading zero
  const tokens = tokenize(lhs!);
  if (!tokens) return false;
  const value = evaluate(tokens);
  if (value === null || value < 0) return false;
  return value === Number(rhs);
}

const RECENT_WINDOW = 20;
let answersPromise: Promise<readonly string[]> | null = null;

function loadAnswers(): Promise<readonly string[]> {
  if (!answersPromise) {
    answersPromise = import('../data/nerdle-answers.json').then(
      (m) => m.default as string[]
    );
  }
  return answersPromise;
}

export async function getRandomEquation(
  recentHistory: readonly string[] = []
): Promise<string> {
  const answers = await loadAnswers();
  const recent = new Set(recentHistory.slice(-RECENT_WINDOW));
  const pool = answers.filter((e) => !recent.has(e));
  const source = pool.length > 0 ? pool : answers;
  return source[Math.floor(Math.random() * source.length)]!;
}
