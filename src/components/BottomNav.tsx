import { Calculator, Sigma, Grid2x2, History, Settings } from 'lucide-react';
import type { TabId } from '../types/calculator';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Calculator }[] = [
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'scientific', label: 'Scientific', icon: Sigma },
  { id: 'tools', label: 'Tools', icon: Grid2x2 },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 dark:border-white/[0.07] bg-white/92 dark:bg-[#0B0F19]/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-5 h-16 px-1 sm:px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors cursor-pointer select-none ${
                isActive
                  ? 'text-[#0099CC] dark:text-[#00D4FF]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 w-8 h-0.5 rounded-full bg-[#0099CC] dark:bg-[#00D4FF] shadow-[0_0_10px_#00D4FF]"
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="mt-1 text-[10px] sm:text-[11px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
