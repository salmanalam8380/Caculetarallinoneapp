import { useEffect, useState, useCallback } from 'react';
import type { AppSettings, ComplexNumber, HistoryEntry } from '../types/calculator';

const SETTINGS_KEY = 'nexora_calc_settings_v1';
const HISTORY_KEY = 'nexora_calc_history_v1';
const MEMORY_KEY = 'nexora_calc_memory_v1';
const ANS_KEY = 'nexora_calc_ans_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  haptics: true,
  sound: false,
  angleMode: 'DEG',
  precision: 10,
  notation: 'auto',
  thousandsSeparator: true,
  complexMode: true,
};

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...safeReadJSON<Partial<AppSettings>>(SETTINGS_KEY, {}),
  }));

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSetting, resetSettings };
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    safeReadJSON<HistoryEntry[]>(HISTORY_KEY, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const addHistory = useCallback((entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
    setHistory((prev) => {
      // Avoid duplicate consecutive identical entries
      if (
        prev.length > 0 &&
        prev[0].expression === entry.expression &&
        prev[0].result === entry.result
      ) {
        return prev;
      }
      const next: HistoryEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
      };
      return [next, ...prev].slice(0, 250);
    });
  }, []);

  const deleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, addHistory, deleteHistoryItem, clearHistory };
}

export function useMemoryAndAns() {
  const [memory, setMemory] = useState<ComplexNumber | null>(() =>
    safeReadJSON<ComplexNumber | null>(MEMORY_KEY, null)
  );
  const [ans, setAns] = useState<ComplexNumber>(() =>
    safeReadJSON<ComplexNumber>(ANS_KEY, { re: 0, im: 0 })
  );

  useEffect(() => {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
    } catch {
      // Ignore
    }
  }, [memory]);

  useEffect(() => {
    try {
      localStorage.setItem(ANS_KEY, JSON.stringify(ans));
    } catch {
      // Ignore
    }
  }, [ans]);

  return { memory, setMemory, ans, setAns };
}
