import { useState } from 'react';
import {
  ToolShell,
  inputClassName,
  labelClassName,
  primaryBtnClassName,
} from './ToolShell';

interface ToolCommonProps {
  onBack: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

function calendarDiff(start: Date, end: Date) {
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const msPerDay = 86400000;
  const totalDays = Math.round((end.getTime() - start.getTime()) / msPerDay);
  return { years, months, days, totalDays };
}

// 8. Age Calculator
export function AgeTool({ onBack, onShowToast }: ToolCommonProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState('1998-06-15');
  const [target, setTarget] = useState(todayStr);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    years: number;
    months: number;
    days: number;
    totalDays: number;
    nextBdayDays: number;
  } | null>(null);

  const calculate = () => {
    if (!dob || !target) {
      setError('Select both date of birth and target date.');
      return;
    }
    const d1 = new Date(`${dob}T00:00:00`);
    const d2 = new Date(`${target}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d1 > d2) {
      setError('Date of birth must be before or equal to the target date.');
      return;
    }
    setError(null);
    const diff = calendarDiff(d1, d2);

    let nextBday = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
    if (nextBday <= d2) {
      nextBday = new Date(d2.getFullYear() + 1, d1.getMonth(), d1.getDate());
    }
    const nextBdayDays = Math.round((nextBday.getTime() - d2.getTime()) / 86400000);
    setRes({ ...diff, nextBdayDays });
  };

  const reset = () => {
    setDob('');
    setTarget(todayStr);
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Age Calculator"
      subtitle="Calculate exact chronological age in years, months, days, and next birthday."
      onBack={onBack}
      onReset={reset}
      copyText={res ? `${res.years} yrs, ${res.months} mos, ${res.days} days` : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>Date of Birth</label>
          <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Age at Date</label>
          <input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className={inputClassName} />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Age
      </button>

      {res && (
        <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Exact Age</div>
          <div className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
            {res.years}y {res.months}m {res.days}d
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.07] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Total Days</span>
              <span className="font-semibold text-slate-900 dark:text-white">{res.totalDays.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Total Weeks</span>
              <span className="font-semibold text-slate-900 dark:text-white">{Math.floor(res.totalDays / 7).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Next Birthday</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">{res.nextBdayDays} days</span>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 9. Date Difference Calculator
export function DateDiffTool({ onBack, onShowToast }: ToolCommonProps) {
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    years: number;
    months: number;
    days: number;
    totalDays: number;
    weeks: number;
    remDays: number;
    workdays: number;
  } | null>(null);

  const calculate = () => {
    if (!startDate || !endDate) {
      setError('Select both start and end dates.');
      return;
    }
    const d1 = new Date(`${startDate}T00:00:00`);
    const d2 = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) {
      setError('Invalid date selected.');
      return;
    }
    setError(null);
    const [earlier, later] = d1 <= d2 ? [d1, d2] : [d2, d1];
    const diff = calendarDiff(earlier, later);

    let workdays = 0;
    const cursor = new Date(earlier);
    // Cap loop guard at 150 years
    if (diff.totalDays <= 55000) {
      while (cursor < later) {
        const day = cursor.getDay();
        if (day !== 0 && day !== 6) workdays++;
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    setRes({
      ...diff,
      weeks: Math.floor(diff.totalDays / 7),
      remDays: diff.totalDays % 7,
      workdays,
    });
  };

  const reset = () => {
    setStartDate('');
    setEndDate('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Date Difference Calculator"
      subtitle="Measure calendar duration, weeks, total days, and business days between dates."
      onBack={onBack}
      onReset={reset}
      copyText={res ? `${res.totalDays} days (${res.years}y ${res.months}m ${res.days}d)` : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClassName} />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Difference
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Calendar Span</div>
            <div className="mt-1 text-lg font-mono font-bold text-[#0099CC] dark:text-[#00D4FF]">
              {res.years}y {res.months}m {res.days}d
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Days</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white">
              {res.totalDays.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Weeks</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white">
              {res.weeks}w {res.remDays}d
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Weekdays</div>
            <div className="mt-1 text-lg font-mono font-semibold text-indigo-600 dark:text-indigo-400">
              {res.workdays.toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 10. BMI Calculator
export function BmiTool({ onBack, onShowToast }: ToolCommonProps) {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('175');
  const [weightLb, setWeightLb] = useState('154');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('9');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ bmi: number; category: string; tone: string } | null>({
    bmi: 22.86,
    category: 'Normal weight',
    tone: 'text-emerald-500',
  });

  const classify = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', tone: 'text-sky-500' };
    if (bmi < 25) return { category: 'Normal weight', tone: 'text-emerald-500' };
    if (bmi < 30) return { category: 'Overweight', tone: 'text-amber-500' };
    return { category: 'Obese', tone: 'text-rose-500' };
  };

  const calculate = () => {
    let bmi = 0;
    if (unit === 'metric') {
      const w = Number(weightKg);
      const h = Number(heightCm) / 100;
      if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0) {
        setError('Enter positive weight (kg) and height (cm).');
        return;
      }
      bmi = w / (h * h);
    } else {
      const w = Number(weightLb);
      const inches = Number(heightFt) * 12 + Number(heightIn || 0);
      if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(inches) || inches <= 0) {
        setError('Enter positive weight (lbs) and height (ft/in).');
        return;
      }
      bmi = (703 * w) / (inches * inches);
    }
    setError(null);
    setRes({ bmi, ...classify(bmi) });
  };

  const reset = () => {
    setWeightKg('');
    setHeightCm('');
    setWeightLb('');
    setHeightFt('');
    setHeightIn('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="BMI Calculator"
      subtitle="Compute Body Mass Index with WHO classification in Metric or Imperial."
      onBack={onBack}
      onReset={reset}
      copyText={res ? `${res.bmi.toFixed(2)} (${res.category})` : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12] mb-5">
        {(['metric', 'imperial'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setUnit(m);
              setError(null);
            }}
            className={`min-h-[40px] rounded-lg text-sm font-medium capitalize transition-all cursor-pointer ${
              unit === m
                ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-[#00D4FF] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {unit === 'metric' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClassName}>Weight (kg)</label>
            <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Height (cm)</label>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={inputClassName} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClassName}>Weight (lbs)</label>
            <input type="number" value={weightLb} onChange={(e) => setWeightLb(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Height (ft)</label>
            <input type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} className={inputClassName} />
          </div>
          <div>
            <label className={labelClassName}>Height (in)</label>
            <input type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} className={inputClassName} />
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate BMI
      </button>

      {res && (
        <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Body Mass Index</div>
            <div className="mt-1 text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {res.bmi.toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">Classification</div>
            <div className={`mt-1 text-base font-semibold ${res.tone}`}>{res.category}</div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 11. Scientific Notation Converter
export function ScientificNotationTool({ onBack, onShowToast }: ToolCommonProps) {
  const [inputVal, setInputVal] = useState('299792458');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    scientific: string;
    eNotation: string;
    engineering: string;
    standard: string;
  } | null>(null);

  const calculate = () => {
    const num = Number(inputVal.trim());
    if (!inputVal.trim() || !Number.isFinite(num)) {
      setError('Enter a valid number or E-notation value (e.g. 6.022e23).');
      return;
    }
    setError(null);
    if (num === 0) {
      setRes({
        scientific: '0 × 10⁰',
        eNotation: '0e+0',
        engineering: '0 × 10⁰',
        standard: '0',
      });
      return;
    }

    const exp = Math.floor(Math.log10(Math.abs(num)));
    const mantissa = num / Math.pow(10, exp);
    const cleanMantissa = Number(mantissa.toPrecision(10)).toString();

    const engExp = Math.floor(exp / 3) * 3;
    const engMantissa = Number((num / Math.pow(10, engExp)).toPrecision(10)).toString();

    setRes({
      scientific: `${cleanMantissa} × 10^(${exp})`,
      eNotation: `${cleanMantissa}E${exp >= 0 ? '+' : ''}${exp}`,
      engineering: `${engMantissa} × 10^(${engExp})`,
      standard: Math.abs(exp) < 15 ? num.toLocaleString('en-US', { maximumFractionDigits: 12 }) : num.toString(),
    });
  };

  const reset = () => {
    setInputVal('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Scientific Notation Converter"
      subtitle="Convert between standard decimal, scientific notation, E-notation, and engineering form."
      onBack={onBack}
      onReset={reset}
      copyText={res?.scientific}
      onShowToast={onShowToast}
    >
      <div>
        <label className={labelClassName}>Number (Decimal or E-notation like 1.602e-19)</label>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="e.g. 299792458 or 6.022e23"
          className={inputClassName}
        />
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Convert Notation
      </button>

      {res && (
        <div className="mt-5 space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          {[
            { label: 'Scientific Notation', value: res.scientific, primary: true },
            { label: 'E-Notation', value: res.eNotation },
            { label: 'Engineering Notation (10³ⁿ)', value: res.engineering },
            { label: 'Standard Decimal', value: res.standard },
          ].map((row) => (
            <div key={row.label} className="flex flex-wrap items-center justify-between gap-2 pb-2 last:pb-0 border-b last:border-b-0 border-slate-200 dark:border-white/[0.06]">
              <span className="text-xs text-slate-500 dark:text-slate-400">{row.label}</span>
              <span
                className={`font-mono font-semibold break-all ${
                  row.primary ? 'text-lg text-[#0099CC] dark:text-[#00D4FF]' : 'text-sm text-slate-900 dark:text-white'
                }`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}

// 12. Fraction Calculator
function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function FractionTool({ onBack, onShowToast }: ToolCommonProps) {
  const [n1, setN1] = useState('3');
  const [d1, setD1] = useState('4');
  const [op, setOp] = useState<'+' | '-' | '×' | '÷'>('+');
  const [n2, setN2] = useState('5');
  const [d2, setD2] = useState('8');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    simplified: string;
    mixed: string;
    decimal: string;
  } | null>({
    simplified: '11/8',
    mixed: '1 3/8',
    decimal: '1.375',
  });

  const calculate = () => {
    const a = Number(n1);
    const b = Number(d1);
    const c = Number(n2);
    const d = Number(d2);

    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || !Number.isInteger(d)) {
      setError('Numerators and denominators must be whole integers.');
      return;
    }
    if (b === 0 || d === 0) {
      setError('Denominators cannot be zero.');
      return;
    }
    if (op === '÷' && c === 0) {
      setError('Cannot divide by zero fraction.');
      return;
    }
    setError(null);

    let num = 0;
    let den = 1;
    if (op === '+') {
      num = a * d + c * b;
      den = b * d;
    } else if (op === '-') {
      num = a * d - c * b;
      den = b * d;
    } else if (op === '×') {
      num = a * c;
      den = b * d;
    } else {
      num = a * d;
      den = b * c;
    }

    if (den < 0) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den);
    const sNum = num / g;
    const sDen = den / g;
    const simplified = sDen === 1 ? `${sNum}` : `${sNum}/${sDen}`;

    let mixed = simplified;
    if (sDen > 1 && Math.abs(sNum) > sDen) {
      const whole = Math.trunc(sNum / sDen);
      const rem = Math.abs(sNum % sDen);
      mixed = `${whole} ${rem}/${sDen}`;
    }

    setRes({
      simplified,
      mixed,
      decimal: Number((sNum / sDen).toPrecision(10)).toString(),
    });
  };

  const reset = () => {
    setN1('');
    setD1('');
    setN2('');
    setD2('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Fraction Calculator"
      subtitle="Perform exact rational arithmetic with automatic GCD simplification."
      onBack={onBack}
      onReset={reset}
      copyText={res?.simplified}
      onShowToast={onShowToast}
    >
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full space-y-2">
          <input type="number" value={n1} onChange={(e) => setN1(e.target.value)} placeholder="Num 1" className={`${inputClassName} text-center`} />
          <div className="h-0.5 bg-slate-300 dark:bg-white/20 rounded" />
          <input type="number" value={d1} onChange={(e) => setD1(e.target.value)} placeholder="Den 1" className={`${inputClassName} text-center`} />
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-2 gap-1.5 shrink-0">
          {(['+', '-', '×', '÷'] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOp(o)}
              className={`min-h-[42px] min-w-[42px] rounded-xl font-mono text-lg font-bold border transition-all cursor-pointer ${
                op === o
                  ? 'bg-[#0099CC]/15 dark:bg-[#00D4FF]/20 border-[#0099CC] dark:border-[#00D4FF] text-[#0099CC] dark:text-[#00D4FF]'
                  : 'bg-slate-50 dark:bg-[#080B12] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
              }`}
            >
              {o}
            </button>
          ))}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input type="number" value={n2} onChange={(e) => setN2(e.target.value)} placeholder="Num 2" className={`${inputClassName} text-center`} />
          <div className="h-0.5 bg-slate-300 dark:bg-white/20 rounded" />
          <input type="number" value={d2} onChange={(e) => setD2(e.target.value)} placeholder="Den 2" className={`${inputClassName} text-center`} />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Fraction
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Simplified</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF]">
              {res.simplified}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Mixed Form</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white">
              {res.mixed}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Decimal</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white">
              {res.decimal}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 13. Ratio Calculator
export function RatioTool({ onBack, onShowToast }: ToolCommonProps) {
  const [mode, setMode] = useState<'simplify' | 'proportion'>('proportion');
  const [a, setA] = useState('16');
  const [b, setB] = useState('9');
  const [c, setC] = useState('1920');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ primary: string; detail: string } | null>({
    primary: '1080',
    detail: '16 : 9 = 1920 : 1080',
  });

  const calculate = () => {
    const numA = Number(a);
    const numB = Number(b);
    if (!Number.isFinite(numA) || !Number.isFinite(numB) || numA === 0 || numB === 0) {
      setError('Enter non-zero values for A and B.');
      return;
    }

    if (mode === 'simplify') {
      if (!Number.isInteger(numA) || !Number.isInteger(numB)) {
        const dec = numA / numB;
        setError(null);
        setRes({
          primary: `${Number(dec.toPrecision(6))} : 1`,
          detail: `Unit ratio: ${Number(dec.toPrecision(6))} : 1`,
        });
        return;
      }
      const g = gcd(numA, numB);
      setError(null);
      setRes({
        primary: `${numA / g} : ${numB / g}`,
        detail: `Reduced by factor ${g}`,
      });
    } else {
      const numC = Number(c);
      if (!Number.isFinite(numC) || c.trim() === '') {
        setError('Enter a valid number for C.');
        return;
      }
      const x = (numB * numC) / numA;
      setError(null);
      const formattedX = Number(x.toPrecision(8)).toString();
      setRes({
        primary: formattedX,
        detail: `${numA} : ${numB} = ${numC} : ${formattedX}`,
      });
    }
  };

  const reset = () => {
    setA('');
    setB('');
    setC('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Ratio Calculator"
      subtitle="Simplify ratios or solve missing proportions (A : B = C : X)."
      onBack={onBack}
      onReset={reset}
      copyText={res?.primary}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12] mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('proportion');
            setRes(null);
          }}
          className={`min-h-[40px] rounded-lg text-sm font-medium transition-all cursor-pointer ${
            mode === 'proportion'
              ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-[#00D4FF] shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Solve A : B = C : X
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('simplify');
            setRes(null);
          }}
          className={`min-h-[40px] rounded-lg text-sm font-medium transition-all cursor-pointer ${
            mode === 'simplify'
              ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-[#00D4FF] shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Simplify A : B
        </button>
      </div>

      <div className={`grid gap-4 ${mode === 'proportion' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className={labelClassName}>Value A</label>
          <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Value B</label>
          <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={inputClassName} />
        </div>
        {mode === 'proportion' && (
          <div>
            <label className={labelClassName}>Value C</label>
            <input type="number" value={c} onChange={(e) => setC(e.target.value)} className={inputClassName} />
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Ratio
      </button>

      {res && (
        <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'proportion' ? 'Solved X' : 'Simplified Ratio'}
          </div>
          <div className="mt-1 text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF]">
            {res.primary}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-600 dark:text-slate-400">{res.detail}</div>
        </div>
      )}
    </ToolShell>
  );
}

function parseNumberList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
}

// 14. Average Calculator
export function AverageTool({ onBack, onShowToast }: ToolCommonProps) {
  const [raw, setRaw] = useState('12, 18, 24, 30, 36');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    count: number;
    sum: number;
    arithmetic: number;
    geometric: number | null;
    harmonic: number | null;
  } | null>(null);

  const calculate = () => {
    const nums = parseNumberList(raw);
    if (nums.length === 0 || nums.some((n) => !Number.isFinite(n))) {
      setError('Enter valid numbers separated by commas or spaces.');
      return;
    }
    setError(null);
    const sum = nums.reduce((acc, v) => acc + v, 0);
    const arithmetic = sum / nums.length;
    const allPositive = nums.every((n) => n > 0);
    const geometric = allPositive
      ? Math.exp(nums.reduce((acc, v) => acc + Math.log(v), 0) / nums.length)
      : null;
    const noZero = nums.every((n) => n !== 0);
    const harmonic = noZero
      ? nums.length / nums.reduce((acc, v) => acc + 1 / v, 0)
      : null;

    setRes({ count: nums.length, sum, arithmetic, geometric, harmonic });
  };

  const reset = () => {
    setRaw('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Average Calculator"
      subtitle="Compute arithmetic, geometric, and harmonic means for any numeric series."
      onBack={onBack}
      onReset={reset}
      copyText={res ? Number(res.arithmetic.toPrecision(8)).toString() : undefined}
      onShowToast={onShowToast}
    >
      <div>
        <label className={labelClassName}>Numbers (comma or space separated)</label>
        <textarea
          rows={3}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="e.g. 12, 18, 24, 30, 36"
          className={inputClassName}
        />
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Averages
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Arithmetic Mean</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {Number(res.arithmetic.toPrecision(7))}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Geometric Mean</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {res.geometric !== null ? Number(res.geometric.toPrecision(7)) : 'N/A (>0 only)'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Harmonic Mean</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {res.harmonic !== null ? Number(res.harmonic.toPrecision(7)) : 'N/A (≠0 only)'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Sum</div>
            <div className="mt-1 text-sm font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {Number(res.sum.toPrecision(10))}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Count</div>
            <div className="mt-1 text-sm font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {res.count}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 15. Statistics Calculator
export function StatisticsTool({ onBack, onShowToast }: ToolCommonProps) {
  const [raw, setRaw] = useState('14, 18, 21, 21, 25, 29, 34, 42');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    count: number;
    sum: number;
    mean: number;
    median: number;
    mode: string;
    min: number;
    max: number;
    range: number;
    popVariance: number;
    popStdDev: number;
    sampleStdDev: number | null;
  } | null>(null);

  const calculate = () => {
    const nums = parseNumberList(raw);
    if (nums.length === 0 || nums.some((n) => !Number.isFinite(n))) {
      setError('Enter valid numbers separated by commas or spaces.');
      return;
    }
    setError(null);
    const sorted = [...nums].sort((a, b) => a - b);
    const n = sorted.length;
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const mean = sum / n;
    const median =
      n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;

    const freq = new Map<number, number>();
    let maxFreq = 0;
    for (const v of sorted) {
      const f = (freq.get(v) || 0) + 1;
      freq.set(v, f);
      if (f > maxFreq) maxFreq = f;
    }
    const modes =
      maxFreq > 1
        ? Array.from(freq.entries())
            .filter(([, f]) => f === maxFreq)
            .map(([v]) => v)
            .join(', ')
        : 'None';

    const sqDiffSum = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
    const popVariance = sqDiffSum / n;
    const popStdDev = Math.sqrt(popVariance);
    const sampleStdDev = n > 1 ? Math.sqrt(sqDiffSum / (n - 1)) : null;

    setRes({
      count: n,
      sum,
      mean,
      median,
      mode: modes,
      min: sorted[0],
      max: sorted[n - 1],
      range: sorted[n - 1] - sorted[0],
      popVariance,
      popStdDev,
      sampleStdDev,
    });
  };

  const reset = () => {
    setRaw('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Statistics Calculator"
      subtitle="Full descriptive statistics: mean, median, mode, variance, and standard deviation."
      onBack={onBack}
      onReset={reset}
      copyText={
        res
          ? `Mean: ${Number(res.mean.toPrecision(6))}, Median: ${res.median}, σ: ${Number(res.popStdDev.toPrecision(6))}`
          : undefined
      }
      onShowToast={onShowToast}
    >
      <div>
        <label className={labelClassName}>Dataset (comma or space separated)</label>
        <textarea
          rows={3}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="e.g. 14, 18, 21, 21, 25, 29, 34, 42"
          className={inputClassName}
        />
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Compute Statistics
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          {[
            { label: 'Mean', val: Number(res.mean.toPrecision(7)), highlight: true },
            { label: 'Median', val: Number(res.median.toPrecision(7)) },
            { label: 'Mode', val: res.mode },
            { label: 'Std Dev (Pop σ)', val: Number(res.popStdDev.toPrecision(7)) },
            {
              label: 'Std Dev (Sample s)',
              val: res.sampleStdDev !== null ? Number(res.sampleStdDev.toPrecision(7)) : 'N/A',
            },
            { label: 'Variance (σ²)', val: Number(res.popVariance.toPrecision(7)) },
            { label: 'Min / Max', val: `${res.min} / ${res.max}` },
            { label: 'Range', val: Number(res.range.toPrecision(7)) },
            { label: 'Sum (n = ' + res.count + ')', val: Number(res.sum.toPrecision(9)) },
          ].map((item) => (
            <div key={item.label}>
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
              <div
                className={`mt-1 font-mono font-semibold tabular-nums ${
                  item.highlight
                    ? 'text-xl text-[#0099CC] dark:text-[#00D4FF]'
                    : 'text-sm text-slate-900 dark:text-white'
                }`}
              >
                {item.val}
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
