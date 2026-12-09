import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-[#00E5A8]/40',
    accent: 'text-[#00E5A8]',
  },
  info: {
    icon: Info,
    border: 'border-[#00B8FF]/40',
    accent: 'text-[#00B8FF]',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-[#FFB020]/40',
    accent: 'text-[#FFB020]',
  },
  danger: {
    icon: ShieldAlert,
    border: 'border-[#FF4D6D]/40',
    accent: 'text-[#FF4D6D]',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => {
            const cfg = STYLES[toast.type] || STYLES.info;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                className={`pointer-events-auto glass-card ${cfg.border} rounded-xl px-4 py-3 flex items-start gap-3 shadow-xl`}
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.accent}`} />
                <p className="text-sm text-slate-800 dark:text-slate-100 flex-1 leading-snug">
                  {toast.message}
                </p>
                <button
                  onClick={() => dismiss(toast.id)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
