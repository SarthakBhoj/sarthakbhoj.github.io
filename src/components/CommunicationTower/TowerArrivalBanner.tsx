import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Radio, X } from 'lucide-react';
import { useWorldStore } from '../../world/systems/useWorldStore';

export function TowerArrivalBanner() {
  const prefersReducedMotion = useReducedMotion();
  const sceneArea = useWorldStore((s) => s.sceneArea);
  const travelPhase = useWorldStore((s) => s.travelPhase);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const quickAccessStation = useWorldStore((s) => s.quickAccessStation);
  const showBanner = useWorldStore((s) => s.showTowerArrivalBanner);
  const dismissTowerArrival = useWorldStore((s) => s.dismissTowerArrival);

  const visible =
    sceneArea === 'tower' &&
    travelPhase === 'idle' &&
    towerConsoleState === 'exploring' &&
    !quickAccessStation &&
    showBanner;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          role="status"
          className="fixed top-20 left-1/2 z-40 flex w-[min(520px,calc(100vw-32px))] -translate-x-1/2 items-center justify-between gap-4 border border-[#E88745] bg-[#101821]/95 px-5 py-3.5 text-[#D9C9A9] shadow-[0_18px_42px_rgba(0,0,0,0.65)] backdrop-blur-xs"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#E88745] text-[#101821]">
              <Radio className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#E88745] uppercase">
                Sector 07 // Final Arrival
              </p>
              <p className="font-display mt-0.5 text-sm font-bold text-[#f3ebdb]">
                You&apos;ve explored my work. Now let&apos;s connect.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissTowerArrival}
            className="inline-flex shrink-0 items-center gap-1 border border-[#273747] bg-[#16212e] px-2.5 py-1.5 font-mono text-[9px] font-semibold text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
          >
            <span>Skip</span>
            <X className="h-3 w-3" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
