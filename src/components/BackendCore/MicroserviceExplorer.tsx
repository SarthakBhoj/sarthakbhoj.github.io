import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Network,
  Pause,
  Play,
  RotateCcw,
  ServerCrash,
  Zap,
} from 'lucide-react';
import {
  MICROSERVICE_NODES,
  MICROSERVICE_TOPICS,
  SYNC_VS_ASYNC_COMPARISON,
} from '../../data/backendCore/microservicesTopics';
import {
  simulateMicroserviceCommunication,
  type CommunicationMode,
} from '../../simulation/microserviceFlow';
import { EvidencePill } from './JavaExplorer';

export function MicroserviceExplorer() {
  const [commMode, setCommMode] = useState<CommunicationMode>('sync');
  const [downstreamDown, setDownstreamDown] = useState(false);
  const [activeHopIdx, setActiveHopIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(MICROSERVICE_NODES[1].id);

  const sim = simulateMicroserviceCommunication(commMode, downstreamDown);

  useEffect(() => {
    setActiveHopIdx(0);
    setPlaying(false);
  }, [commMode, downstreamDown]);

  useEffect(() => {
    if (!playing) return;
    if (activeHopIdx >= sim.hops.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveHopIdx((i) => Math.min(sim.hops.length - 1, i + 1));
    }, 750);
    return () => window.clearTimeout(timer);
  }, [playing, activeHopIdx, sim.hops.length]);

  const activeHop = sim.hops[activeHopIdx] ?? sim.hops[0];

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Left: 11 Concepts + 6 Service Nodes */}
      <div className="divide-y divide-[#161719]/15 overflow-y-auto border-b border-[#161719] bg-[#f2eee6] lg:col-span-4 lg:border-r lg:border-b-0">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3.5 py-2.5">
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#d95427] uppercase">
            SYS-06 // Microservice Network (Simulated Mesh)
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#5a5751]">
            Educational service boundaries, sync REST vs. async message brokers
          </p>
        </div>

        <div className="p-3">
          <p className="mb-1.5 font-mono text-[9px] font-bold text-[#161719] uppercase">
            Inspect Mesh Services (6)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {MICROSERVICE_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedServiceId(n.id)}
                className={`border p-2 text-left transition-colors ${
                  selectedServiceId === n.id
                    ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719]/30 bg-[#fbf9f4] text-[#161719]'
                }`}
              >
                <p className="font-display text-[11px] font-bold leading-tight">{n.name}</p>
                <p className="mt-0.5 truncate font-mono text-[8px] opacity-75">
                  {n.endpointOrTopic}
                </p>
              </button>
            ))}
          </div>
          {(() => {
            const node =
              MICROSERVICE_NODES.find((x) => x.id === selectedServiceId) ??
              MICROSERVICE_NODES[0];
            return (
              <div className="mt-2 border border-[#161719]/25 bg-[#fbf9f4] p-2.5 font-mono text-[10px]">
                <p className="font-bold text-[#d95427] uppercase">{node.name}</p>
                <p className="mt-1 font-sans text-xs text-[#2b2a27]">{node.role}</p>
              </div>
            );
          })()}
        </div>

        <div className="divide-y divide-[#161719]/10">
          {MICROSERVICE_TOPICS.map((t) => (
            <div key={t.id} className="px-3.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[11px] font-bold text-[#161719]">
                  {t.title}
                </span>
                <EvidencePill tag={t.evidence} />
              </div>
              <p className="mt-0.5 font-mono text-[9px] leading-snug text-[#5a5751]">
                {t.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Sync vs Async Animated Simulator */}
      <div className="space-y-4 overflow-y-auto bg-[#f6f3ed] p-4 lg:col-span-8 lg:p-5">
        <div className="border-2 border-[#161719] bg-[#f2eee6] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2.5">
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-[#d95427]" />
              <div>
                <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
                  Synchronous vs. Asynchronous Communication Simulator
                </h4>
                <p className="font-mono text-[9px] text-[#5a5751]">
                  Simulated latencies — toggle Inventory unavailability to compare coupling
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCommMode('sync')}
                className={`border px-2.5 py-1 font-mono text-[9px] font-bold uppercase ${
                  commMode === 'sync'
                    ? 'border-[#161719] bg-[#161719] text-[#f6f3ed]'
                    : 'border-[#161719]/35 bg-[#fbf9f4]'
                }`}
              >
                Synchronous REST
              </button>
              <button
                type="button"
                onClick={() => setCommMode('async')}
                className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[9px] font-bold uppercase ${
                  commMode === 'async'
                    ? 'border-[#d95427] bg-[#d95427] text-white'
                    : 'border-[#161719]/35 bg-[#fbf9f4]'
                }`}
              >
                <Zap className="h-3 w-3" /> Async Message Broker
              </button>
            </div>
          </div>

          {/* Fault Toggle + Play */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDownstreamDown((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                downstreamDown
                  ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                  : 'border-[#161719]/35 bg-[#fbf9f4] text-[#161719]'
              }`}
            >
              <ServerCrash className="h-3.5 w-3.5" />
              {downstreamDown
                ? 'Inventory Service: OFFLINE (Fault Active)'
                : 'Simulate Inventory Unavailable'}
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (activeHopIdx >= sim.hops.length - 1) setActiveHopIdx(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 bg-[#161719] px-3 py-1 font-mono text-[10px] font-bold text-[#f6f3ed] uppercase hover:bg-[#d95427]"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? 'Pause' : 'Animate Hops'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveHopIdx(0);
                }}
                className="border border-[#161719]/35 bg-[#fbf9f4] p-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Animated Hops List */}
          <div className="mt-3 space-y-1.5">
            {sim.hops.map((hop, idx) => {
              const active = idx === activeHopIdx;
              const isErr = hop.status === 'ERROR';
              const isBuf = hop.status === 'BUFFERED';
              return (
                <button
                  key={hop.step}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveHopIdx(idx);
                  }}
                  className={`flex w-full items-center justify-between gap-2 border px-3 py-2 text-left font-mono text-[10px] transition-colors ${
                    active
                      ? 'border-[#d95427] bg-[#161719] text-[#f6f3ed]'
                      : isErr
                        ? 'border-[#b91c1c]/50 bg-[#b91c1c]/10 text-[#b91c1c]'
                        : isBuf
                          ? 'border-[#b45309]/50 bg-[#f59e0b]/12 text-[#92400e]'
                          : 'border-[#161719]/25 bg-[#fbf9f4] text-[#161719]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-bold text-[#d95427]">0{hop.step}</span>
                    <span className="font-bold">{hop.from}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                    <span className="font-bold">{hop.to}</span>
                    <span className="truncate opacity-80">{hop.message}</span>
                  </div>
                  <span className="shrink-0 font-bold">
                    {hop.channel === 'ASYNC_BROKER' ? 'ASYNC ' : ''}
                    {hop.latencyMs}ms
                  </span>
                </button>
              );
            })}
          </div>

          {/* Summary Bar */}
          <div className="mt-3 grid gap-2 border border-[#161719]/25 bg-[#fbf9f4] p-3 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[9px] text-[#5a5751] uppercase">Client Response</p>
              <p
                className={`font-display text-lg font-bold ${
                  sim.clientResponseCode >= 400 ? 'text-[#b91c1c]' : 'text-[#0f766e]'
                }`}
              >
                HTTP {sim.clientResponseCode}
              </p>
            </div>
            <div>
              <p className="font-mono text-[9px] text-[#5a5751] uppercase">
                Client Perceived Wait (Sim)
              </p>
              <p className="font-display text-lg font-bold text-[#161719]">
                {sim.clientWaitLatencyMs}ms
              </p>
            </div>
            <div>
              <p className="font-mono text-[9px] text-[#5a5751] uppercase">Active Step Focus</p>
              <p className="font-mono text-[10px] font-bold text-[#d95427]">
                {activeHop.from} → {activeHop.to} ({activeHop.status})
              </p>
            </div>
            <p className="border-t border-[#161719]/15 pt-2 font-mono text-[10px] text-[#2b2a27] sm:col-span-3">
              {sim.summary}
            </p>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="border border-[#161719] bg-[#fbf9f4] p-3.5">
          <h4 className="mb-2 font-display text-xs font-bold text-[#161719] uppercase">
            Synchronous REST vs. Asynchronous Broker Trade-offs
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[10px]">
              <thead className="border-b border-[#161719]/20 bg-[#eae5db] uppercase">
                <tr>
                  <th className="px-2.5 py-1.5">Dimension</th>
                  <th className="px-2.5 py-1.5">Synchronous REST</th>
                  <th className="px-2.5 py-1.5">Asynchronous Broker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#161719]/10">
                {SYNC_VS_ASYNC_COMPARISON.map((row) => (
                  <tr key={row.dimension}>
                    <td className="px-2.5 py-1.5 font-bold text-[#161719]">{row.dimension}</td>
                    <td className="px-2.5 py-1.5 text-[#3a3833]">{row.sync}</td>
                    <td className="px-2.5 py-1.5 text-[#0f766e]">{row.async}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
