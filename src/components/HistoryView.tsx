import { useState, useMemo } from 'react';
import {
  Search,
  Trash2,
  Copy,
  RotateCcw,
  History as HistoryIcon,
} from 'lucide-react';
import type { HistoryEntry } from '../types/calculator';
import { ConfirmDialog } from './ConfirmDialog';

interface HistoryViewProps {
  history: HistoryEntry[];
  onReuse: (expression: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryView({
  history,
  onReuse,
  onDelete,
  onClearAll,
  onShowToast,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.expression.toLowerCase().includes(q) ||
        item.result.toLowerCase().includes(q)
    );
  }, [history, query]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onShowToast(`Copied: ${text}`);
    } catch {
      onShowToast('Clipboard unavailable', 'error');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Calculation History
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {history.length} saved {history.length === 1 ? 'calculation' : 'calculations'} stored locally on this device.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/18 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="relative mb-5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search expressions or answers..."
            aria-label="Search history"
            className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/60"
          />
        </div>
      )}

      {history.length === 0 ? (
        <div className="rounded-[24px] border border-slate-200 dark:border-white/[0.08] bg-white/85 dark:bg-[#0D121F]/85 p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-white/[0.05] flex items-center justify-center text-slate-400">
            <HistoryIcon className="w-7 h-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            No history yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Evaluated expressions from the Standard or Scientific calculator appear here automatically.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[22px] border border-slate-200 dark:border-white/[0.08] bg-white/85 dark:bg-[#0D121F]/85 p-10 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No matching entries
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            No calculations matched &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="rounded-[20px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#0099CC]/35 dark:hover:border-[#00D4FF]/35 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                  <span>{formatTimestamp(entry.timestamp)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{entry.angleMode}</span>
                </div>
                <div className="mt-1.5 text-sm font-mono text-slate-600 dark:text-slate-400 break-all">
                  {entry.expression}
                </div>
                <div className="mt-0.5 text-xl sm:text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums break-all">
                  = {entry.result}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => onReuse(entry.expression)}
                  title="Reuse in Calculator"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium bg-[#0099CC]/10 dark:bg-[#00D4FF]/12 text-[#0284C7] dark:text-[#00D4FF] hover:brightness-110 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reuse
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(entry.result)}
                  aria-label="Copy result"
                  title="Copy result"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-[#0099CC] dark:hover:text-[#00D4FF] transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(entry.id);
                    onShowToast('Entry deleted', 'info');
                  }}
                  aria-label="Delete entry"
                  title="Delete entry"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all history?"
        message="This will permanently delete all saved calculation entries from this device. This action cannot be undone."
        confirmLabel="Clear History"
        onConfirm={() => {
          onClearAll();
          setConfirmClearOpen(false);
          onShowToast('All calculation history cleared', 'info');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
