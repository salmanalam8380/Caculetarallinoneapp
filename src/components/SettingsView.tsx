import { useState } from 'react';
import {
  Moon,
  Sun,
  Monitor,
  Trash2,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  AngleMode,
  AppSettings,
  HistoryEntry,
  NotationMode,
  ThemeMode,
} from '../types/calculator';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsViewProps {
  settings: AppSettings;
  history: HistoryEntry[];
  onUpdateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onResetSettings: () => void;
  onClearHistory: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked
          ? 'bg-[#0099CC] dark:bg-[#00D4FF]'
          : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export function SettingsView({
  settings,
  history,
  onUpdateSetting,
  onResetSettings,
  onClearHistory,
  onShowToast,
}: SettingsViewProps) {
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const exportHistory = () => {
    if (history.length === 0) {
      onShowToast('No history entries to export', 'info');
      return;
    }
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-calc-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('History exported as JSON');
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize theme, precision, feedback, and local data preferences.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'system', label: 'System', icon: Monitor },
            ] as { id: ThemeMode; label: string; icon: typeof Moon }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = settings.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUpdateSetting('theme', item.id)}
                className={`min-h-[46px] px-3 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0099CC]/12 dark:bg-[#00D4FF]/15 border-[#0099CC] dark:border-[#00D4FF] text-[#0099CC] dark:text-[#00D4FF]'
                    : 'bg-slate-50 dark:bg-[#080B12] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Feedback */}
      <section className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Tactile & Audio Feedback
        </h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Haptic Feedback
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Subtle vibration on supported mobile devices
            </div>
          </div>
          <ToggleSwitch
            checked={settings.haptics}
            onChange={(val) => onUpdateSetting('haptics', val)}
            label="Toggle haptic feedback"
          />
        </div>

        <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Button Click Sound
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Soft synthesized acoustic key tone
            </div>
          </div>
          <ToggleSwitch
            checked={settings.sound}
            onChange={(val) => onUpdateSetting('sound', val)}
            label="Toggle button click sound"
          />
        </div>
      </section>

      {/* Calculation Engine */}
      <section className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-5 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Calculation Engine & Formatting
        </h2>

        {/* Angle Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Angle Unit
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Used by sin, cos, tan, and inverse trigonometric functions
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12]">
            {(['DEG', 'RAD'] as AngleMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateSetting('angleMode', m)}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  settings.angleMode === m
                    ? 'bg-white dark:bg-[#161F33] text-[#0099CC] dark:text-[#00D4FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Decimal Precision */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Decimal Precision
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Maximum significant digits shown in results
              </div>
            </div>
            <span className="font-mono text-sm font-bold text-[#0099CC] dark:text-[#00D4FF]">
              {settings.precision} digits
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={14}
            value={settings.precision}
            onChange={(e) => onUpdateSetting('precision', Number(e.target.value))}
            aria-label="Decimal precision"
            className="w-full accent-[#00D4FF] cursor-pointer"
          />
        </div>

        {/* Scientific Notation Preference */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Scientific Notation
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Control exponential formatting in calculator output
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12]">
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'scientific', label: 'Sci' },
                { id: 'fixed', label: 'Fixed' },
              ] as { id: NotationMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSetting('notation', opt.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  settings.notation === opt.id
                    ? 'bg-white dark:bg-[#161F33] text-[#0099CC] dark:text-[#00D4FF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thousands Separator */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Number Grouping (1,000)
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Format large numbers with thousands commas
            </div>
          </div>
          <ToggleSwitch
            checked={settings.thousandsSeparator}
            onChange={(val) => onUpdateSetting('thousandsSeparator', val)}
            label="Toggle thousands separator"
          />
        </div>

        {/* Complex Numbers Mode */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Complex Number Support (a + bi)
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Allow imaginary results like √(-4) = 2i
            </div>
          </div>
          <ToggleSwitch
            checked={settings.complexMode}
            onChange={(val) => onUpdateSetting('complexMode', val)}
            label="Toggle complex number support"
          />
        </div>
      </section>

      {/* History & Data Management */}
      <section className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          History & Data Management
        </h2>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={exportHistory}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export History ({history.length})
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearHistory(true)}
            disabled={history.length === 0}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/18 disabled:opacity-45 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Settings
          </button>
        </div>
      </section>

      {/* About & Privacy */}
      <section className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/90 dark:bg-[#0D121F]/90 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAbout((v) => !v)}
          className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            About NEXORA CALC
          </span>
          {showAbout ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {showAbout && (
          <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200/70 dark:border-white/[0.06] pt-3">
            NEXORA CALC is an offline-first scientific computation suite built with a deterministic recursive-descent math parser, complex number algebra, exact rational fractions, and 18 specialized financial, statistical, date, and engineering calculators.
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowPrivacy((v) => !v)}
          className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between text-left border-t border-slate-200/70 dark:border-white/[0.06] hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Privacy Policy
          </span>
          {showPrivacy ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {showPrivacy && (
          <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200/70 dark:border-white/[0.06] pt-3">
            All calculations, history entries, memory registers, and settings are stored strictly locally in your browser via Local Storage. No personal data, equations, or analytics are transmitted to external servers. Only the optional Currency Converter requests public exchange rates when online, and falls back to offline reference rates otherwise.
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmClearHistory}
        title="Clear calculation history?"
        message="This will permanently erase all saved expressions and answers on this device."
        confirmLabel="Clear History"
        onConfirm={() => {
          onClearHistory();
          setConfirmClearHistory(false);
          onShowToast('History cleared', 'info');
        }}
        onCancel={() => setConfirmClearHistory(false)}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset all settings?"
        message="Restore theme, angle mode, precision, and feedback toggles to their default configuration."
        confirmLabel="Reset Defaults"
        onConfirm={() => {
          onResetSettings();
          setConfirmReset(false);
          onShowToast('Settings restored to defaults', 'info');
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
