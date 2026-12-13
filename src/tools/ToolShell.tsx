import { ArrowLeft, Copy, Check, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface ToolShellProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  onReset: () => void;
  copyText?: string;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  children: ReactNode;
}

export function ToolShell({
  title,
  subtitle,
  onBack,
  onReset,
  copyText,
  onShowToast,
  children,
}: ToolShellProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!copyText) {
      onShowToast('Calculate a result first to copy', 'info');
      return;
    }
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      onShowToast('Result copied to clipboard');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onShowToast('Clipboard unavailable', 'error');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0F1422] border border-slate-200 dark:border-white/[0.08] hover:border-[#0099CC]/40 dark:hover:border-[#00D4FF]/40 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All Tools
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0F1422] border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>

          {copyText !== undefined && (
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[#0284C7] dark:text-[#00D4FF] bg-[#0099CC]/10 dark:bg-[#00D4FF]/12 border border-[#0099CC]/25 dark:border-[#00D4FF]/25 hover:brightness-110 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              Copy
            </button>
          )}
        </div>
      </div>

      <div className="rounded-[24px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 backdrop-blur-xl p-5 sm:p-6 shadow-xl">
        <div className="pb-4 mb-5 border-b border-slate-200/80 dark:border-white/[0.07]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}

export const inputClassName =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080B12] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/60 focus:border-[#00D4FF] transition-all';

export const labelClassName =
  'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5';

export const primaryBtnClassName =
  'w-full min-h-[48px] px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#00D4FF] via-[#0EA5E9] to-[#3B82F6] text-[#050A14] shadow-[0_8px_24px_-6px_rgba(0,212,255,0.45)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer';
