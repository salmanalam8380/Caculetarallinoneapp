import { useState, useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { ToolShell, inputClassName, labelClassName } from './ToolShell';

interface UnitConverterToolProps {
  onBack: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

type CategoryId =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'time'
  | 'data'
  | 'speed';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

const linearUnit = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (b) => b / factor,
});

const UNIT_CATEGORIES: Record<CategoryId, { title: string; units: UnitDef[] }> = {
  length: {
    title: 'Length',
    units: [
      linearUnit('mm', 'Millimeter', 'mm', 0.001),
      linearUnit('cm', 'Centimeter', 'cm', 0.01),
      linearUnit('m', 'Meter', 'm', 1),
      linearUnit('km', 'Kilometer', 'km', 1000),
      linearUnit('inch', 'Inch', 'in', 0.0254),
      linearUnit('feet', 'Feet', 'ft', 0.3048),
      linearUnit('yard', 'Yard', 'yd', 0.9144),
      linearUnit('mile', 'Mile', 'mi', 1609.344),
    ],
  },
  weight: {
    title: 'Weight',
    units: [
      linearUnit('mg', 'Milligram', 'mg', 0.000001),
      linearUnit('g', 'Gram', 'g', 0.001),
      linearUnit('kg', 'Kilogram', 'kg', 1),
      linearUnit('tonne', 'Metric Tonne', 't', 1000),
      linearUnit('pound', 'Pound', 'lb', 0.45359237),
      linearUnit('ounce', 'Ounce', 'oz', 0.028349523125),
    ],
  },
  temperature: {
    title: 'Temperature',
    units: [
      {
        id: 'celsius',
        label: 'Celsius',
        symbol: '°C',
        toBase: (c) => c,
        fromBase: (c) => c,
      },
      {
        id: 'fahrenheit',
        label: 'Fahrenheit',
        symbol: '°F',
        toBase: (f) => ((f - 32) * 5) / 9,
        fromBase: (c) => (c * 9) / 5 + 32,
      },
      {
        id: 'kelvin',
        label: 'Kelvin',
        symbol: 'K',
        toBase: (k) => k - 273.15,
        fromBase: (c) => c + 273.15,
      },
    ],
  },
  area: {
    title: 'Area',
    units: [
      linearUnit('sqm', 'Square meter', 'm²', 1),
      linearUnit('sqkm', 'Square kilometer', 'km²', 1_000_000),
      linearUnit('acre', 'Acre', 'ac', 4046.8564224),
      linearUnit('hectare', 'Hectare', 'ha', 10_000),
      linearUnit('sqft', 'Square feet', 'ft²', 0.09290304),
    ],
  },
  volume: {
    title: 'Volume',
    units: [
      linearUnit('ml', 'Milliliter', 'ml', 0.001),
      linearUnit('liter', 'Liter', 'L', 1),
      linearUnit('gallon', 'Gallon (US)', 'gal', 3.785411784),
      linearUnit('m3', 'Cubic meter', 'm³', 1000),
    ],
  },
  time: {
    title: 'Time',
    units: [
      linearUnit('sec', 'Seconds', 's', 1),
      linearUnit('min', 'Minutes', 'min', 60),
      linearUnit('hr', 'Hours', 'hr', 3600),
      linearUnit('day', 'Days', 'd', 86400),
      linearUnit('week', 'Weeks', 'wk', 604800),
    ],
  },
  data: {
    title: 'Data',
    units: [
      linearUnit('byte', 'Byte', 'B', 1),
      linearUnit('kb', 'Kilobyte (KB)', 'KB', 1024),
      linearUnit('mb', 'Megabyte (MB)', 'MB', 1024 ** 2),
      linearUnit('gb', 'Gigabyte (GB)', 'GB', 1024 ** 3),
      linearUnit('tb', 'Terabyte (TB)', 'TB', 1024 ** 4),
    ],
  },
  speed: {
    title: 'Speed',
    units: [
      linearUnit('ms', 'Meters / sec', 'm/s', 1),
      linearUnit('kmh', 'Kilometers / hr', 'km/h', 1 / 3.6),
      linearUnit('mph', 'Miles / hr', 'mph', 0.44704),
    ],
  },
};

function formatUnitVal(n: number): string {
  if (!Number.isFinite(n)) return 'Overflow';
  if (Math.abs(n) < 1e-12) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(n.toPrecision(10)).toString();
}

export function UnitConverterTool({ onBack, onShowToast }: UnitConverterToolProps) {
  const [category, setCategory] = useState<CategoryId>('length');
  const [valueStr, setValueStr] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mile');

  const activeCategory = UNIT_CATEGORIES[category];

  const handleCategoryChange = (cat: CategoryId) => {
    setCategory(cat);
    const units = UNIT_CATEGORIES[cat].units;
    setFromUnit(units[0].id);
    setToUnit(units[1]?.id || units[0].id);
  };

  const fromDef = useMemo(
    () => activeCategory.units.find((u) => u.id === fromUnit) || activeCategory.units[0],
    [activeCategory, fromUnit]
  );

  const toDef = useMemo(
    () => activeCategory.units.find((u) => u.id === toUnit) || activeCategory.units[1] || activeCategory.units[0],
    [activeCategory, toUnit]
  );

  const numericInput = Number(valueStr);
  const isValid = valueStr.trim() !== '' && Number.isFinite(numericInput);

  const convertedValue = useMemo(() => {
    if (!isValid) return '';
    const base = fromDef.toBase(numericInput);
    const out = toDef.fromBase(base);
    return formatUnitVal(out);
  }, [isValid, numericInput, fromDef, toDef]);

  const swapUnits = () => {
    setFromUnit(toDef.id);
    setToUnit(fromDef.id);
  };

  const reset = () => {
    setValueStr('1');
    setFromUnit(activeCategory.units[0].id);
    setToUnit(activeCategory.units[1]?.id || activeCategory.units[0].id);
  };

  return (
    <ToolShell
      title="Advanced Unit Converter"
      subtitle="Instant precision conversions across 8 scientific and everyday measurement categories."
      onBack={onBack}
      onReset={reset}
      copyText={convertedValue ? `${convertedValue} ${toDef.symbol}` : undefined}
      onShowToast={onShowToast}
    >
      {/* Category Selector */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mb-5">
        {(Object.keys(UNIT_CATEGORIES) as CategoryId[]).map((catId) => (
          <button
            key={catId}
            type="button"
            onClick={() => handleCategoryChange(catId)}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer truncate ${
              category === catId
                ? 'bg-[#0099CC]/15 dark:bg-[#00D4FF]/18 text-[#0099CC] dark:text-[#00D4FF] border border-[#0099CC]/40 dark:border-[#00D4FF]/40'
                : 'bg-slate-100 dark:bg-[#080B12] text-slate-600 dark:text-slate-400 border border-transparent hover:border-slate-300 dark:hover:border-white/10'
            }`}
          >
            {UNIT_CATEGORIES[catId].title}
          </button>
        ))}
      </div>

      {/* Input & Unit Pair */}
      <div className="space-y-4">
        <div>
          <label className={labelClassName}>Value ({fromDef.label})</label>
          <input
            type="number"
            value={valueStr}
            onChange={(e) => setValueStr(e.target.value)}
            placeholder="Enter value"
            className={`${inputClassName} text-lg font-semibold`}
          />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-3">
          <div>
            <label className={labelClassName}>From</label>
            <select
              value={fromDef.id}
              onChange={(e) => setFromUnit(e.target.value)}
              className={inputClassName}
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swapUnits}
            aria-label="Swap units"
            title="Swap units"
            className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#141C2F] border border-slate-200 dark:border-white/[0.1] text-[#0099CC] dark:text-[#00D4FF] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div>
            <label className={labelClassName}>To</label>
            <select
              value={toDef.id}
              onChange={(e) => setToUnit(e.target.value)}
              className={inputClassName}
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Primary Result */}
      <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.08]">
        <div className="text-xs text-slate-500 dark:text-slate-400">Converted Result</div>
        <div className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#0099CC] dark:text-[#00D4FF] tabular-nums break-all">
          {isValid ? `${convertedValue} ${toDef.symbol}` : '—'}
        </div>
      </div>

      {/* All Equivalent Units Reference */}
      {isValid && (
        <div className="mt-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            All {activeCategory.title} Equivalents
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {activeCategory.units.map((u) => {
              const val = formatUnitVal(u.fromBase(fromDef.toBase(numericInput)));
              return (
                <div
                  key={u.id}
                  className="px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {u.label}
                  </div>
                  <div className="mt-0.5 text-sm font-mono font-semibold text-slate-900 dark:text-white tabular-nums truncate">
                    {val} {u.symbol}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ToolShell>
  );
}
