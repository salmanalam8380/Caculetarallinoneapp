import { Check, AlertCircle, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'error' | 'info';
}

export function ToastContainer({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-sm"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error'
              ? AlertCircle
              : toast.type === 'info'
              ? Info
              : Check;
          const colorClass =
            toast.type === 'error'
              ? 'border-rose-500/30 bg-rose-950/90 text-rose-100'
              : 'border-[#00D4FF]/30 bg-white/95 dark:bg-[#111827]/95 text-slate-900 dark:text-slate-100';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border shadow-lg backdrop-blur-md text-sm font-medium ${colorClass}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  toast.type === 'error' ? 'text-rose-400' : 'text-[#0099CC] dark:text-[#00D4FF]'
                }`}
              />
              <span className="truncate">{toast.text}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
