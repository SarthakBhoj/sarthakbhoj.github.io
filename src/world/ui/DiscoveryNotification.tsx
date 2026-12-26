import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useWorldStore } from '../systems/useWorldStore';

export function DiscoveryNotification() {
  const prefersReducedMotion = useReducedMotion();
  const toast = useWorldStore((s) => s.discoveryToast);
  const dismiss = useWorldStore((s) => s.dismissDiscoveryToast);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
          role="status"
          className="fixed top-18 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 border border-[#E88745] bg-[#101821]/95 px-4 py-2.5 text-[#D9C9A9] shadow-[0_14px_30px_rgba(0,0,0,0.55)] backdrop-blur-sm"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#E88745] text-[#101821]">
            <Check className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="font-mono text-[9px] tracking-[0.22em] text-[#E88745] uppercase">
              Sector Discovered
            </p>
            <p className="font-display text-sm font-bold leading-tight">
              {toast.code} — {toast.name}
            </p>
            <p className="font-mono text-[9px] text-[#D9C9A9]/70 uppercase">
              {toast.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss discovery alert"
            onClick={dismiss}
            className="ml-2 text-[#D9C9A9]/55 hover:text-[#D9C9A9]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
