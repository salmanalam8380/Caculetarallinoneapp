/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TopHeader } from './components/TopHeader';
import { BottomNav } from './components/BottomNav';
import { CalculatorView } from './components/CalculatorView';
import { ToolsDashboard } from './components/ToolsDashboard';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { useHistory, useMemoryAndAns, useSettings } from './store/useAppStorage';
import type { TabId, ThemeMode } from './types/calculator';
import type { ToolId } from './tools/toolsRegistry';

export default function App() {
  const { settings, updateSetting, resetSettings } = useSettings();
  const { history, addHistory, deleteHistoryItem, clearHistory } = useHistory();
  const { memory, setMemory, ans, setAns } = useMemoryAndAns();

  const [activeTab, setActiveTab] = useState<TabId>('calculator');
  const [selectedTool, setSelectedTool] = useState<ToolId | null>(null);
  const [injectedExpression, setInjectedExpression] = useState<{ expr: string; key: number } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2200);
  }, []);

  const handleSelectTab = useCallback((tab: TabId) => {
    if (tab === 'tools') {
      setSelectedTool(null);
    }
    setActiveTab(tab);
  }, []);

  const handleCycleTheme = useCallback(() => {
    const order: ThemeMode[] = ['dark', 'light', 'system'];
    const idx = order.indexOf(settings.theme);
    const next = order[(idx + 1) % order.length];
    updateSetting('theme', next);
    showToast(`Theme: ${next.charAt(0).toUpperCase() + next.slice(1)}`, 'info');
  }, [settings.theme, updateSetting, showToast]);

  const handleReuseFromHistory = useCallback((expression: string) => {
    setInjectedExpression({ expr: expression, key: Date.now() });
    setActiveTab('calculator');
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F3F6FB] dark:bg-[#080B12] text-slate-900 dark:text-slate-100 relative overflow-x-hidden">
      {/* Subtle Ambient Background Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-40 left-1/4 w-[520px] h-[360px] rounded-full bg-[#00D4FF]/[0.06] dark:bg-[#00D4FF]/[0.07] blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-indigo-500/[0.06] dark:bg-indigo-600/[0.08] blur-[130px]" />
      </div>

      <TopHeader
        activeTab={activeTab}
        theme={settings.theme}
        onSelectTab={handleSelectTab}
        onCycleTheme={handleCycleTheme}
      />

      <ToastContainer toasts={toasts} />

      <main className="relative z-10 flex-1 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab === 'tools' && selectedTool ? `tool-${selectedTool}` : activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {(activeTab === 'calculator' || activeTab === 'scientific') && (
              <CalculatorView
                mode={activeTab === 'scientific' ? 'scientific' : 'standard'}
                settings={settings}
                onUpdateAngleMode={(m) => updateSetting('angleMode', m)}
                memory={memory}
                setMemory={setMemory}
                ans={ans}
                setAns={setAns}
                history={history}
                onAddHistory={addHistory}
                onOpenHistory={() => setActiveTab('history')}
                injectedExpression={injectedExpression}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'tools' && (
              <ToolsDashboard
                selectedTool={selectedTool}
                onSelectTool={setSelectedTool}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                history={history}
                onReuse={handleReuseFromHistory}
                onDelete={deleteHistoryItem}
                onClearAll={clearHistory}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                history={history}
                onUpdateSetting={updateSetting}
                onResetSettings={resetSettings}
                onClearHistory={clearHistory}
                onShowToast={showToast}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
