import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ArrowLeftRight, Wifi, WifiOff } from 'lucide-react';
import { ToolShell, inputClassName, labelClassName, primaryBtnClassName } from './ToolShell';

interface ToolCommonProps {
  onBack: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

// 17. Number System Converter (Binary, Octal, Decimal, Hexadecimal)
export function NumberSystemTool({ onBack, onShowToast }: ToolCommonProps) {
  const [dec, setDec] = useState('255');
  const [bin, setBin] = useState('11111111');
  const [oct, setOct] = useState('377');
  const [hex, setHex] = useState('FF');
  const [error, setError] = useState<string | null>(null);

  const syncFromBigInt = (val: bigint) => {
    const isNeg = val < 0n;
    const abs = isNeg ? -val : val;
    const prefix = isNeg ? '-' : '';
    setDec(`${prefix}${abs.toString(10)}`);
    setBin(`${prefix}${abs.toString(2)}`);
    setOct(`${prefix}${abs.toString(8)}`);
    setHex(`${prefix}${abs.toString(16).toUpperCase()}`);
  };

  const handleChange = (base: 2 | 8 | 10 | 16, raw: string) => {
    const clean = raw.trim().toUpperCase();
    if (base === 10) setDec(raw);
    if (base === 2) setBin(raw);
    if (base === 8) setOct(raw);
    if (base === 16) setHex(raw);

    if (!clean || clean === '-') {
      setError(null);
      if (!clean) {
        setDec('');
        setBin('');
        setOct('');
        setHex('');
      }
      return;
    }

    const patterns: Record<number, RegExp> = {
      2: /^-?[01]+$/,
      8: /^-?[0-7]+$/,
      10: /^-?[0-9]+$/,
      16: /^-?[0-9A-F]+$/,
    };

    if (!patterns[base].test(clean)) {
      setError(`Invalid base-${base} integer.`);
      return;
    }

    try {
      const isNeg = clean.startsWith('-');
      const digits = isNeg ? clean.slice(1) : clean;
      const prefix = base === 2 ? '0b' : base === 8 ? '0o' : base === 16 ? '0x' : '';
      const parsed = BigInt(`${prefix}${digits}`);
      setError(null);
      syncFromBigInt(isNeg ? -parsed : parsed);
    } catch {
      setError(`Invalid base-${base} integer.`);
    }
  };

  const reset = () => {
    setDec('');
    setBin('');
    setOct('');
    setHex('');
    setError(null);
  };

  return (
    <ToolShell
      title="Number System Converter"
      subtitle="Real-time synchronized conversion across Binary, Octal, Decimal, and Hexadecimal."
      onBack={onBack}
      onReset={reset}
      copyText={hex ? `DEC: ${dec} | HEX: ${hex} | BIN: ${bin}` : undefined}
      onShowToast={onShowToast}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClassName}>Decimal (Base 10)</label>
          <input
            type="text"
            value={dec}
            onChange={(e) => handleChange(10, e.target.value)}
            placeholder="e.g. 255"
            className={inputClassName}
          />
        </div>
        <div>
          <label className={labelClassName}>Hexadecimal (Base 16)</label>
          <input
            type="text"
            value={hex}
            onChange={(e) => handleChange(16, e.target.value)}
            placeholder="e.g. FF"
            className={inputClassName}
          />
        </div>
        <div>
          <label className={labelClassName}>Binary (Base 2)</label>
          <input
            type="text"
            value={bin}
            onChange={(e) => handleChange(2, e.target.value)}
            placeholder="e.g. 11111111"
            className={inputClassName}
          />
        </div>
        <div>
          <label className={labelClassName}>Octal (Base 8)</label>
          <input
            type="text"
            value={oct}
            onChange={(e) => handleChange(8, e.target.value)}
            placeholder="e.g. 377"
            className={inputClassName}
          />
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}
    </ToolShell>
  );
}

// 18. Currency Converter (Live fetch with honest Offline Reference fallback)
const CURRENCIES: { code: string; name: string }[] = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'SGD', name: 'Singapore Dollar' },
];

// Clearly marked offline reference snapshot relative to USD when network is unavailable
const OFFLINE_SNAPSHOT_RATES_USD: Record<string, number> = {
  USD: 1,
  INR: 84.5,
  EUR: 0.94,
  GBP: 0.79,
  JPY: 153.2,
  AED: 3.6725,
  AUD: 1.54,
  CAD: 1.4,
  CHF: 0.88,
  CNY: 7.24,
  SGD: 1.34,
};

export function CurrencyTool({ onBack, onShowToast }: ToolCommonProps) {
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const [rates, setRates] = useState<Record<string, number>>(OFFLINE_SNAPSHOT_RATES_USD);
  const [rateSource, setRateSource] = useState<'live' | 'offline'>('offline');
  const [lastUpdated, setLastUpdated] = useState<string>('Offline reference snapshot');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLiveRates = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!resp.ok) throw new Error('Network response not ok');
      const data = (await resp.json()) as {
        result?: string;
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (data.result === 'success' && data.rates) {
        setRates(data.rates);
        setRateSource('live');
        setLastUpdated(
          data.time_last_update_utc
            ? `Live (${new Date(data.time_last_update_utc).toLocaleDateString()})`
            : 'Live Exchange Rates'
        );
      } else {
        throw new Error('Invalid API payload');
      }
    } catch {
      setRateSource('offline');
      setLastUpdated('Offline reference rates (network unavailable)');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveRates();
  }, [fetchLiveRates]);

  const numAmount = Number(amount);
  const isValid = amount.trim() !== '' && Number.isFinite(numAmount) && numAmount >= 0;

  const fromRate = rates[from] ?? 1;
  const toRate = rates[to] ?? 1;
  const converted = isValid ? (numAmount / fromRate) * toRate : 0;
  const unitRate = toRate / fromRate;

  const handleCalculate = () => {
    if (!isValid) {
      setError('Enter a valid non-negative currency amount.');
      return;
    }
    setError(null);
  };

  const reset = () => {
    setAmount('100');
    setFrom('USD');
    setTo('INR');
    setError(null);
  };

  return (
    <ToolShell
      title="Currency Converter"
      subtitle="Multi-currency converter with explicit live or offline rate status."
      onBack={onBack}
      onReset={reset}
      copyText={isValid ? `${converted.toFixed(2)} ${to}` : undefined}
      onShowToast={onShowToast}
    >
      {/* Honest Rate Source Banner */}
      <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          {rateSource === 'live' ? (
            <Wifi className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <span
            className={`font-semibold ${
              rateSource === 'live'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {rateSource === 'live' ? 'Live Rates' : 'Offline Reference'}
          </span>
          <span className="text-slate-500 dark:text-slate-400">· {lastUpdated}</span>
        </div>

        <button
          type="button"
          onClick={fetchLiveRates}
          disabled={loading}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0099CC] dark:text-[#00D4FF] hover:underline disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Updating...' : 'Refresh'}
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className={labelClassName}>Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError(null);
            }}
            className={`${inputClassName} text-lg font-semibold`}
          />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-3">
          <div>
            <label className={labelClassName}>From</label>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={inputClassName}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap currencies"
            className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#141C2F] border border-slate-200 dark:border-white/[0.1] text-[#0099CC] dark:text-[#00D4FF] active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div>
            <label className={labelClassName}>To</label>
            <select value={to} onChange={(e) => setTo(e.target.value)} className={inputClassName}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-xs font-medium text-rose-500">{error}</p>}

      <button type="button" onClick={handleCalculate} className={`mt-5 ${primaryBtnClassName}`}>
        Convert Currency
      </button>

      <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
        <div className="text-xs text-slate-500 dark:text-slate-400">Converted Amount</div>
        <div className="mt-1 text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums">
          {isValid
            ? `${new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(converted)} ${to}`
            : '—'}
        </div>
        <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
          1 {from} = {unitRate.toFixed(4)} {to} ({rateSource === 'live' ? 'Live' : 'Offline reference'})
        </div>
      </div>
    </ToolShell>
  );
}
