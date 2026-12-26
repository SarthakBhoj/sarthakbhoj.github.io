import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { HangarProject } from '../../data/hangarProjects';

export function WorkflowStepper({ project }: { project: HangarProject }) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = project.workflow;
  const activeStep = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [project.id]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3">
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#f6f3ed]/65 uppercase">
          Verified Execution Sequence ({steps.length} Stages)
        </p>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}
            className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 uppercase disabled:opacity-35"
          >
            <ChevronLeft className="h-3 w-3" /> Prev
          </button>
          <button
            type="button"
            disabled={stepIdx + 1 >= steps.length}
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }}
            className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 uppercase disabled:opacity-35"
          >
            Next <ChevronRight className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx + 1 >= steps.length) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1 border border-[#d95427] bg-[#d95427] px-3 py-1 text-[#f6f3ed] uppercase"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? 'Pause' : 'Animate Flow'}
          </button>
          <button
            type="button"
            onClick={() => { setPlaying(false); setStepIdx(0); }}
            aria-label="Reset workflow step"
            className="border border-white/20 p-1.5 hover:border-white/50"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Horizontal Step Track with Animated Pulse */}
      <div className="relative overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-stretch gap-2">
          {steps.map((s, idx) => {
            const isActive = idx === stepIdx;
            const isPassed = idx < stepIdx;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => { setPlaying(false); setStepIdx(idx); }}
                className={`relative flex flex-1 flex-col justify-between border p-3 text-left transition-colors ${
                  isActive
                    ? 'border-[#d95427] bg-[#d95427]/16 text-[#f6f3ed]'
                    : isPassed
                      ? 'border-white/30 bg-white/[0.06] text-[#f6f3ed]/85'
                      : 'border-white/12 bg-white/[0.02] text-[#f6f3ed]/55 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      isActive ? 'text-[#d95427]' : ''
                    }`}
                  >
                    0{s.step}
                  </span>
                  {isActive && !prefersReducedMotion && (
                    <motion.span
                      layoutId={`flow-dot-${project.id}`}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="h-2 w-2 rounded-full bg-[#d95427]"
                    />
                  )}
                </div>
                <p className="font-display mt-2 text-xs font-bold leading-snug">
                  {s.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Step Deep Readout */}
      {activeStep && (
        <motion.div
          key={activeStep.step}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="border border-white/18 bg-[#111316] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-wider text-[#d95427] uppercase">
              Stage 0{activeStep.step} · {activeStep.actor}
            </span>
            <span className="border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#f6f3ed]/75">
              {activeStep.codeRef}
            </span>
          </div>
          <h4 className="font-display mt-2 text-lg font-bold text-[#f6f3ed]">
            {activeStep.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#f6f3ed]/80">
            {activeStep.description}
          </p>
        </motion.div>
      )}
    </div>
  );
}
