import { AlertOctagon, RotateCcw, ServerCrash, Timer, Wifi, Zap } from 'lucide-react';
import { ASYNC_BROKER_TYPES, STORAGE_TYPES } from '../../simulation/componentBehaviors';
import { useArchitectureStore } from '../../store/architectureStore';

export function FailureInjection() {
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const failures = useArchitectureStore((s) => s.failures);
  const setNodeFailure = useArchitectureStore((s) => s.setNodeFailure);
  const setEdgeLatencyFailure = useArchitectureStore((s) => s.setEdgeLatencyFailure);
  const resetFailures = useArchitectureStore((s) => s.resetFailures);
  const runSimulation = useArchitectureStore((s) => s.runSimulation);

  const storageNodes = nodes.filter(
    (n) => STORAGE_TYPES.has(n.type) && n.type !== 'redis-cache'
  );
  const serviceNodes = nodes.filter((n) =>
    [
      'backend-service',
      'auth-service',
      'order-service',
      'inventory-service',
      'notification-service',
      'worker-service',
      'api-gateway',
    ].includes(n.type)
  );
  const cacheNodes = nodes.filter((n) => n.type === 'redis-cache');
  const brokerNodes = nodes.filter((n) => ASYNC_BROKER_TYPES.has(n.type));

  const activeCount =
    Object.values(failures.nodeOverrides).filter(
      (o) =>
        o.unavailable ||
        (o.extraDelayMs ?? 0) > 0 ||
        o.forceCacheMiss ||
        (o.brokerDelayMs ?? 0) > 0
    ).length +
    Object.values(failures.edgeLatencyOverrides).filter((ms) => ms > 0).length;

  return (
    <div className="space-y-3 border border-[#161719] bg-[#f8f6f1] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161719]/20 pb-2">
        <div className="flex items-center gap-2">
          <AlertOctagon className="h-4 w-4 text-[#d95427]" />
          <div>
            <h4 className="font-display text-xs font-bold text-[#161719] uppercase">
              Failure Injection Lab
            </h4>
            <p className="font-mono text-[9px] text-[#5a5751]">
              Toggle controlled faults and re-run packet trace to observe resilience or cascading errors.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-[#161719]/30 bg-[#ece7dd] px-2 py-0.5 font-mono text-[9px] uppercase">
            {activeCount} Fault{activeCount === 1 ? '' : 's'} Active
          </span>
          <button
            type="button"
            onClick={() => {
              resetFailures();
              runSimulation();
            }}
            className="inline-flex items-center gap-1 border border-[#161719] bg-[#f6f3ed] px-2 py-1 font-mono text-[10px] text-[#161719] hover:bg-[#161719] hover:text-[#f6f3ed]"
          >
            <RotateCcw className="h-3 w-3" />
            Clear & Re-Run
          </button>
          <button
            type="button"
            onClick={runSimulation}
            className="bg-[#d95427] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#f6f3ed] uppercase hover:bg-[#b8421b]"
          >
            Simulate with Faults
          </button>
        </div>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
        {/* 1. Database Failure */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <ServerCrash className="h-3.5 w-3.5 text-[#b91c1c]" />
            1. Database Failure
          </div>
          {storageNodes.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">No storage node on canvas.</p>
          ) : (
            <div className="space-y-1">
              {storageNodes.map((n) => {
                const down = Boolean(failures.nodeOverrides[n.id]?.unavailable);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setNodeFailure(n.id, { unavailable: !down })}
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[10px] ${
                      down
                        ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span>{n.properties.label}</span>
                    <span>{down ? 'OFFLINE' : 'UP'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Service Timeout */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <Timer className="h-3.5 w-3.5 text-[#d95427]" />
            2. Service Timeout Spike
          </div>
          {serviceNodes.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">No service node on canvas.</p>
          ) : (
            <div className="space-y-1">
              {serviceNodes.map((n) => {
                const delay = failures.nodeOverrides[n.id]?.extraDelayMs ?? 0;
                const spiked = delay >= n.properties.timeoutMs;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() =>
                      setNodeFailure(n.id, {
                        extraDelayMs: spiked ? 0 : n.properties.timeoutMs + 600,
                      })
                    }
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[10px] ${
                      spiked
                        ? 'border-[#d95427] bg-[#d95427] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span className="truncate">{n.properties.label}</span>
                    <span>{spiked ? `+${delay}ms` : 'Normal'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Backend Service Unavailable */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <ServerCrash className="h-3.5 w-3.5 text-[#b91c1c]" />
            3. Service Unavailable
          </div>
          {serviceNodes.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">No service node on canvas.</p>
          ) : (
            <div className="space-y-1">
              {serviceNodes.map((n) => {
                const down = Boolean(failures.nodeOverrides[n.id]?.unavailable);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setNodeFailure(n.id, { unavailable: !down })}
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[10px] ${
                      down
                        ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span className="truncate">{n.properties.label}</span>
                    <span>{down ? '503 DOWN' : 'Healthy'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Force Cache Miss */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <Zap className="h-3.5 w-3.5 text-[#0f766e]" />
            4. Cache Miss Scenario
          </div>
          {cacheNodes.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">
              Add Redis Cache (or load TPL-03) to simulate cache miss vs warm hit.
            </p>
          ) : (
            <div className="space-y-1">
              {cacheNodes.map((n) => {
                const forcedMiss =
                  failures.nodeOverrides[n.id]?.forceCacheMiss ??
                  Boolean(n.properties.forceCacheMiss);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() =>
                      setNodeFailure(n.id, { forceCacheMiss: !forcedMiss })
                    }
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[10px] ${
                      forcedMiss
                        ? 'border-[#b45309] bg-[#b45309] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span>{n.properties.label}</span>
                    <span>{forcedMiss ? 'MISS -> DB' : 'Warm Hit'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. Message Broker Delay */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <Timer className="h-3.5 w-3.5 text-[#b45309]" />
            5. Message Broker Delay
          </div>
          {brokerNodes.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">
              Add Message Broker / Queue (or load TPL-02) to delay async consumers.
            </p>
          ) : (
            <div className="space-y-1">
              {brokerNodes.map((n) => {
                const delay = failures.nodeOverrides[n.id]?.brokerDelayMs ?? 0;
                const delayed = delay >= 900;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() =>
                      setNodeFailure(n.id, { brokerDelayMs: delayed ? 0 : 1200 })
                    }
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[10px] ${
                      delayed
                        ? 'border-[#b45309] bg-[#b45309] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span>{n.properties.label}</span>
                    <span>{delayed ? `+${delay}ms lag` : 'Normal'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Network Link Latency */}
        <div className="border border-[#161719]/20 bg-[#f2eee6] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#161719] uppercase">
            <Wifi className="h-3.5 w-3.5 text-[#2563eb]" />
            6. Network Link Latency
          </div>
          {edges.length === 0 ? (
            <p className="font-mono text-[9px] text-[#6d6960]">No connections on canvas.</p>
          ) : (
            <div className="max-h-28 space-y-1 overflow-y-auto pr-0.5">
              {edges.slice(0, 5).map((e) => {
                const src = nodes.find((n) => n.id === e.source)?.properties.label ?? e.source;
                const tgt = nodes.find((n) => n.id === e.target)?.properties.label ?? e.target;
                const extra = failures.edgeLatencyOverrides[e.id] ?? 0;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() =>
                      setEdgeLatencyFailure(e.id, extra > 0 ? 0 : 450)
                    }
                    className={`flex w-full items-center justify-between border px-2 py-1 font-mono text-[9px] ${
                      extra > 0
                        ? 'border-[#2563eb] bg-[#2563eb] text-white'
                        : 'border-[#161719]/30 bg-[#f8f6f1] text-[#161719]'
                    }`}
                  >
                    <span className="truncate">{src} → {tgt}</span>
                    <span className="shrink-0 pl-1">{extra > 0 ? `+${extra}ms` : '+450ms'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
