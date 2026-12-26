import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useWindowStore } from '../../store/useWindowStore';

export function ToastStack() {
  const prefersReducedMotion = useReducedMotion();
  const toasts = useWindowStore((s) => s.toasts);
  const dismissToast = useWindowStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-12 right-4 z-[90] flex w-72 max-w-[calc(100vw-32px)] flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className={`pointer-events-auto flex items-start justify-between gap-3 border px-3 py-2.5 shadow-[4px_4px_0px_rgba(21,22,24,0.18)] ${
              toast.tone === 'accent'
                ? 'border-[#d95427] bg-[#151618] text-[#f6f3ed]'
                : 'border-[#161719] bg-[#f6f3ed] text-[#161719]'
            }`}
          >
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-medium tracking-wide uppercase">
                {toast.title}
              </p>
              {toast.detail && (
                <p
                  className={`mt-0.5 text-[11px] ${
                    toast.tone === 'accent' ? 'text-[#f6f3ed]/75' : 'text-[#5a5751]'
                  }`}
                >
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="shrink-0 opacity-60 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

