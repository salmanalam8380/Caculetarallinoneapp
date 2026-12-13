import type { AngleMode, ComplexNumber, EvaluationOptions, EvaluationOutcome, NotationMode } from '../types/calculator';

// --- Complex Arithmetic Helpers ---

const EPS = 1e-12;

export function cleanZero(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.abs(n) < EPS ? 0 : n;
}

function snapFloatingNoise(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Math.abs(n) < 1e-13) return 0;
  const rounded = Math.round(n * 1e12) / 1e12;
  if (Math.abs(n - rounded) < 1e-13) return rounded;
  return n;
}

export function cMake(re: number, im = 0): ComplexNumber {
  return { re: cleanZero(re), im: cleanZero(im) };
}

export function cIsReal(z: ComplexNumber): boolean {
  return Math.abs(z.im) < EPS;
}

export function cAdd(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return cMake(a.re + b.re, a.im + b.im);
}

export function cSub(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return cMake(a.re - b.re, a.im - b.im);
}

export function cMul(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return cMake(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}

export function cDiv(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) {
    throw new MathEngineError('Division by zero');
  }
  return cMake(
    (a.re * b.re + a.im * b.im) / denom,
    (a.im * b.re - a.re * b.im) / denom
  );
}

export function cAbs(z: ComplexNumber): number {
  return Math.hypot(z.re, z.im);
}

export function cArg(z: ComplexNumber): number {
  return Math.atan2(z.im, z.re);
}

export function cExp(z: ComplexNumber): ComplexNumber {
  const r = Math.exp(z.re);
  if (!Number.isFinite(r)) {
    throw new MathEngineError('Overflow');
  }
  return cMake(snapFloatingNoise(r * Math.cos(z.im)), snapFloatingNoise(r * Math.sin(z.im)));
}

export function cLn(z: ComplexNumber): ComplexNumber {
  const r = cAbs(z);
  if (r === 0) {
    throw new MathEngineError('Logarithm undefined at 0');
  }
  return cMake(Math.log(r), cArg(z));
}

export function cSqrt(z: ComplexNumber, complexMode: boolean): ComplexNumber {
  if (cIsReal(z)) {
    if (z.re >= 0) return cMake(Math.sqrt(z.re), 0);
    if (!complexMode) {
      throw new MathEngineError('Domain error: negative square root');
    }
    return cMake(0, Math.sqrt(-z.re));
  }
  const r = cAbs(z);
  const re = Math.sqrt((r + z.re) / 2);
  const im = (z.im >= 0 ? 1 : -1) * Math.sqrt((r - z.re) / 2);
  return cMake(re, im);
}

export function cCbrt(z: ComplexNumber): ComplexNumber {
  if (cIsReal(z)) {
    return cMake(Math.cbrt(z.re), 0);
  }
  const r = Math.cbrt(cAbs(z));
  const theta = cArg(z) / 3;
  return cMake(r * Math.cos(theta), r * Math.sin(theta));
}

export function cPow(base: ComplexNumber, exp: ComplexNumber, complexMode: boolean): ComplexNumber {
  if (base.re === 0 && base.im === 0) {
    if (exp.re === 0 && exp.im === 0) return cMake(1, 0);
    if (exp.re > 0 && cIsReal(exp)) return cMake(0, 0);
    throw new MathEngineError('Division by zero');
  }
  if (cIsReal(base) && cIsReal(exp)) {
    const b = base.re;
    const e = exp.re;
    if (b >= 0 || Number.isInteger(e)) {
      const res = Math.pow(b, e);
      if (!Number.isFinite(res)) throw new MathEngineError('Overflow');
      return cMake(res, 0);
    }
    // Negative base with fractional exponent
    if (!complexMode) {
      // Check odd root like (-8)^(1/3)
      const inv = 1 / e;
      if (Number.isInteger(inv) && Math.abs(inv % 2) === 1) {
        return cMake(-Math.pow(-b, e), 0);
      }
      throw new MathEngineError('Domain error: negative base with fractional exponent');
    }
  }
  // General complex power: exp(exp * ln(base))
  const lnB = cLn(base);
  const prod = cMul(exp, lnB);
  return cExp(prod);
}

// Complex trigonometric & hyperbolic functions
export function cSin(z: ComplexNumber): ComplexNumber {
  return cMake(
    snapFloatingNoise(Math.sin(z.re) * Math.cosh(z.im)),
    snapFloatingNoise(Math.cos(z.re) * Math.sinh(z.im))
  );
}

export function cCos(z: ComplexNumber): ComplexNumber {
  return cMake(
    snapFloatingNoise(Math.cos(z.re) * Math.cosh(z.im)),
    snapFloatingNoise(-Math.sin(z.re) * Math.sinh(z.im))
  );
}

export function cTan(z: ComplexNumber): ComplexNumber {
  const s = cSin(z);
  const c = cCos(z);
  if (Math.abs(c.re) < 1e-12 && Math.abs(c.im) < 1e-12) {
    throw new MathEngineError('Undefined (tan asymptote)');
  }
  return cDiv(s, c);
}

export function cSinh(z: ComplexNumber): ComplexNumber {
  return cMake(
    snapFloatingNoise(Math.sinh(z.re) * Math.cos(z.im)),
    snapFloatingNoise(Math.cosh(z.re) * Math.sin(z.im))
  );
}

export function cCosh(z: ComplexNumber): ComplexNumber {
  return cMake(
    snapFloatingNoise(Math.cosh(z.re) * Math.cos(z.im)),
    snapFloatingNoise(Math.sinh(z.re) * Math.sin(z.im))
  );
}

export function cTanh(z: ComplexNumber): ComplexNumber {
  const sh = cSinh(z);
  const ch = cCosh(z);
  if (Math.abs(ch.re) < 1e-12 && Math.abs(ch.im) < 1e-12) {
    throw new MathEngineError('Undefined (tanh asymptote)');
  }
  return cDiv(sh, ch);
}

export function cAsin(z: ComplexNumber, complexMode: boolean): ComplexNumber {
  if (cIsReal(z) && Math.abs(z.re) <= 1) {
    return cMake(Math.asin(z.re), 0);
  }
  if (!complexMode) {
    throw new MathEngineError('Domain error: asin input must be in [-1, 1]');
  }
  // -i * ln(i*z + sqrt(1 - z^2))
  const iz = cMake(-z.im, z.re);
  const oneMinusZ2 = cSub(cMake(1, 0), cMul(z, z));
  const root = cSqrt(oneMinusZ2, true);
  const lnVal = cLn(cAdd(iz, root));
  return cMake(lnVal.im, -lnVal.re);
}

export function cAcos(z: ComplexNumber, complexMode: boolean): ComplexNumber {
  if (cIsReal(z) && Math.abs(z.re) <= 1) {
    return cMake(Math.acos(z.re), 0);
  }
  if (!complexMode) {
    throw new MathEngineError('Domain error: acos input must be in [-1, 1]');
  }
  const as = cAsin(z, true);
  return cSub(cMake(Math.PI / 2, 0), as);
}

export function cAtan(z: ComplexNumber, complexMode: boolean): ComplexNumber {
  if (cIsReal(z)) {
    return cMake(Math.atan(z.re), 0);
  }
  if (!complexMode) {
    throw new MathEngineError('Domain error');
  }
  // (i/2) * ln((1 - i*z) / (1 + i*z))
  const iz = cMake(-z.im, z.re);
  const num = cSub(cMake(1, 0), iz);
  const den = cAdd(cMake(1, 0), iz);
  const lnVal = cLn(cDiv(num, den));
  return cMul(cMake(0, 0.5), lnVal);
}

// Lanczos Gamma function for real positive/non-negative-integer factorial
function gamma(n: number): number {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (n < 0.5) {
    return Math.PI / (Math.sin(Math.PI * n) * gamma(1 - n));
  }
  n -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) {
    x += p[i] / (n + i);
  }
  const t = n + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, n + 0.5) * Math.exp(-t) * x;
}

export function realFactorial(n: number): number {
  if (!Number.isFinite(n)) throw new MathEngineError('Overflow');
  if (n < 0 && Number.isInteger(n)) {
    throw new MathEngineError('Factorial undefined for negative integers');
  }
  if (n > 170) {
    throw new MathEngineError('Overflow');
  }
  if (Number.isInteger(n) && n >= 0) {
    let acc = 1;
    for (let i = 2; i <= n; i++) acc *= i;
    return acc;
  }
  const res = gamma(n + 1);
  if (!Number.isFinite(res)) throw new MathEngineError('Overflow');
  return snapFloatingNoise(res);
}

// --- Custom Math Error ---

export class MathEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MathEngineError';
  }
}

// --- Tokenizer ---

type TokenType =
  | 'NUMBER'
  | 'IMAGINARY'
  | 'IDENT'
  | 'OP'
  | 'LPAREN'
  | 'RPAREN'
  | 'POSTFIX'
  | 'COMMA';

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTION_NAMES = new Set([
  'sin', 'cos', 'tan',
  'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh',
  'asinh', 'acosh', 'atanh',
  'log', 'ln', 'log2',
  'sqrt', 'cbrt', 'abs', 'exp',
]);

const CONSTANT_NAMES = new Set(['pi', 'π', 'e', 'ans', 'i']);

function normalizeInput(raw: string): string {
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/log₂/g, 'log2')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁻¹/g, '^(-1)')
    .trim();
}

function tokenize(input: string): Token[] {
  const s = normalizeInput(input);
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Number literal (supports decimal and scientific E notation like 1.5E-3 or 2e4)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let hasDot = false;
      while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && !hasDot))) {
        if (s[i] === '.') hasDot = true;
        numStr += s[i];
        i++;
      }
      if (numStr === '.') {
        throw new MathEngineError('Invalid number format');
      }
      // Scientific E notation (uppercase E, or lowercase e followed by +/- or digit)
      if (
        i < s.length &&
        (s[i] === 'E' ||
          (s[i] === 'e' &&
            i + 1 < s.length &&
            (/[0-9]/.test(s[i + 1]) || ((s[i + 1] === '+' || s[i + 1] === '-') && i + 2 < s.length && /[0-9]/.test(s[i + 2])))))
      ) {
        numStr += 'E';
        i++;
        if (i < s.length && (s[i] === '+' || s[i] === '-')) {
          numStr += s[i];
          i++;
        }
        let expDigits = '';
        while (i < s.length && /[0-9]/.test(s[i])) {
          expDigits += s[i];
          i++;
        }
        if (!expDigits) {
          throw new MathEngineError('Invalid scientific exponent');
        }
        numStr += expDigits;
      }

      // Check immediate imaginary unit 'i' (e.g., 4i)
      if (i < s.length && s[i].toLowerCase() === 'i' && (i + 1 >= s.length || !/[a-zA-Z]/.test(s[i + 1]))) {
        tokens.push({ type: 'IMAGINARY', value: numStr });
        i++;
      } else {
        tokens.push({ type: 'NUMBER', value: numStr });
      }
      continue;
    }

    // Identifiers (functions, constants, mod)
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        ident += s[i];
        i++;
      }
      const lower = ident.toLowerCase();
      if (lower === 'mod') {
        tokens.push({ type: 'OP', value: 'mod' });
      } else {
        tokens.push({ type: 'IDENT', value: lower });
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',' });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'POSTFIX', value: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }

    if (ch === '|') {
      // Allow |x| syntax by converting pairs into abs(...)
      // Handled before tokenization? Better: throw or preprocess |x| cleanly.
      throw new MathEngineError('Use abs(...) for absolute value');
    }

    throw new MathEngineError(`Unexpected character: ${ch}`);
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnd(t: Token): boolean {
  if (t.type === 'NUMBER' || t.type === 'IMAGINARY' || t.type === 'RPAREN' || t.type === 'POSTFIX') {
    return true;
  }
  if (t.type === 'IDENT' && CONSTANT_NAMES.has(t.value)) {
    return true;
  }
  return false;
}

function isValueStart(t: Token): boolean {
  if (t.type === 'NUMBER' || t.type === 'IMAGINARY' || t.type === 'LPAREN' || t.type === 'IDENT') {
    return true;
  }
  return false;
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const curr = tokens[i];
    if (i > 0) {
      const prev = tokens[i - 1];
      if (isValueEnd(prev) && isValueStart(curr)) {
        out.push({ type: 'OP', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

// --- Recursive Descent Parser ---

class Parser {
  private tokens: Token[];
  private pos = 0;
  private options: EvaluationOptions;

  constructor(tokens: Token[], options: EvaluationOptions) {
    this.tokens = tokens;
    this.options = options;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  parse(): ComplexNumber {
    if (this.tokens.length === 0) {
      throw new MathEngineError('Empty expression');
    }
    const result = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new MathEngineError('Invalid expression');
    }
    return result;
  }

  private parseAddSub(): ComplexNumber {
    let left = this.parseMulDiv();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'OP' && (t.value === '+' || t.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = t.value === '+' ? cAdd(left, right) : cSub(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): ComplexNumber {
    let left = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'OP' && (t.value === '*' || t.value === '/' || t.value === 'mod')) {
        this.consume();
        const right = this.parseUnary();
        if (t.value === '*') {
          left = cMul(left, right);
        } else if (t.value === '/') {
          left = cDiv(left, right);
        } else {
          if (!cIsReal(left) || !cIsReal(right)) {
            throw new MathEngineError('Modulo requires real numbers');
          }
          if (right.re === 0) {
            throw new MathEngineError('Division by zero');
          }
          left = cMake(((left.re % right.re) + right.re) % right.re, 0);
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): ComplexNumber {
    const t = this.peek();
    if (t && t.type === 'OP' && (t.value === '+' || t.value === '-')) {
      this.consume();
      const val = this.parseUnary();
      return t.value === '-' ? cMake(-val.re, -val.im) : val;
    }
    return this.parsePower();
  }

  private parsePower(): ComplexNumber {
    const base = this.parsePostfix();
    const t = this.peek();
    if (t && t.type === 'OP' && t.value === '^') {
      this.consume();
      const exp = this.parseUnary();
      return cPow(base, exp, this.options.complexMode);
    }
    return base;
  }

  private parsePostfix(): ComplexNumber {
    let val = this.parsePrimary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'POSTFIX') {
        this.consume();
        if (t.value === '!') {
          if (!cIsReal(val)) {
            throw new MathEngineError('Factorial requires a real number');
          }
          val = cMake(realFactorial(val.re), 0);
        } else if (t.value === '%') {
          val = cDiv(val, cMake(100, 0));
        }
      } else {
        break;
      }
    }
    return val;
  }

  private parsePrimary(): ComplexNumber {
    const t = this.peek();
    if (!t) {
      throw new MathEngineError('Unexpected end of expression');
    }

    if (t.type === 'NUMBER') {
      this.consume();
      const n = Number(t.value);
      if (!Number.isFinite(n)) throw new MathEngineError('Overflow');
      return cMake(n, 0);
    }

    if (t.type === 'IMAGINARY') {
      this.consume();
      if (!this.options.complexMode) {
        throw new MathEngineError('Complex numbers are disabled');
      }
      const n = Number(t.value);
      if (!Number.isFinite(n)) throw new MathEngineError('Overflow');
      return cMake(0, n);
    }

    if (t.type === 'LPAREN') {
      this.consume();
      const inner = this.parseAddSub();
      const next = this.peek();
      if (!next || next.type !== 'RPAREN') {
        throw new MathEngineError('Mismatched parentheses');
      }
      this.consume();
      return inner;
    }

    if (t.type === 'IDENT') {
      this.consume();
      const name = t.value;

      if (name === 'pi') return cMake(Math.PI, 0);
      if (name === 'e') return cMake(Math.E, 0);
      if (name === 'ans') return cMake(this.options.ans.re, this.options.ans.im);
      if (name === 'i') {
        if (!this.options.complexMode) {
          throw new MathEngineError('Complex numbers are disabled');
        }
        return cMake(0, 1);
      }

      if (FUNCTION_NAMES.has(name)) {
        const next = this.peek();
        if (!next || next.type !== 'LPAREN') {
          throw new MathEngineError(`Expected "(" after ${name}`);
        }
        this.consume();
        const arg = this.parseAddSub();
        const close = this.peek();
        if (!close || close.type !== 'RPAREN') {
          throw new MathEngineError('Mismatched parentheses');
        }
        this.consume();
        return this.evalFunction(name, arg);
      }

      throw new MathEngineError(`Unknown identifier: ${name}`);
    }

    throw new MathEngineError('Invalid expression');
  }

  private evalFunction(name: string, arg: ComplexNumber): ComplexNumber {
    const isDeg = this.options.angleMode === 'DEG';
    const toRad = (z: ComplexNumber) =>
      isDeg ? cMul(z, cMake(Math.PI / 180, 0)) : z;
    const fromRad = (z: ComplexNumber) =>
      isDeg ? cMul(z, cMake(180 / Math.PI, 0)) : z;

    switch (name) {
      case 'sin':
        return cSin(toRad(arg));
      case 'cos':
        return cCos(toRad(arg));
      case 'tan':
        return cTan(toRad(arg));
      case 'asin':
        return fromRad(cAsin(arg, this.options.complexMode));
      case 'acos':
        return fromRad(cAcos(arg, this.options.complexMode));
      case 'atan':
        return fromRad(cAtan(arg, this.options.complexMode));
      case 'sinh':
        return cSinh(arg);
      case 'cosh':
        return cCosh(arg);
      case 'tanh':
        return cTanh(arg);
      case 'asinh': {
        // ln(z + sqrt(z^2 + 1))
        if (cIsReal(arg)) return cMake(Math.asinh(arg.re), 0);
        const root = cSqrt(cAdd(cMul(arg, arg), cMake(1, 0)), true);
        return cLn(cAdd(arg, root));
      }
      case 'acosh': {
        if (cIsReal(arg) && arg.re >= 1) return cMake(Math.acosh(arg.re), 0);
        if (!this.options.complexMode) {
          throw new MathEngineError('Domain error: acosh requires x >= 1');
        }
        const root = cSqrt(cSub(cMul(arg, arg), cMake(1, 0)), true);
        return cLn(cAdd(arg, root));
      }
      case 'atanh': {
        if (cIsReal(arg) && Math.abs(arg.re) < 1) return cMake(Math.atanh(arg.re), 0);
        if (cIsReal(arg) && Math.abs(arg.re) === 1) throw new MathEngineError('Undefined');
        if (!this.options.complexMode) {
          throw new MathEngineError('Domain error: atanh requires |x| < 1');
        }
        return cMul(cMake(0.5, 0), cLn(cDiv(cAdd(cMake(1, 0), arg), cSub(cMake(1, 0), arg))));
      }
      case 'ln':
        if (cIsReal(arg) && arg.re < 0 && !this.options.complexMode) {
          throw new MathEngineError('Domain error: ln of negative number');
        }
        return cLn(arg);
      case 'log':
        if (cIsReal(arg) && arg.re < 0 && !this.options.complexMode) {
          throw new MathEngineError('Domain error: log of negative number');
        }
        return cDiv(cLn(arg), cMake(Math.LN10, 0));
      case 'log2':
        if (cIsReal(arg) && arg.re < 0 && !this.options.complexMode) {
          throw new MathEngineError('Domain error: log₂ of negative number');
        }
        return cDiv(cLn(arg), cMake(Math.LN2, 0));
      case 'sqrt':
        return cSqrt(arg, this.options.complexMode);
      case 'cbrt':
        return cCbrt(arg);
      case 'abs':
        return cMake(cAbs(arg), 0);
      case 'exp':
        return cExp(arg);
      default:
        throw new MathEngineError(`Unknown function: ${name}`);
    }
  }
}

// --- Formatting & Fraction Conversion ---

export function formatRealNumber(
  n: number,
  precision: number,
  notation: NotationMode,
  thousandsSeparator: boolean
): string {
  const val = snapFloatingNoise(n);
  if (!Number.isFinite(val)) return 'Overflow';
  if (Object.is(val, -0) || val === 0) return '0';

  const abs = Math.abs(val);
  const useSci =
    notation === 'scientific' ||
    (notation === 'auto' && (abs >= 1e12 || (abs > 0 && abs < 1e-7)));

  if (useSci) {
    const expStr = val.toExponential(Math.min(precision, 12));
    const [mantissa, exponent] = expStr.split('e');
    const cleanMantissa = mantissa.replace(/\.?0+$/, '');
    const cleanExp = exponent.replace(/^\+/, '');
    return `${cleanMantissa}e${cleanExp}`;
  }

  let str: string;
  if (notation === 'fixed') {
    str = val.toFixed(Math.min(precision, 12));
  } else {
    str = Number(val.toPrecision(Math.min(precision, 14))).toString();
  }

  // Ensure no accidental e-notation when auto chose fixed
  if (!str.includes('e') && thousandsSeparator) {
    const [intPart, decPart] = str.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  }

  return str;
}

export function formatComplex(
  z: ComplexNumber,
  precision = 10,
  notation: NotationMode = 'auto',
  thousandsSeparator = true
): string {
  const re = cleanZero(snapFloatingNoise(z.re));
  const im = cleanZero(snapFloatingNoise(z.im));

  if (!Number.isFinite(re) || !Number.isFinite(im)) {
    return 'Overflow';
  }

  if (im === 0) {
    return formatRealNumber(re, precision, notation, thousandsSeparator);
  }

  const absIm = Math.abs(im);
  const imStr =
    Math.abs(absIm - 1) < EPS
      ? 'i'
      : `${formatRealNumber(absIm, precision, notation, thousandsSeparator)}i`;

  if (re === 0) {
    return im < 0 ? `-${imStr}` : imStr;
  }

  const reStr = formatRealNumber(re, precision, notation, thousandsSeparator);
  return `${reStr} ${im < 0 ? '-' : '+'} ${imStr}`;
}

export function decimalToFraction(x: number, maxDenominator = 10000): string | null {
  if (!Number.isFinite(x) || Math.abs(x) > 1e9) return null;
  if (Math.abs(x - Math.round(x)) < 1e-11) return null;

  const sign = x < 0 ? -1 : 1;
  const val = Math.abs(x);

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = val;

  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const auxH = h1;
    h1 = a * h1 + h2;
    h2 = auxH;
    const auxK = k1;
    k1 = a * k1 + k2;
    k2 = auxK;

    if (k1 > maxDenominator) {
      h1 = h2;
      k1 = k2;
      break;
    }

    const frac = b - a;
    if (frac < 1e-11 || Math.abs(val - h1 / k1) < 1e-10) {
      break;
    }
    b = 1 / frac;
  }

  if (k1 <= 1 || k1 > maxDenominator) return null;
  if (Math.abs(val - h1 / k1) > 1e-9) return null;

  return `${sign < 0 ? '-' : ''}${h1}/${k1}`;
}

// Balance unclosed parentheses gracefully for live preview if desired
export function autoCloseParens(expr: string): string {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(') open++;
    else if (ch === ')') open--;
  }
  if (open > 0) {
    return expr + ')'.repeat(open);
  }
  return expr;
}

export function evaluateExpression(
  expression: string,
  options: EvaluationOptions,
  formatPrefs: { precision: number; notation: NotationMode; thousandsSeparator: boolean } = {
    precision: 10,
    notation: 'auto',
    thousandsSeparator: true,
  }
): EvaluationOutcome {
  try {
    const tokens = tokenize(expression);
    const parser = new Parser(tokens, options);
    const value = parser.parse();

    if (!Number.isFinite(value.re) || !Number.isFinite(value.im)) {
      return { ok: false, error: 'Overflow' };
    }

    if (!options.complexMode && !cIsReal(value)) {
      return { ok: false, error: 'Domain error: non-real result' };
    }

    const formatted = formatComplex(
      value,
      formatPrefs.precision,
      formatPrefs.notation,
      formatPrefs.thousandsSeparator
    );
    const fractionFormatted = cIsReal(value) ? decimalToFraction(value.re) : null;

    return {
      ok: true,
      value,
      formatted,
      fractionFormatted,
    };
  } catch (err) {
    if (err instanceof MathEngineError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: 'Invalid expression' };
  }
}

export function formatAngleModeLabel(mode: AngleMode): string {
  return mode === 'DEG' ? 'Degrees' : 'Radians';
}
