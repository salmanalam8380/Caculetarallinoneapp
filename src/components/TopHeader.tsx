import { History, Moon, Settings, Sun, Monitor } from 'lucide-react';
import type { TabId, ThemeMode } from '../types/calculator';
import { NexoraLogo } from './NexoraLogo';

interface TopHeaderProps {
  activeTab: TabId;
  theme: ThemeMode;
  onSelectTab: (tab: TabId) => void;
  onCycleTheme: () => void;
}

export function TopHeader({
  activeTab,
  theme,
  onSelectTab,
  onCycleTheme,
}: TopHeaderProps) {
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const themeLabel =
    theme === 'dark' ? 'Dark theme' : theme === 'light' ? 'Light theme' : 'System theme';

  return (
    <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] bg-white/85 dark:bg-[#080B12]/85 backdrop-blur-xl">
      <button
        type="button"
        onClick={() => onSelectTab('calculator')}
        className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF] rounded-xl py-1 pr-2 cursor-pointer"
      >
        <NexoraLogo className="w-8 h-8 shrink-0" />
        <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
          NEXORA <span className="text-[#0099CC] dark:text-[#00D4FF]">CALC</span>
        </span>
      </button>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectTab('history')}
          aria-label="Calculation History"
          title="Calculation History"
          className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl transition-all active:scale-95 cursor-pointer ${
            activeTab === 'history'
              ? 'bg-[#0099CC]/12 dark:bg-[#00D4FF]/15 text-[#0099CC] dark:text-[#00D4FF]'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <History className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onCycleTheme}
          aria-label={`Switch theme (current: ${themeLabel})`}
          title={`Theme: ${themeLabel}`}
          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-all active:scale-95 cursor-pointer"
        >
          <ThemeIcon className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          aria-label="Settings"
          title="Settings"
          className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl transition-all active:scale-95 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-[#0099CC]/12 dark:bg-[#00D4FF]/15 text-[#0099CC] dark:text-[#00D4FF]'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
