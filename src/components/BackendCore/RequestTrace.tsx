import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Pause, Play, RotateCcw, XCircle } from 'lucide-react';
import type { PipelineLayerStep } from '../../simulation/requestPipeline';

interface RequestTraceProps {
  steps: PipelineLayerStep[];
  title?: string;
}

export function RequestTrace({ steps, title = 'Spring Request Execution Trace' }: RequestTraceProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setPlaying(steps.length > 0);
  }, [steps]);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    if (activeIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveIdx((i) => Math.min(steps.length - 1, i + 1));
    }, 680);
    return () => window.clearTimeout(timer);
  }, [playing, activeIdx, steps]);

  if (steps.length === 0) {
    return null;
  }

  const activeStep = steps[activeIdx] ?? steps[0];

  return (
    <div className="border border-[#161719] bg-[#f2eee6] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2">
        <div>
          <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-[#d95427] uppercase">
            {title}
          </p>
          <p className="font-mono text-[10px] text-[#5a5751]">
            Click any stage to inspect responsibility, I/O payload & Java excerpt
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (activeIdx >= steps.length - 1) setActiveIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1 bg-[#161719] px-2.5 py-1 font-mono text-[10px] text-[#f6f3ed] uppercase hover:bg-[#d95427]"
          >
            {playing ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Animate Flow
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIdx(0);
            }}
            className="border border-[#161719]/40 bg-[#f6f3ed] p-1 text-[#161719]"
            title="Restart trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Chain Nodes */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {steps.map((s, idx) => {
          const active = idx === activeIdx;
          const isError = s.status === 'ERROR';
          return (
            <div key={`${s.layerId}-${idx}`} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveIdx(idx);
                }}
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] transition-all ${
                  active
                    ? isError
                      ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                      : 'border-[#d95427] bg-[#161719] text-[#f6f3ed] shadow-[2px_2px_0px_#d95427]'
                    : isError
                      ? 'border-[#b91c1c] bg-[#b91c1c]/10 text-[#b91c1c]'
                      : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719] hover:border-[#161719]'
                }`}
              >
                {isError ? (
                  <XCircle className="h-3 w-3 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-[#0f766e]" />
                )}
                <span className="font-bold">{s.layerName}</span>
                <span className="text-[8px] opacity-70">{s.durationMs}ms</span>
              </button>
              {idx < steps.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#6d6960]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Active Layer Details */}
      <div className="mt-3 grid gap-3 border border-[#161719]/25 bg-[#fbf9f4] p-3 md:grid-cols-12">
        <div className="space-y-1 font-mono text-[10px] md:col-span-6">
          <p className="font-display text-xs font-bold text-[#161719] uppercase">
            Stage {activeIdx + 1}: {activeStep.layerName}
          </p>
          <p className="font-sans text-xs text-[#2b2a27]">{activeStep.responsibility}</p>
          <p className="pt-1 text-[#5a5751]">
            <strong className="text-[#161719]">Input:</strong> {activeStep.inputSummary}
          </p>
          <p className="text-[#5a5751]">
            <strong className="text-[#161719]">Output:</strong> {activeStep.outputSummary}
          </p>
        </div>
        <pre className="overflow-x-auto bg-[#161719] p-2.5 font-mono text-[10px] text-[#ece8e0] md:col-span-6">
          {activeStep.codeExcerpt}
        </pre>
      </div>
    </div>
  );
}
