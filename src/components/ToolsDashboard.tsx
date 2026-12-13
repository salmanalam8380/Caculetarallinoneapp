import { useState, useMemo } from 'react';
import {
  Percent,
  Receipt,
  Tag,
  Landmark,
  Wallet,
  TrendingUp,
  Layers,
  Cake,
  CalendarRange,
  HeartPulse,
  FlaskConical,
  Divide,
  Scale,
  Sigma,
  BarChart3,
  Ruler,
  Binary,
  Coins,
  Search,
  ChevronRight,
} from 'lucide-react';
import { TOOLS_REGISTRY, type ToolCategory, type ToolId } from '../tools/toolsRegistry';
import {
  PercentageTool,
  GstTool,
  DiscountTool,
  EmiTool,
  LoanTool,
  SimpleInterestTool,
  CompoundInterestTool,
} from '../tools/FinanceTools';
import {
  AgeTool,
  DateDiffTool,
  BmiTool,
  ScientificNotationTool,
  FractionTool,
  RatioTool,
  AverageTool,
  StatisticsTool,
} from '../tools/DateHealthMathTools';
import { UnitConverterTool } from '../tools/UnitConverterTool';
import { NumberSystemTool, CurrencyTool } from '../tools/NumberSystemAndCurrencyTools';

interface ToolsDashboardProps {
  selectedTool: ToolId | null;
  onSelectTool: (tool: ToolId | null) => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const TOOL_ICONS: Record<ToolId, typeof Percent> = {
  percentage: Percent,
  gst: Receipt,
  discount: Tag,
  emi: Landmark,
  loan: Wallet,
  'simple-interest': TrendingUp,
  'compound-interest': Layers,
  age: Cake,
  'date-diff': CalendarRange,
  bmi: HeartPulse,
  'scientific-notation': FlaskConical,
  fraction: Divide,
  ratio: Scale,
  average: Sigma,
  statistics: BarChart3,
  'unit-converter': Ruler,
  'number-system': Binary,
  currency: Coins,
};

const CATEGORIES: ToolCategory[] = ['All', 'Finance', 'Math & Stats', 'Converters', 'Date & Health'];

export function ToolsDashboard({
  selectedTool,
  onSelectTool,
  onShowToast,
}: ToolsDashboardProps) {
  const [category, setCategory] = useState<ToolCategory>('All');
  const [query, setQuery] = useState('');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      const catMatch = category === 'All' || tool.category === category;
      const qMatch =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, query]);

  if (selectedTool) {
    const commonProps = {
      onBack: () => onSelectTool(null),
      onShowToast,
    };
    switch (selectedTool) {
      case 'percentage':
        return <PercentageTool {...commonProps} />;
      case 'gst':
        return <GstTool {...commonProps} />;
      case 'discount':
        return <DiscountTool {...commonProps} />;
      case 'emi':
        return <EmiTool {...commonProps} />;
      case 'loan':
        return <LoanTool {...commonProps} />;
      case 'simple-interest':
        return <SimpleInterestTool {...commonProps} />;
      case 'compound-interest':
        return <CompoundInterestTool {...commonProps} />;
      case 'age':
        return <AgeTool {...commonProps} />;
      case 'date-diff':
        return <DateDiffTool {...commonProps} />;
      case 'bmi':
        return <BmiTool {...commonProps} />;
      case 'scientific-notation':
        return <ScientificNotationTool {...commonProps} />;
      case 'fraction':
        return <FractionTool {...commonProps} />;
      case 'ratio':
        return <RatioTool {...commonProps} />;
      case 'average':
        return <AverageTool {...commonProps} />;
      case 'statistics':
        return <StatisticsTool {...commonProps} />;
      case 'unit-converter':
        return <UnitConverterTool {...commonProps} />;
      case 'number-system':
        return <NumberSystemTool {...commonProps} />;
      case 'currency':
        return <CurrencyTool {...commonProps} />;
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            All-in-One Calculators
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            18 precision financial, engineering, date, statistical, and conversion tools.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools..."
            aria-label="Search tools"
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/60"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              category === cat
                ? 'bg-[#0099CC] dark:bg-[#00D4FF] text-white dark:text-[#050A14] shadow-sm'
                : 'bg-white dark:bg-[#0D121F] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="rounded-[22px] border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#0D121F]/80 p-10 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No matching tools found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search filter or switching categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-4 min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium bg-[#0099CC]/12 dark:bg-[#00D4FF]/15 text-[#0099CC] dark:text-[#00D4FF] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredTools.map((tool) => {
            const Icon = TOOL_ICONS[tool.id];
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className="group text-left rounded-[20px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-4 sm:p-5 hover:border-[#0099CC]/50 dark:hover:border-[#00D4FF]/45 hover:shadow-[0_14px_34px_-16px_rgba(0,212,255,0.28)] active:scale-[0.985] transition-all cursor-pointer flex items-start gap-3.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#00D4FF]/15 to-indigo-500/15 border border-[#00D4FF]/20 flex items-center justify-center shrink-0 text-[#0284C7] dark:text-[#00D4FF]">
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate group-hover:text-[#0099CC] dark:group-hover:text-[#00D4FF] transition-colors">
                      {tool.title}
                    </h2>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#00D4FF] transition-all shrink-0" />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {tool.description}
                  </p>
                  <div className="mt-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {tool.category}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
