import { useEffect } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { useArchitectureStore } from '../../store/architectureStore';

export function PacketTrace() {
  const simulationResult = useArchitectureStore((s) => s.simulationResult);
  const playbackPlaying = useArchitectureStore((s) => s.playbackPlaying);
  const activeTraceIndex = useArchitectureStore((s) => s.activeTraceIndex);
  const setPlaybackPlaying = useArchitectureStore((s) => s.setPlaybackPlaying);
  const stepTraceForward = useArchitectureStore((s) => s.stepTraceForward);
  const stepTraceBack = useArchitectureStore((s) => s.stepTraceBack);
  const selectTraceEvent = useArchitectureStore((s) => s.selectTraceEvent);
  const replayTrace = useArchitectureStore((s) => s.replayTrace);

  // Advance animated packet playback deterministically step by step
  useEffect(() => {
    if (!playbackPlaying || !simulationResult) return;
    if (activeTraceIndex >= simulationResult.trace.length - 1) {
      setPlaybackPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      stepTraceForward();
    }, 750);
    return () => window.clearTimeout(timer);
  }, [playbackPlaying, simulationResult, activeTraceIndex, stepTraceForward, setPlaybackPlaying]);

  if (!simulationResult) {
    return (
      <div className="flex h-full items-center justify-between border-t border-[#161719] bg-[#eae5db] px-4 py-3">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#161719] uppercase">
            Packet Trace — Ready
          </p>
          <p className="font-mono text-[10px] text-[#5a5751]">
            Click RUN SIMULATION in the toolbar to trace a simulated packet step-by-step across your architecture.
          </p>
        </div>
        <span className="border border-[#161719]/30 bg-[#f6f3ed] px-2 py-1 font-mono text-[9px] text-[#5a5751] uppercase">
          Simulated Parameters Only
        </span>
      </div>
    );
  }

  const activeEvent =
    activeTraceIndex >= 0 && activeTraceIndex < simulationResult.trace.length
      ? simulationResult.trace[activeTraceIndex]
      : simulationResult.trace[simulationResult.trace.length - 1];

  const outcomeBadge =
    simulationResult.outcome === 'SUCCESS'
      ? 'bg-[#0f766e] text-white'
      : simulationResult.outcome === 'PARTIAL_ASYNC_DELAYED'
        ? 'bg-[#b45309] text-white'
        : 'bg-[#b91c1c] text-white';

  return (
    <div className="flex h-full flex-col border-t border-[#161719] bg-[#f4f0e8]">
      {/* Playback Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/25 bg-[#eae5db] px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#161719] uppercase">
            Packet Trace — {simulationResult.requestId}
          </span>
          <span className={`px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${outcomeBadge}`}>
            {simulationResult.outcome.replace(/_/g, ' ')}
          </span>
          <span className="font-mono text-[10px] text-[#5a5751]">
            Total Sim Time: <strong className="text-[#161719]">{simulationResult.totalTimeMs}ms</strong>
          </span>
          <span className="hidden font-mono text-[9px] text-[#6d6960] sm:inline">
            · {simulationResult.visitedNodeIds.length} Nodes Visited · Simulated Educational Model
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPlaybackPlaying(!playbackPlaying)}
            className="inline-flex items-center gap-1 border border-[#161719] bg-[#161719] px-2 py-0.5 font-mono text-[10px] text-[#f6f3ed] hover:bg-[#d95427] hover:border-[#d95427]"
          >
            {playbackPlaying ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={stepTraceBack}
            disabled={activeTraceIndex <= 0}
            title="Step Back"
            className="border border-[#161719]/40 bg-[#f6f3ed] p-1 text-[#161719] disabled:opacity-40"
          >
            <SkipBack className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={stepTraceForward}
            disabled={activeTraceIndex >= simulationResult.trace.length - 1}
            title="Step Forward"
            className="border border-[#161719]/40 bg-[#f6f3ed] p-1 text-[#161719] disabled:opacity-40"
          >
            <SkipForward className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={replayTrace}
            title="Replay Trace"
            className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f6f3ed] px-2 py-0.5 font-mono text-[10px] text-[#161719] hover:border-[#161719]"
          >
            <RotateCcw className="h-3 w-3" /> Replay
          </button>
        </div>
      </div>

      {/* Split Trace Timeline + Event Detail */}
      <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        <div className="overflow-y-auto border-b border-[#161719]/20 p-2 lg:col-span-7 lg:border-r lg:border-b-0">
          <div className="space-y-1">
            {simulationResult.trace.map((ev) => {
              const isActive = ev.index === activeTraceIndex;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => selectTraceEvent(ev.index)}
                  className={`flex w-full items-center justify-between gap-2 border px-2 py-1 text-left font-mono text-[10px] transition-colors ${
                    isActive
                      ? 'border-[#d95427] bg-[#d95427]/12 text-[#161719]'
                      : 'border-transparent bg-[#fbf9f4] text-[#3a3833] hover:border-[#161719]/25'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-12 shrink-0 text-[9px] text-[#6d6960]">
                      +{String(ev.timestampMs).padStart(4, '0')}ms
                    </span>
                    {ev.status === 'OK' ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-[#0f766e]" />
                    ) : ev.status === 'WARN' ? (
                      <AlertTriangle className="h-3 w-3 shrink-0 text-[#b45309]" />
                    ) : (
                      <XCircle className="h-3 w-3 shrink-0 text-[#b91c1c]" />
                    )}
                    <span className="font-bold text-[#161719]">{ev.nodeName}</span>
                    <span className="truncate text-[#5a5751]">{ev.action}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`px-1 text-[8px] font-bold uppercase ${
                        ev.channel === 'ASYNC'
                          ? 'bg-[#f59e0b]/20 text-[#92400e]'
                          : ev.channel === 'ERROR'
                            ? 'bg-[#b91c1c]/15 text-[#991b1b]'
                            : ev.channel === 'RESPONSE'
                              ? 'bg-[#0f766e]/15 text-[#0f766e]'
                              : 'bg-[#161719]/10 text-[#161719]'
                      }`}
                    >
                      {ev.channel}
                    </span>
                    <span className="w-10 text-right text-[9px] text-[#6d6960]">
                      {ev.latencyMs}ms
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Step Explanation */}
        <div className="overflow-y-auto bg-[#fbf9f4] p-2.5 lg:col-span-5">
          {activeEvent ? (
            <div className="space-y-1.5 font-mono text-[10px]">
              <div className="flex items-center justify-between border-b border-[#161719]/15 pb-1">
                <span className="font-bold text-[#161719] uppercase">
                  Step #{activeEvent.index + 1} · {activeEvent.nodeName}
                </span>
                <span className="text-[#d95427]">+{activeEvent.timestampMs}ms sim</span>
              </div>
              <p>
                <span className="text-[#6d6960]">INCOMING:</span>{' '}
                <span className="text-[#161719]">{activeEvent.incomingRequest}</span>
              </p>
              <p>
                <span className="text-[#6d6960]">ACTION:</span>{' '}
                <span className="text-[#161719]">{activeEvent.action}</span>
              </p>
              <p>
                <span className="text-[#6d6960]">OUTGOING:</span>{' '}
                <span className="text-[#161719]">{activeEvent.outgoingPayload}</span>
              </p>
              <p className="border-t border-[#161719]/10 pt-1 text-[9px] text-[#5a5751]">
                Outcome Summary: {simulationResult.summary}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
