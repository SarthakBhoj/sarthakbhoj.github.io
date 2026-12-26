import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useWorldStore } from '../systems/useWorldStore';

export function TravelTransition() {
  const prefersReducedMotion = useReducedMotion();
  const phase = useWorldStore((s) => s.travelPhase);
  const targetName = useWorldStore((s) => s.travelTargetName);

  const active = phase !== 'idle';

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'fading-out' ? 1 : 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.28 }}
          className="pointer-events-auto fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#101821] text-[#D9C9A9]"
        >
          <p className="font-mono text-[10px] tracking-[0.26em] text-[#d95427] uppercase">
            Relocating
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            {targetName}
          </h2>
          <div className="mt-4 h-px w-32 bg-[#d95427]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
