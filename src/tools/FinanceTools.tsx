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

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(n);

const fmtNum = (n: number, maxDec = 4) =>
  new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxDec,
  }).format(n);

// 1. Percentage Calculator
export function PercentageTool({ onBack, onShowToast }: ToolCommonProps) {
  const [mode, setMode] = useState<'of' | 'iswhat' | 'change'>('of');
  const [a, setA] = useState('15');
  const [b, setB] = useState('2400');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ primary: string; detail: string } | null>({
    primary: '360',
    detail: '15% of 2,400 = 360',
  });

  const calculate = () => {
    const numA = Number(a);
    const numB = Number(b);
    if (!Number.isFinite(numA) || !Number.isFinite(numB) || a.trim() === '' || b.trim() === '') {
      setError('Enter valid numeric values in both fields.');
      return;
    }
    setError(null);
    if (mode === 'of') {
      const val = (numA / 100) * numB;
      setResult({
        primary: fmtNum(val, 6),
        detail: `${numA}% of ${fmtNum(numB)} = ${fmtNum(val, 6)}`,
      });
    } else if (mode === 'iswhat') {
      if (numB === 0) {
        setError('Base value cannot be zero.');
        return;
      }
      const pct = (numA / numB) * 100;
      setResult({
        primary: `${fmtNum(pct, 4)}%`,
        detail: `${fmtNum(numA)} is ${fmtNum(pct, 4)}% of ${fmtNum(numB)}`,
      });
    } else {
      if (numA === 0) {
        setError('Initial value cannot be zero for percent change.');
        return;
      }
      const change = ((numB - numA) / Math.abs(numA)) * 100;
      const dir = change >= 0 ? 'Increase' : 'Decrease';
      setResult({
        primary: `${change >= 0 ? '+' : ''}${fmtNum(change, 4)}%`,
        detail: `${dir} of ${fmtNum(Math.abs(numB - numA), 4)} from ${fmtNum(numA)} to ${fmtNum(numB)}`,
      });
    }
  };

  const reset = () => {
    setA('');
    setB('');
    setError(null);
    setResult(null);
  };

  return (
    <ToolShell
      title="Percentage Calculator"
      subtitle="Compute percentages, ratios, and percentage increase or decrease."
      onBack={onBack}
      onReset={reset}
      copyText={result?.primary}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12] mb-5">
        {[
          { id: 'of' as const, label: 'X% of Y' },
          { id: 'iswhat' as const, label: 'X is ?% of Y' },
          { id: 'change' as const, label: '% Change' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setError(null);
              setResult(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              mode === tab.id
                ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-[#00D4FF] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>
            {mode === 'of' ? 'Percentage (%)' : mode === 'iswhat' ? 'Part Value (X)' : 'Initial Value (From)'}
          </label>
          <input
            type="number"
            value={a}
            onChange={(e) => setA(e.target.value)}
            placeholder="0"
            className={inputClassName}
          />
        </div>
        <div>
          <label className={labelClassName}>
            {mode === 'of' ? 'Total Value (Y)' : mode === 'iswhat' ? 'Whole Value (Y)' : 'Final Value (To)'}
          </label>
          <input
            type="number"
            value={b}
            onChange={(e) => setB(e.target.value)}
            placeholder="0"
            className={inputClassName}
          />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate
      </button>

      {result && (
        <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Result</div>
          <div className="mt-1 text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
            {result.primary}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-600 dark:text-slate-400">
            {result.detail}
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 2. GST Calculator (Indian GST Slabs)
export function GstTool({ onBack, onShowToast }: ToolCommonProps) {
  const [amount, setAmount] = useState('10000');
  const [rate, setRate] = useState(18);
  const [taxType, setTaxType] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    net: number;
    gst: number;
    cgst: number;
    sgst: number;
    total: number;
  } | null>({
    net: 10000,
    gst: 1800,
    cgst: 900,
    sgst: 900,
    total: 11800,
  });

  const calculate = (overrideRate?: number, overrideType?: 'exclusive' | 'inclusive') => {
    const r = overrideRate ?? rate;
    const t = overrideType ?? taxType;
    const val = Number(amount);
    if (!Number.isFinite(val) || val < 0 || amount.trim() === '') {
      setError('Please enter a valid non-negative amount.');
      return;
    }
    setError(null);
    if (t === 'exclusive') {
      const gst = (val * r) / 100;
      setRes({
        net: val,
        gst,
        cgst: gst / 2,
        sgst: gst / 2,
        total: val + gst,
      });
    } else {
      const net = val / (1 + r / 100);
      const gst = val - net;
      setRes({
        net,
        gst,
        cgst: gst / 2,
        sgst: gst / 2,
        total: val,
      });
    }
  };

  const reset = () => {
    setAmount('');
    setRate(18);
    setTaxType('exclusive');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="GST Calculator (India)"
      subtitle="Compute exclusive or inclusive GST with CGST, SGST, and IGST split."
      onBack={onBack}
      onReset={reset}
      copyText={res ? `Total: ₹${fmtCurrency(res.total)} (GST: ₹${fmtCurrency(res.gst)})` : undefined}
      onShowToast={onShowToast}
    >
      <div className="space-y-4">
        <div>
          <label className={labelClassName}>Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            className={inputClassName}
          />
        </div>

        <div>
          <span className={labelClassName}>GST Rate Slab</span>
          <div className="grid grid-cols-5 gap-2">
            {[0, 5, 12, 18, 28].map((slab) => (
              <button
                key={slab}
                type="button"
                onClick={() => {
                  setRate(slab);
                  if (amount.trim()) calculate(slab, taxType);
                }}
                className={`min-h-[42px] rounded-xl font-mono text-sm font-semibold border transition-all cursor-pointer ${
                  rate === slab
                    ? 'bg-[#0099CC]/15 dark:bg-[#00D4FF]/18 border-[#0099CC] dark:border-[#00D4FF] text-[#0099CC] dark:text-[#00D4FF]'
                    : 'bg-slate-50 dark:bg-[#080B12] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
                }`}
              >
                {slab}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12]">
          {(['exclusive', 'inclusive'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setTaxType(mode);
                if (amount.trim()) calculate(rate, mode);
              }}
              className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-medium capitalize transition-all cursor-pointer ${
                taxType === mode
                  ? 'bg-white dark:bg-[#161F33] text-slate-900 dark:text-[#00D4FF] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              GST {mode}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={() => calculate()} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate GST
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Net Price</div>
            <div className="mt-0.5 text-lg font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              ₹{fmtCurrency(res.net)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Amount</div>
            <div className="mt-0.5 text-lg font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              ₹{fmtCurrency(res.total)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">CGST ({rate / 2}%)</div>
            <div className="mt-0.5 text-sm font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              ₹{fmtCurrency(res.cgst)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">SGST ({rate / 2}%)</div>
            <div className="mt-0.5 text-sm font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              ₹{fmtCurrency(res.sgst)}
            </div>
          </div>
          <div className="col-span-2 pt-2 border-t border-slate-200 dark:border-white/[0.07] flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500 dark:text-slate-400">Total GST / IGST ({rate}%)</span>
            <span className="font-semibold text-slate-900 dark:text-white">₹{fmtCurrency(res.gst)}</span>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 3. Discount Calculator
export function DiscountTool({ onBack, onShowToast }: ToolCommonProps) {
  const [price, setPrice] = useState('2500');
  const [discountPct, setDiscountPct] = useState('20');
  const [taxPct, setTaxPct] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ saved: number; discounted: number; finalPrice: number } | null>({
    saved: 500,
    discounted: 2000,
    finalPrice: 2000,
  });

  const calculate = () => {
    const p = Number(price);
    const d = Number(discountPct);
    const t = Number(taxPct || 0);
    if (!Number.isFinite(p) || p < 0 || !Number.isFinite(d) || d < 0 || d > 100 || !Number.isFinite(t) || t < 0) {
      setError('Enter valid non-negative price/tax and discount between 0% and 100%.');
      return;
    }
    setError(null);
    const saved = (p * d) / 100;
    const discounted = p - saved;
    const finalPrice = discounted * (1 + t / 100);
    setRes({ saved, discounted, finalPrice });
  };

  const reset = () => {
    setPrice('');
    setDiscountPct('');
    setTaxPct('0');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Discount Calculator"
      subtitle="Calculate markdown savings, post-discount price, and optional sales tax."
      onBack={onBack}
      onReset={reset}
      copyText={res ? fmtNum(res.finalPrice, 2) : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClassName}>Original Price</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Discount (%)</label>
          <input type="number" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Additional Tax (%)</label>
          <input type="number" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className={inputClassName} />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Discount
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Final Price</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {fmtNum(res.finalPrice, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">You Save</div>
            <div className="mt-1 text-xl font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {fmtNum(res.saved, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Before Tax</div>
            <div className="mt-1 text-xl font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {fmtNum(res.discounted, 2)}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 4. EMI Calculator
export function EmiTool({ onBack, onShowToast }: ToolCommonProps) {
  const [principal, setPrincipal] = useState('500000');
  const [rate, setRate] = useState('8.5');
  const [tenure, setTenure] = useState('5');
  const [unit, setUnit] = useState<'years' | 'months'>('years');
  const [error, setError] = useState<string | null>(null);

  const compute = (pVal: number, rVal: number, nMonths: number) => {
    const monthlyRate = rVal / 12 / 100;
    const emi =
      monthlyRate === 0
        ? pVal / nMonths
        : (pVal * monthlyRate * Math.pow(1 + monthlyRate, nMonths)) /
          (Math.pow(1 + monthlyRate, nMonths) - 1);
    const totalPayment = emi * nMonths;
    const totalInterest = totalPayment - pVal;
    return { emi, totalInterest, totalPayment, principal: pVal };
  };

  const [res, setRes] = useState(() => compute(500000, 8.5, 60));

  const calculate = () => {
    const p = Number(principal);
    const r = Number(rate);
    const t = Number(tenure);
    const months = unit === 'years' ? Math.round(t * 12) : Math.round(t);
    if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(r) || r < 0 || !Number.isFinite(months) || months <= 0) {
      setError('Enter positive loan amount, valid interest rate, and tenure > 0.');
      return;
    }
    setError(null);
    setRes(compute(p, r, months));
  };

  const reset = () => {
    setPrincipal('');
    setRate('');
    setTenure('');
    setError(null);
  };

  const principalPct = res.totalPayment > 0 ? (res.principal / res.totalPayment) * 100 : 100;

  return (
    <ToolShell
      title="EMI Calculator"
      subtitle="Calculate equated monthly installments and total interest payable."
      onBack={onBack}
      onReset={reset}
      copyText={fmtCurrency(res.emi)}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClassName}>Loan Principal</label>
          <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Annual Interest (%)</label>
          <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Tenure</label>
          <div className="flex gap-2">
            <input type="number" value={tenure} onChange={(e) => setTenure(e.target.value)} className={inputClassName} />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'years' | 'months')}
              className="px-2.5 rounded-xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="years">Yr</option>
              <option value="months">Mo</option>
            </select>
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate EMI
      </button>

      <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Monthly EMI</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {fmtCurrency(res.emi)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Interest</div>
            <div className="mt-1 text-lg font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {fmtCurrency(res.totalInterest)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Payment</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {fmtCurrency(res.totalPayment)}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2.5 w-full rounded-full overflow-hidden bg-indigo-500/25 flex">
            <div
              className="h-full bg-[#0099CC] dark:bg-[#00D4FF]"
              style={{ width: `${Math.min(100, Math.max(0, principalPct))}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>Principal: {principalPct.toFixed(1)}%</span>
            <span>Interest: {(100 - principalPct).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}

// 5. Loan Calculator (with Extra Monthly Payment)
export function LoanTool({ onBack, onShowToast }: ToolCommonProps) {
  const [amount, setAmount] = useState('25000');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('5');
  const [extra, setExtra] = useState('100');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{
    monthly: number;
    totalInterestBase: number;
    totalInterestWithExtra: number;
    monthsSaved: number;
    interestSaved: number;
  } | null>(null);

  const calculate = () => {
    const P = Number(amount);
    const annual = Number(rate);
    const y = Number(years);
    const ex = Number(extra || 0);
    const months = Math.round(y * 12);

    if (!Number.isFinite(P) || P <= 0 || !Number.isFinite(annual) || annual < 0 || months <= 0 || ex < 0) {
      setError('Enter valid positive loan parameters.');
      return;
    }
    setError(null);

    const r = annual / 12 / 100;
    const baseMonthly =
      r === 0 ? P / months : (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const baseTotalInterest = baseMonthly * months - P;

    // Simulate payoff with extra payment
    let balance = P;
    let totalIntExtra = 0;
    let count = 0;
    while (balance > 0.01 && count < months * 2) {
      const interest = balance * r;
      totalIntExtra += interest;
      const payment = Math.min(balance + interest, baseMonthly + ex);
      balance = balance + interest - payment;
      count++;
    }

    setRes({
      monthly: baseMonthly,
      totalInterestBase: baseTotalInterest,
      totalInterestWithExtra: totalIntExtra,
      monthsSaved: Math.max(0, months - count),
      interestSaved: Math.max(0, baseTotalInterest - totalIntExtra),
    });
  };

  const reset = () => {
    setAmount('');
    setRate('');
    setYears('');
    setExtra('0');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Loan Calculator"
      subtitle="Analyze monthly payments and savings from extra monthly principal payments."
      onBack={onBack}
      onReset={reset}
      copyText={res ? fmtNum(res.monthly, 2) : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>Loan Amount</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Annual Rate (%)</label>
          <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Term (Years)</label>
          <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Extra Monthly Payment</label>
          <input type="number" value={extra} onChange={(e) => setExtra(e.target.value)} className={inputClassName} />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Analyze Loan
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Base Monthly</div>
            <div className="mt-1 text-lg font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {fmtNum(res.monthly, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Base Interest</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {fmtNum(res.totalInterestBase, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Interest Saved</div>
            <div className="mt-1 text-lg font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {fmtNum(res.interestSaved, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Time Saved</div>
            <div className="mt-1 text-lg font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {res.monthsSaved} mo
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 6. Simple Interest Calculator
export function SimpleInterestTool({ onBack, onShowToast }: ToolCommonProps) {
  const [principal, setPrincipal] = useState('10000');
  const [rate, setRate] = useState('7.5');
  const [time, setTime] = useState('3');
  const [unit, setUnit] = useState<'years' | 'months' | 'days'>('years');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ interest: number; total: number } | null>({
    interest: 2250,
    total: 12250,
  });

  const calculate = () => {
    const P = Number(principal);
    const R = Number(rate);
    const T = Number(time);
    if (!Number.isFinite(P) || P < 0 || !Number.isFinite(R) || R < 0 || !Number.isFinite(T) || T < 0) {
      setError('Enter valid non-negative numbers.');
      return;
    }
    setError(null);
    const years = unit === 'years' ? T : unit === 'months' ? T / 12 : T / 365;
    const interest = (P * R * years) / 100;
    setRes({ interest, total: P + interest });
  };

  const reset = () => {
    setPrincipal('');
    setRate('');
    setTime('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Simple Interest Calculator"
      subtitle="Compute flat interest using SI = (P × R × T) / 100."
      onBack={onBack}
      onReset={reset}
      copyText={res ? fmtNum(res.total, 2) : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClassName}>Principal Amount</label>
          <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Annual Rate (%)</label>
          <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Duration</label>
          <div className="flex gap-2">
            <input type="number" value={time} onChange={(e) => setTime(e.target.value)} className={inputClassName} />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'years' | 'months' | 'days')}
              className="px-2.5 rounded-xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.1] text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="years">Yrs</option>
              <option value="months">Mos</option>
              <option value="days">Days</option>
            </select>
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Simple Interest
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Interest Earned</div>
            <div className="mt-1 text-2xl font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {fmtNum(res.interest, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Maturity</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {fmtNum(res.total, 2)}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}

// 7. Compound Interest Calculator
export function CompoundInterestTool({ onBack, onShowToast }: ToolCommonProps) {
  const [principal, setPrincipal] = useState('10000');
  const [rate, setRate] = useState('8');
  const [years, setYears] = useState('5');
  const [freq, setFreq] = useState('12');
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ interest: number; total: number; effectiveRate: number } | null>({
    interest: 4898.46,
    total: 14898.46,
    effectiveRate: 8.3,
  });

  const calculate = () => {
    const P = Number(principal);
    const r = Number(rate) / 100;
    const t = Number(years);
    const n = Number(freq);

    if (!Number.isFinite(P) || P < 0 || !Number.isFinite(r) || r < 0 || !Number.isFinite(t) || t < 0) {
      setError('Enter valid non-negative numbers.');
      return;
    }
    setError(null);
    const total = P * Math.pow(1 + r / n, n * t);
    const interest = total - P;
    const effectiveRate = (Math.pow(1 + r / n, n) - 1) * 100;
    setRes({ interest, total, effectiveRate });
  };

  const reset = () => {
    setPrincipal('');
    setRate('');
    setYears('');
    setError(null);
    setRes(null);
  };

  return (
    <ToolShell
      title="Compound Interest Calculator"
      subtitle="Calculate compound growth across daily, monthly, quarterly, or annual intervals."
      onBack={onBack}
      onReset={reset}
      copyText={res ? fmtNum(res.total, 2) : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>Principal Amount</label>
          <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Annual Interest Rate (%)</label>
          <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Time (Years)</label>
          <input type="number" step="0.5" value={years} onChange={(e) => setYears(e.target.value)} className={inputClassName} />
        </div>
        <div>
          <label className={labelClassName}>Compounding Frequency</label>
          <select value={freq} onChange={(e) => setFreq(e.target.value)} className={inputClassName}>
            <option value="365">Daily (365/yr)</option>
            <option value="12">Monthly (12/yr)</option>
            <option value="4">Quarterly (4/yr)</option>
            <option value="2">Half-Yearly (2/yr)</option>
            <option value="1">Annually (1/yr)</option>
          </select>
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={calculate} className={`mt-5 ${primaryBtnClassName}`}>
        Calculate Compound Interest
      </button>

      {res && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Future Value</div>
            <div className="mt-1 text-2xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
              {fmtNum(res.total, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Compound Interest</div>
            <div className="mt-1 text-xl font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {fmtNum(res.interest, 2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Effective Annual Rate</div>
            <div className="mt-1 text-xl font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {res.effectiveRate.toFixed(2)}%
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
