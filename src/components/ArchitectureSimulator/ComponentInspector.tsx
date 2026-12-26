import { AlertTriangle, CheckCircle2, Copy, Settings2, Trash2, XCircle } from 'lucide-react';
import {
  COMPONENT_DEF_BY_TYPE,
  STORAGE_TYPES,
} from '../../simulation/componentBehaviors';
import type {
  CacheStrategy,
  ConnectionType,
  DbOperation,
} from '../../simulation/simulationTypes';
import { useArchitectureStore } from '../../store/architectureStore';

const CONNECTION_TYPES: ConnectionType[] = [
  'HTTP Request',
  'REST Response',
  'Database Query',
  'Message Event',
  'Cache Lookup',
  'Internal Service Call',
];

export function ComponentInspector() {
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const selectedNodeId = useArchitectureStore((s) => s.selectedNodeId);
  const selectedEdgeId = useArchitectureStore((s) => s.selectedEdgeId);
  const requestMethod = useArchitectureStore((s) => s.requestMethod);
  const requestPath = useArchitectureStore((s) => s.requestPath);
  const sourceNodeId = useArchitectureStore((s) => s.sourceNodeId);
  const targetNodeId = useArchitectureStore((s) => s.targetNodeId);
  const validation = useArchitectureStore((s) => s.validation);
  const failures = useArchitectureStore((s) => s.failures);

  const updateNodeProps = useArchitectureStore((s) => s.updateNodeProps);
  const duplicateNode = useArchitectureStore((s) => s.duplicateNode);
  const deleteNode = useArchitectureStore((s) => s.deleteNode);
  const updateEdge = useArchitectureStore((s) => s.updateEdge);
  const deleteEdge = useArchitectureStore((s) => s.deleteEdge);
  const selectNode = useArchitectureStore((s) => s.selectNode);
  const setRequestConfig = useArchitectureStore((s) => s.setRequestConfig);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;

  if (selectedNode) {
    const def = COMPONENT_DEF_BY_TYPE[selectedNode.type];
    const override = failures.nodeOverrides[selectedNode.id];
    const isStorage = STORAGE_TYPES.has(selectedNode.type) && selectedNode.type !== 'redis-cache';
    const isCache = selectedNode.type === 'redis-cache';
    const isRateLimiter = selectedNode.type === 'rate-limiter';
    const isAsyncBroker =
      selectedNode.type === 'message-broker' || selectedNode.type === 'message-queue';
    const isService =
      selectedNode.type === 'backend-service' ||
      selectedNode.type === 'auth-service' ||
      selectedNode.type === 'order-service' ||
      selectedNode.type === 'inventory-service' ||
      selectedNode.type === 'notification-service' ||
      selectedNode.type === 'worker-service' ||
      selectedNode.type === 'circuit-breaker';

    const effectiveAvailable =
      override?.unavailable !== undefined
        ? !override.unavailable
        : selectedNode.properties.available;

    return (
      <aside className="flex h-full w-full flex-col border-l border-[#161719] bg-[#f2eee6]">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-[#d95427] uppercase">
                {def.category}
              </p>
              <h3 className="font-display text-sm font-bold text-[#161719]">
                {selectedNode.properties.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => selectNode(null)}
              className="border border-[#161719]/30 bg-[#f6f3ed] px-1.5 py-0.5 font-mono text-[9px] text-[#5a5751] hover:border-[#161719] hover:text-[#161719]"
            >
              Req Config
            </button>
          </div>
          <p className="mt-1 font-mono text-[10px] leading-snug text-[#5a5751]">
            {def.shortDesc}
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3">
          {override && Object.keys(override).length > 0 && (
            <div className="border border-[#d95427] bg-[#d95427]/10 px-2.5 py-1.5 font-mono text-[10px] text-[#9b2f0b]">
              Failure injection override active on this node. Adjust or clear in Failure Lab.
            </div>
          )}

          <div>
            <label className="block font-mono text-[9px] font-semibold tracking-wider text-[#5a5751] uppercase">
              Component Label
            </label>
            <input
              type="text"
              value={selectedNode.properties.label}
              onChange={(e) => updateNodeProps(selectedNode.id, { label: e.target.value })}
              className="mt-1 w-full border border-[#161719]/40 bg-[#f8f6f1] px-2 py-1 font-mono text-xs text-[#161719] focus:border-[#d95427] focus:outline-none"
            />
          </div>

          {(isService || selectedNode.type === 'api-gateway' || selectedNode.type === 'client') && (
            <div>
              <label className="block font-mono text-[9px] font-semibold tracking-wider text-[#5a5751] uppercase">
                Route / Endpoint
              </label>
              <input
                type="text"
                value={selectedNode.properties.endpoint ?? ''}
                placeholder="/api/v1/resource"
                onChange={(e) => updateNodeProps(selectedNode.id, { endpoint: e.target.value })}
                className="mt-1 w-full border border-[#161719]/40 bg-[#f8f6f1] px-2 py-1 font-mono text-xs text-[#161719] focus:border-[#d95427] focus:outline-none"
              />
            </div>
          )}

          <div className="border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[9px] font-semibold tracking-wider text-[#161719] uppercase">
                Simulation Parameters
              </span>
              <span className="bg-[#eae5db] px-1 font-mono text-[8px] text-[#5a5751] uppercase">
                Simulated
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono text-[9px] text-[#5a5751]">Latency (ms)</label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={selectedNode.properties.latencyMs}
                  onChange={(e) =>
                    updateNodeProps(selectedNode.id, {
                      latencyMs: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs text-[#161719]"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] text-[#5a5751]">Timeout (ms)</label>
                <input
                  type="number"
                  min={10}
                  max={30000}
                  value={selectedNode.properties.timeoutMs}
                  onChange={(e) =>
                    updateNodeProps(selectedNode.id, {
                      timeoutMs: Math.max(10, Number(e.target.value) || 100),
                    })
                  }
                  className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs text-[#161719]"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] text-[#5a5751]">Retries</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  value={selectedNode.properties.retries}
                  onChange={(e) =>
                    updateNodeProps(selectedNode.id, {
                      retries: Math.min(5, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs text-[#161719]"
                />
              </div>
              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() =>
                    updateNodeProps(selectedNode.id, {
                      available: !selectedNode.properties.available,
                    })
                  }
                  className={`border px-2 py-1 font-mono text-[10px] font-semibold uppercase ${
                    effectiveAvailable
                      ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e]'
                      : 'border-[#b91c1c] bg-[#b91c1c]/12 text-[#b91c1c]'
                  }`}
                >
                  {effectiveAvailable ? 'Status: UP' : 'Status: DOWN'}
                </button>
              </div>
            </div>
          </div>

          {isCache && (
            <div className="space-y-2 border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
              <p className="font-mono text-[9px] font-semibold tracking-wider text-[#0f766e] uppercase">
                Redis Cache Config
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-mono text-[9px] text-[#5a5751]">Strategy</label>
                  <select
                    value={selectedNode.properties.cacheStrategy ?? 'cache-aside'}
                    onChange={(e) =>
                      updateNodeProps(selectedNode.id, {
                        cacheStrategy: e.target.value as CacheStrategy,
                      })
                    }
                    className="mt-0.5 w-full border border-[#161719]/35 bg-white px-1.5 py-1 font-mono text-[11px]"
                  >
                    <option value="cache-aside">cache-aside</option>
                    <option value="read-through">read-through</option>
                    <option value="write-through">write-through</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[9px] text-[#5a5751]">TTL (sec)</label>
                  <input
                    type="number"
                    min={1}
                    max={86400}
                    value={selectedNode.properties.ttlSeconds ?? 300}
                    onChange={(e) =>
                      updateNodeProps(selectedNode.id, {
                        ttlSeconds: Math.max(1, Number(e.target.value) || 60),
                      })
                    }
                    className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-mono text-[10px] text-[#161719]">
                <input
                  type="checkbox"
                  checked={Boolean(selectedNode.properties.forceCacheMiss)}
                  onChange={(e) =>
                    updateNodeProps(selectedNode.id, { forceCacheMiss: e.target.checked })
                  }
                />
                Force Cache Miss (test DB fallback)
              </label>
            </div>
          )}

          {isStorage && (
            <div className="space-y-2 border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
              <p className="font-mono text-[9px] font-semibold tracking-wider text-[#0f766e] uppercase">
                Database Behavior
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-mono text-[9px] text-[#5a5751]">Mode</label>
                  <select
                    value={selectedNode.properties.dbOperation ?? 'READ_WRITE'}
                    onChange={(e) =>
                      updateNodeProps(selectedNode.id, {
                        dbOperation: e.target.value as DbOperation,
                      })
                    }
                    className="mt-0.5 w-full border border-[#161719]/35 bg-white px-1.5 py-1 font-mono text-[11px]"
                  >
                    <option value="READ">READ</option>
                    <option value="WRITE">WRITE</option>
                    <option value="READ_WRITE">READ_WRITE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[9px] text-[#5a5751]">Conn Pool</label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={selectedNode.properties.connectionLimit ?? 100}
                    onChange={(e) =>
                      updateNodeProps(selectedNode.id, {
                        connectionLimit: Math.max(1, Number(e.target.value) || 50),
                      })
                    }
                    className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {isRateLimiter && (
            <div className="border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
              <label className="block font-mono text-[9px] text-[#5a5751]">
                Simulated Rate Limit (req/s)
              </label>
              <input
                type="number"
                min={0}
                value={selectedNode.properties.rateLimitRps ?? 120}
                onChange={(e) =>
                  updateNodeProps(selectedNode.id, {
                    rateLimitRps: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs"
              />
              <p className="mt-1 font-mono text-[9px] text-[#6d6960]">
                Set to 0 to simulate HTTP 429 throttling.
              </p>
            </div>
          )}

          {isAsyncBroker && (
            <div className="border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
              <label className="block font-mono text-[9px] text-[#5a5751]">
                Queue / Broker Delivery Delay (ms)
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={selectedNode.properties.brokerDelayMs ?? 120}
                onChange={(e) =>
                  updateNodeProps(selectedNode.id, {
                    brokerDelayMs: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-xs"
              />
            </div>
          )}

          {isService && (
            <div className="space-y-1.5 border border-[#161719]/20 bg-[#f8f6f1] p-2.5">
              <p className="font-mono text-[9px] font-semibold tracking-wider text-[#161719] uppercase">
                Resilience Controls
              </p>
              <label className="flex items-center gap-2 font-mono text-[10px] text-[#161719]">
                <input
                  type="checkbox"
                  checked={Boolean(selectedNode.properties.circuitBreakerEnabled)}
                  onChange={(e) =>
                    updateNodeProps(selectedNode.id, {
                      circuitBreakerEnabled: e.target.checked,
                    })
                  }
                />
                Enable Circuit Breaker Fallback Guard
              </label>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-1">
            {def.providesOutput && (
              <button
                type="button"
                onClick={() => setRequestConfig({ sourceNodeId: selectedNode.id })}
                className={`border px-2 py-1 font-mono text-[10px] uppercase ${
                  sourceNodeId === selectedNode.id
                    ? 'border-[#d95427] bg-[#d95427] text-[#f6f3ed]'
                    : 'border-[#161719]/40 bg-[#f8f6f1] text-[#161719] hover:border-[#161719]'
                }`}
              >
                {sourceNodeId === selectedNode.id ? 'Active Source' : 'Set as Source'}
              </button>
            )}
            <button
              type="button"
              onClick={() => duplicateNode(selectedNode.id)}
              className="inline-flex items-center gap-1 border border-[#161719]/40 bg-[#f8f6f1] px-2 py-1 font-mono text-[10px] text-[#161719] hover:border-[#161719]"
            >
              <Copy className="h-3 w-3" />
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => deleteNode(selectedNode.id)}
              className="inline-flex items-center gap-1 border border-[#b91c1c]/45 bg-[#b91c1c]/8 px-2 py-1 font-mono text-[10px] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
          </div>
        </div>
      </aside>
    );
  }

  if (selectedEdge) {
    const src = nodes.find((n) => n.id === selectedEdge.source);
    const tgt = nodes.find((n) => n.id === selectedEdge.target);
    const extraMs = failures.edgeLatencyOverrides[selectedEdge.id] ?? 0;

    return (
      <aside className="flex h-full w-full flex-col border-l border-[#161719] bg-[#f2eee6]">
        <div className="border-b border-[#161719] bg-[#eae5db] px-3 py-2.5">
          <p className="font-mono text-[9px] tracking-[0.16em] text-[#d95427] uppercase">
            Connection Link
          </p>
          <h3 className="font-display text-sm font-bold text-[#161719]">
            {src?.properties.label ?? selectedEdge.source} →{' '}
            {tgt?.properties.label ?? selectedEdge.target}
          </h3>
        </div>

        <div className="space-y-3 p-3">
          <div>
            <label className="block font-mono text-[9px] font-semibold tracking-wider text-[#5a5751] uppercase">
              Connection Semantic Type
            </label>
            <select
              value={selectedEdge.connectionType}
              onChange={(e) =>
                updateEdge(selectedEdge.id, {
                  connectionType: e.target.value as ConnectionType,
                })
              }
              className="mt-1 w-full border border-[#161719]/40 bg-[#f8f6f1] px-2 py-1.5 font-mono text-xs text-[#161719]"
            >
              {CONNECTION_TYPES.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[9px] font-semibold tracking-wider text-[#5a5751] uppercase">
              Simulated Wire Latency (ms)
            </label>
            <input
              type="number"
              min={0}
              max={5000}
              value={selectedEdge.latencyMs ?? 5}
              onChange={(e) =>
                updateEdge(selectedEdge.id, {
                  latencyMs: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full border border-[#161719]/40 bg-[#f8f6f1] px-2 py-1 font-mono text-xs text-[#161719]"
            />
            {extraMs > 0 && (
              <p className="mt-1 font-mono text-[10px] text-[#d95427]">
                +{extraMs}ms injected network delay active
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => deleteEdge(selectedEdge.id)}
            className="inline-flex items-center gap-1.5 border border-[#b91c1c]/50 bg-[#b91c1c]/10 px-3 py-1.5 font-mono text-[10px] text-[#b91c1c] uppercase hover:bg-[#b91c1c] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Connection
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-full flex-col border-l border-[#161719] bg-[#f2eee6]">
      <div className="border-b border-[#161719] bg-[#eae5db] px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Settings2 className="h-3.5 w-3.5 text-[#d95427]" />
          <h3 className="font-display text-xs font-bold tracking-wide text-[#161719] uppercase">
            Request & Validation
          </h3>
        </div>
        <p className="mt-0.5 font-mono text-[9px] text-[#5a5751]">
          Click any node or edge to inspect properties
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        <div className="space-y-2 border border-[#161719]/25 bg-[#f8f6f1] p-2.5">
          <p className="font-mono text-[9px] font-semibold tracking-wider text-[#161719] uppercase">
            Simulated Incoming Request
          </p>

          <div className="grid grid-cols-3 gap-1.5">
            <select
              value={requestMethod}
              onChange={(e) =>
                setRequestConfig({ method: e.target.value as 'GET' | 'POST' })
              }
              className="border border-[#161719]/40 bg-white px-1.5 py-1 font-mono text-xs font-bold text-[#d95427]"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <input
              type="text"
              value={requestPath}
              onChange={(e) => setRequestConfig({ path: e.target.value })}
              className="col-span-2 border border-[#161719]/40 bg-white px-2 py-1 font-mono text-xs text-[#161719]"
            />
          </div>

          <div>
            <label className="block font-mono text-[9px] text-[#5a5751]">
              Request Source Node
            </label>
            <select
              value={sourceNodeId}
              onChange={(e) => setRequestConfig({ sourceNodeId: e.target.value })}
              className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-[11px]"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.properties.label} ({n.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[9px] text-[#5a5751]">
              Expected Destination (optional)
            </label>
            <select
              value={targetNodeId ?? ''}
              onChange={(e) =>
                setRequestConfig({
                  targetNodeId: e.target.value ? e.target.value : undefined,
                })
              }
              className="mt-0.5 w-full border border-[#161719]/35 bg-white px-2 py-1 font-mono text-[11px]"
            >
              <option value="">Any reachable terminal</option>
              {nodes
                .filter((n) => n.id !== sourceNodeId)
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.properties.label} ({n.type})
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Architecture Validation Readout */}
        <div className="border border-[#161719]/25 bg-[#f8f6f1] p-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-[#161719]/15 pb-1.5">
            <span className="font-mono text-[9px] font-semibold tracking-wider text-[#161719] uppercase">
              Architecture Validation
            </span>
            <span
              className={`px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase ${
                validation.summary === 'ARCHITECTURE VALID'
                  ? 'bg-[#0f766e] text-white'
                  : validation.summary === 'ARCHITECTURE REQUIRES ATTENTION'
                    ? 'bg-[#b45309] text-white'
                    : 'bg-[#b91c1c] text-white'
              }`}
            >
              {validation.summary}
            </span>
          </div>

          <ul className="mt-2 space-y-1.5">
            {validation.checks.map((chk, idx) => (
              <li
                key={idx}
                onClick={() => chk.nodeId && selectNode(chk.nodeId)}
                className={`flex items-start gap-1.5 font-mono text-[10px] leading-snug ${
                  chk.nodeId ? 'cursor-pointer hover:underline' : ''
                }`}
              >
                {chk.level === 'PASS' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f766e]" />
                ) : chk.level === 'WARN' ? (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                ) : (
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b91c1c]" />
                )}
                <span className="text-[#161719]">{chk.message}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
