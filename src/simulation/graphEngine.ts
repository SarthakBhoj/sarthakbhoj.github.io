import {
  ASYNC_BROKER_TYPES,
  COMPONENT_DEF_BY_TYPE,
  STORAGE_TYPES,
} from './componentBehaviors';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  FailureConfiguration,
  SimulationRequest,
  SimulationResult,
  TraceEvent,
} from './simulationTypes';

const MAX_HOPS = 24;

function getEffectiveAvailability(
  node: ArchitectureNode,
  failures: FailureConfiguration
): boolean {
  const ov = failures.nodeOverrides[node.id];
  if (ov?.unavailable) return false;
  return node.properties.available;
}

function getEffectiveNodeLatency(
  node: ArchitectureNode,
  failures: FailureConfiguration
): number {
  const ov = failures.nodeOverrides[node.id];
  return (
    node.properties.latencyMs +
    (node.properties.simulatedDelaySpikeMs ?? 0) +
    (ov?.extraDelayMs ?? 0)
  );
}

function getEffectiveEdgeLatency(
  edge: ArchitectureEdge,
  failures: FailureConfiguration
): number {
  return (
    (failures.edgeLatencyOverrides[edge.id] ?? 0) + (edge.latencyMs ?? 4)
  );
}

export function runSimulationEngine(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
  request: SimulationRequest,
  failures: FailureConfiguration
): SimulationResult {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, ArchitectureEdge[]>();
  for (const e of edges) {
    const list = outgoing.get(e.source) ?? [];
    list.push(e);
    outgoing.set(e.source, list);
  }

  const trace: TraceEvent[] = [];
  const visitedNodeIds: string[] = [];
  let currentTimeMs = 0;
  let hopCount = 0;
  let syncFailed = false;
  let asyncDelayed = false;
  let errorDetail: string | undefined;

  const pushEvent = (evt: Omit<TraceEvent, 'id' | 'index'>) => {
    trace.push({
      ...evt,
      id: `evt-${trace.length + 1}`,
      index: trace.length + 1,
    });
    if (!visitedNodeIds.includes(evt.nodeId)) {
      visitedNodeIds.push(evt.nodeId);
    }
  };

  const startNode = nodeMap.get(request.sourceNodeId);
  if (!startNode) {
    return {
      requestId: request.requestId,
      outcome: 'FAILED',
      totalTimeMs: 0,
      visitedNodeIds: [],
      trace: [],
      summary: 'Simulation failed: request source node not found.',
      errorDetail: 'Missing source node',
    };
  }

  const asyncQueue: { edge: ArchitectureEdge; fromName: string; triggerTimeMs: number }[] = [];

  const traverseSync = (
    node: ArchitectureNode,
    incomingEdge: ArchitectureEdge | undefined,
    incomingLabel: string
  ): boolean => {
    if (hopCount >= MAX_HOPS) {
      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        edgeId: incomingEdge?.id,
        channel: 'ERROR',
        incomingRequest: incomingLabel,
        action: 'Loop guard triggered (MAX_HOPS=24 reached)',
        outgoingPayload: 'HTTP 508 Loop Detected',
        latencyMs: 0,
        status: 'ERROR',
      });
      errorDetail = 'Cycle / max hop limit reached during traversal.';
      return false;
    }
    hopCount++;

    const edgeDelay = incomingEdge
      ? getEffectiveEdgeLatency(incomingEdge, failures)
      : 0;
    currentTimeMs += edgeDelay;

    const available = getEffectiveAvailability(node, failures);
    const nodeLatency = getEffectiveNodeLatency(node, failures);

    if (!available) {
      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        edgeId: incomingEdge?.id,
        channel: 'ERROR',
        incomingRequest: incomingLabel,
        action: `${node.properties.label} unavailable (service/storage down)`,
        outgoingPayload: '503 Service Unavailable',
        latencyMs: edgeDelay,
        status: 'ERROR',
      });
      errorDetail = `${node.properties.label} is unavailable.`;
      return false;
    }

    if (nodeLatency > node.properties.timeoutMs) {
      if (node.properties.circuitBreakerEnabled) {
        currentTimeMs += node.properties.timeoutMs;
        pushEvent({
          timestampMs: currentTimeMs,
          nodeId: node.id,
          nodeName: node.properties.label,
          edgeId: incomingEdge?.id,
          channel: 'ERROR',
          incomingRequest: incomingLabel,
          action: `Timeout (${nodeLatency}ms > ${node.properties.timeoutMs}ms) — Circuit Breaker tripped OPEN`,
          outgoingPayload: '503 Circuit Open',
          latencyMs: node.properties.timeoutMs + edgeDelay,
          status: 'ERROR',
        });
        errorDetail = `${node.properties.label} exceeded timeout (${nodeLatency}ms) and tripped its Circuit Breaker.`;
        return false;
      }

      currentTimeMs += node.properties.timeoutMs;
      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        edgeId: incomingEdge?.id,
        channel: 'ERROR',
        incomingRequest: incomingLabel,
        action: `Request timed out after ${node.properties.timeoutMs}ms (simulated processing: ${nodeLatency}ms)`,
        outgoingPayload: '504 Gateway Timeout',
        latencyMs: node.properties.timeoutMs + edgeDelay,
        status: 'ERROR',
      });
      errorDetail = `${node.properties.label} timed out (${nodeLatency}ms > ${node.properties.timeoutMs}ms).`;
      return false;
    }

    currentTimeMs += nodeLatency;
    const outEdges = outgoing.get(node.id) ?? [];

    // ── Redis Cache Behavior ──────────────────────────────────────────────
    if (node.type === 'redis-cache') {
      const ov = failures.nodeOverrides[node.id];
      const forceMiss =
        ov?.forceCacheMiss !== undefined
          ? ov.forceCacheMiss
          : Boolean(node.properties.forceCacheMiss);

      if (!forceMiss) {
        pushEvent({
          timestampMs: currentTimeMs,
          nodeId: node.id,
          nodeName: node.properties.label,
          edgeId: incomingEdge?.id,
          channel: 'RESPONSE',
          incomingRequest: incomingLabel,
          action: `CACHE HIT (${node.properties.cacheStrategy ?? 'cache-aside'}, TTL ${node.properties.ttlSeconds ?? 300}s)`,
          outgoingPayload: '200 OK (Cached payload)',
          latencyMs: nodeLatency + edgeDelay,
          status: 'OK',
        });
        return true;
      }

      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        edgeId: incomingEdge?.id,
        channel: 'SYNC',
        incomingRequest: incomingLabel,
        action: 'CACHE MISS — falling back to origin database',
        outgoingPayload: 'DB Query fallback',
        latencyMs: nodeLatency + edgeDelay,
        status: 'WARN',
      });

      const dbEdge = outEdges.find((e) => {
        const t = nodeMap.get(e.target);
        return t && STORAGE_TYPES.has(t.type) && t.type !== 'redis-cache';
      });
      if (!dbEdge) {
        errorDetail = 'Cache miss occurred but Redis Cache has no fallback database edge.';
        return false;
      }
      const dbNode = nodeMap.get(dbEdge.target)!;
      const dbOk = traverseSync(dbNode, dbEdge, 'Cache-miss DB lookup');
      if (!dbOk) return false;

      currentTimeMs += 3;
      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        channel: 'SYNC',
        incomingRequest: 'Origin DB row',
        action: `Cache populated (SET key EX ${node.properties.ttlSeconds ?? 300})`,
        outgoingPayload: '200 OK (Warm cache)',
        latencyMs: 3,
        status: 'OK',
      });
      return true;
    }

    // ── Terminal Storage Behavior ─────────────────────────────────────────
    if (STORAGE_TYPES.has(node.type)) {
      const op =
        node.properties.dbOperation === 'READ'
          ? 'SELECT'
          : node.properties.dbOperation === 'WRITE'
            ? 'INSERT / UPDATE'
            : request.method === 'POST'
              ? 'INSERT'
              : 'SELECT';
      pushEvent({
        timestampMs: currentTimeMs,
        nodeId: node.id,
        nodeName: node.properties.label,
        edgeId: incomingEdge?.id,
        channel: 'SYNC',
        incomingRequest: incomingLabel,
        action: `${op} operation completed (pool limit ${node.properties.connectionLimit ?? 100})`,
        outgoingPayload: 'ResultSet / Ack',
        latencyMs: nodeLatency + edgeDelay,
        status: 'OK',
      });
      return true;
    }

    // ── Entry / Gateway / Load Balancer / Compute Behavior ────────────────
    const def = COMPONENT_DEF_BY_TYPE[node.type];
    const actionDesc =
      node.type === 'client' ||
      node.type === 'web-browser' ||
      node.type === 'mobile-app'
        ? `${request.method} ${node.properties.endpoint || request.path}`
        : node.type === 'api-gateway'
          ? 'Route validated & JWT/policy headers verified'
          : node.type === 'load-balancer'
            ? `Routing across ${outEdges.length} upstream target(s)`
            : node.type === 'rate-limiter'
              ? `Allowed within ${node.properties.rateLimitRps ?? 200} RPS budget`
              : `${def.name} processed ${request.method} ${node.properties.endpoint || request.path}`;

    pushEvent({
      timestampMs: currentTimeMs,
      nodeId: node.id,
      nodeName: node.properties.label,
      edgeId: incomingEdge?.id,
      channel: 'SYNC',
      incomingRequest: incomingLabel,
      action: actionDesc,
      outgoingPayload: outEdges[0]?.connectionType ?? 'Completed',
      latencyMs: nodeLatency + edgeDelay,
      status: 'OK',
    });

    if (node.id === request.targetNodeId) {
      return true;
    }

    // Separate synchronous edges vs asynchronous Message Broker / Queue edges
    const syncEdges: ArchitectureEdge[] = [];
    for (const e of outEdges) {
      const target = nodeMap.get(e.target);
      if (!target) continue;
      if (e.connectionType === 'Message Event' || ASYNC_BROKER_TYPES.has(target.type)) {
        asyncQueue.push({
          edge: e,
          fromName: node.properties.label,
          triggerTimeMs: currentTimeMs,
        });
      } else {
        syncEdges.push(e);
      }
    }

    if (syncEdges.length === 0) {
      return true;
    }

    // Load Balancer / Reverse Proxy / Circuit Breaker picks healthy target or fails over
    if (
      (node.type === 'load-balancer' ||
        node.type === 'reverse-proxy' ||
        node.type === 'circuit-breaker') &&
      syncEdges.length > 1
    ) {
      for (let i = 0; i < syncEdges.length; i++) {
        const candidateEdge = syncEdges[i];
        const candidateNode = nodeMap.get(candidateEdge.target)!;
        if (getEffectiveAvailability(candidateNode, failures)) {
          if (i > 0) {
            pushEvent({
              timestampMs: currentTimeMs,
              nodeId: node.id,
              nodeName: node.properties.label,
              channel: 'SYNC',
              incomingRequest: 'Failover check',
              action: `Primary target down — rerouted to healthy "${candidateNode.properties.label}"`,
              outgoingPayload: candidateEdge.connectionType,
              latencyMs: 2,
              status: 'WARN',
            });
          }
          return traverseSync(
            candidateNode,
            candidateEdge,
            `${candidateEdge.connectionType} -> ${candidateNode.properties.label}`
          );
        }
      }
    }

    // If a Backend Service has both Redis Cache and DB wired (cache-aside sibling layout), check cache first
    const cacheEdge = syncEdges.find(
      (e) => nodeMap.get(e.target)?.type === 'redis-cache'
    );
    if (cacheEdge && syncEdges.length > 1) {
      const cacheNode = nodeMap.get(cacheEdge.target)!;
      const cacheAvailable = getEffectiveAvailability(cacheNode, failures);
      const ov = failures.nodeOverrides[cacheNode.id];
      const forceMiss = Boolean(ov?.forceCacheMiss || cacheNode.properties.forceCacheMiss);

      if (cacheAvailable && !forceMiss) {
        return traverseSync(cacheNode, cacheEdge, 'Cache Lookup');
      }
      if (cacheAvailable) {
        pushEvent({
          timestampMs: currentTimeMs + getEffectiveNodeLatency(cacheNode, failures),
          nodeId: cacheNode.id,
          nodeName: cacheNode.properties.label,
          edgeId: cacheEdge.id,
          channel: 'SYNC',
          incomingRequest: 'Cache Lookup',
          action: 'CACHE MISS — forwarding query to database',
          outgoingPayload: 'Database Query',
          latencyMs: getEffectiveNodeLatency(cacheNode, failures),
          status: 'WARN',
        });
        currentTimeMs += getEffectiveNodeLatency(cacheNode, failures);
      }
      const fallbackEdges = syncEdges.filter((e) => e.id !== cacheEdge.id);
      for (const fe of fallbackEdges) {
        const tgt = nodeMap.get(fe.target)!;
        if (!traverseSync(tgt, fe, fe.connectionType)) return false;
      }
      return true;
    }

    // Standard synchronous traversal across outgoing sync dependencies
    for (const se of syncEdges) {
      const nextNode = nodeMap.get(se.target)!;
      const ok = traverseSync(nextNode, se, se.connectionType);
      if (!ok) {
        // Retry policy if configured on current service
        if (node.properties.retries > 0 && !getEffectiveAvailability(nextNode, failures)) {
          pushEvent({
            timestampMs: currentTimeMs + 15,
            nodeId: node.id,
            nodeName: node.properties.label,
            channel: 'ERROR',
            incomingRequest: `Retry x${node.properties.retries}`,
            action: `Retried ${node.properties.retries} time(s) — "${nextNode.properties.label}" still unreachable`,
            outgoingPayload: '502 Bad Gateway',
            latencyMs: 15,
            status: 'ERROR',
          });
          currentTimeMs += 15;
        }
        return false;
      }
    }

    return true;
  };

  syncFailed = !traverseSync(
    startNode,
    undefined,
    `${request.method} ${request.path}`
  );

  // Return synchronous HTTP response to Entry Point
  if (!syncFailed) {
    currentTimeMs += 4;
    pushEvent({
      timestampMs: currentTimeMs,
      nodeId: startNode.id,
      nodeName: startNode.properties.label,
      channel: 'RESPONSE',
      incomingRequest: '200 / 201 Response',
      action:
        asyncQueue.length > 0
          ? 'Synchronous HTTP response returned (async events dispatched in background)'
          : 'Response returned to caller',
      outgoingPayload: request.method === 'POST' ? 'HTTP 201 Created' : 'HTTP 200 OK',
      latencyMs: 4,
      status: 'OK',
    });
  }

  // Process Asynchronous Events if sync succeeded
  if (!syncFailed && asyncQueue.length > 0) {
    let asyncClock = currentTimeMs;
    const processAsync = (
      edge: ArchitectureEdge,
      parentTime: number,
      depth: number
    ) => {
      if (depth > 8) return;
      const target = nodeMap.get(edge.target);
      if (!target) return;

      const edgeLag = getEffectiveEdgeLatency(edge, failures);
      const ov = failures.nodeOverrides[target.id];
      const brokerDelay =
        (ov?.brokerDelayMs ?? target.properties.brokerDelayMs ?? 0) +
        (ov?.extraDelayMs ?? 0);
      const procMs = target.properties.latencyMs + brokerDelay;
      asyncClock = Math.max(asyncClock, parentTime) + edgeLag + procMs;

      if (!getEffectiveAvailability(target, failures)) {
        asyncDelayed = true;
        pushEvent({
          timestampMs: asyncClock,
          nodeId: target.id,
          nodeName: target.properties.label,
          edgeId: edge.id,
          channel: 'ERROR',
          incomingRequest: edge.connectionType,
          action: `[ASYNC] ${target.properties.label} unavailable — message parked / DLQ`,
          outgoingPayload: 'Dead-lettered',
          latencyMs: edgeLag,
          status: 'ERROR',
        });
        return;
      }

      if (brokerDelay > 120) asyncDelayed = true;

      pushEvent({
        timestampMs: asyncClock,
        nodeId: target.id,
        nodeName: target.properties.label,
        edgeId: edge.id,
        channel: 'ASYNC',
        incomingRequest: `Async ${edge.connectionType}`,
        action: ASYNC_BROKER_TYPES.has(target.type)
          ? `Event buffered & routed (${brokerDelay > 0 ? `+${brokerDelay}ms queue lag` : 'nominal'})`
          : `Async consumer processed event`,
        outgoingPayload: 'Ack',
        latencyMs: edgeLag + procMs,
        status: brokerDelay > 120 ? 'WARN' : 'OK',
      });

      for (const nextEdge of outgoing.get(target.id) ?? []) {
        processAsync(nextEdge, asyncClock, depth + 1);
      }
    };

    for (const item of asyncQueue) {
      processAsync(item.edge, item.triggerTimeMs, 0);
    }
    currentTimeMs = asyncClock;
  }

  return {
    requestId: request.requestId,
    outcome: syncFailed
      ? 'FAILED'
      : asyncDelayed
        ? 'PARTIAL_ASYNC_DELAYED'
        : 'SUCCESS',
    totalTimeMs: currentTimeMs,
    visitedNodeIds,
    trace,
    summary: syncFailed
      ? `FAILED: ${errorDetail ?? 'Downstream component failure.'}`
      : asyncDelayed
        ? `SYNC SUCCEEDED · ASYNC CONSUMER DELAYED/DEGRADED (${currentTimeMs}ms simulated)`
        : `SUCCESS (${trace.length} events · ${currentTimeMs}ms simulated)`,
    errorDetail,
  };
}
