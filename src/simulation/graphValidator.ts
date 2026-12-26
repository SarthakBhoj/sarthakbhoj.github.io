import {
  ASYNC_BROKER_TYPES,
  COMPONENT_DEF_BY_TYPE,
  ENTRY_POINT_TYPES,
  STORAGE_TYPES,
} from './componentBehaviors';
import type {
  ArchitectureEdge,
  ArchitectureNode,
  ValidationCheck,
  ValidationResult,
} from './simulationTypes';

export function validateArchitecture(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
  sourceNodeId: string,
  targetNodeId?: string
): ValidationResult {
  const checks: ValidationCheck[] = [];

  if (nodes.length === 0) {
    return {
      valid: false,
      canSimulate: false,
      summary: 'INVALID ARCHITECTURE',
      checks: [
        {
          level: 'FAIL',
          message: 'Canvas is empty. Drag components or load a template first.',
        },
      ],
    };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const sourceNode = nodeMap.get(sourceNodeId);

  // 1. Valid starting point
  if (!sourceNode) {
    const firstEntry = nodes.find((n) => ENTRY_POINT_TYPES.has(n.type));
    checks.push({
      level: 'FAIL',
      message: firstEntry
        ? `Selected request source is missing. Select "${firstEntry.properties.label}" in Inspector.`
        : 'No valid entry point found (add Client, Web Browser, Mobile App, or External API).',
    });
  } else if (!ENTRY_POINT_TYPES.has(sourceNode.type)) {
    checks.push({
      level: 'WARN',
      nodeId: sourceNode.id,
      message: `Start node "${sourceNode.properties.label}" is not a standard Entry Point component.`,
    });
  } else {
    checks.push({
      level: 'PASS',
      nodeId: sourceNode.id,
      message: `${sourceNode.properties.label} configured as request source`,
    });
  }

  // 2. Port compatibility & invalid links
  const outgoingMap = new Map<string, ArchitectureEdge[]>();
  const incomingMap = new Map<string, ArchitectureEdge[]>();

  for (const edge of edges) {
    if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) continue;

    if (edge.source === edge.target) {
      checks.push({
        level: 'FAIL',
        nodeId: edge.source,
        message: `Self-loop connection rejected on "${nodeMap.get(edge.source)?.properties.label}".`,
      });
      continue;
    }

    const src = nodeMap.get(edge.source)!;
    const tgt = nodeMap.get(edge.target)!;
    const srcDef = COMPONENT_DEF_BY_TYPE[src.type];
    const tgtDef = COMPONENT_DEF_BY_TYPE[tgt.type];

    if (!srcDef.providesOutput) {
      checks.push({
        level: 'FAIL',
        nodeId: src.id,
        message: `"${src.properties.label}" is a terminal sink and cannot emit outgoing requests.`,
      });
    }
    if (!tgtDef.acceptsInput) {
      checks.push({
        level: 'FAIL',
        nodeId: tgt.id,
        message: `Invalid connection into entry point "${tgt.properties.label}".`,
      });
    }
    if (STORAGE_TYPES.has(src.type) && src.type !== 'redis-cache' && tgt.type === 'cdn') {
      checks.push({
        level: 'FAIL',
        nodeId: tgt.id,
        message: 'Unsupported topology: CDN cannot sit downstream of a database.',
      });
    }

    const outList = outgoingMap.get(edge.source) ?? [];
    outList.push(edge);
    outgoingMap.set(edge.source, outList);

    const inList = incomingMap.get(edge.target) ?? [];
    inList.push(edge);
    incomingMap.set(edge.target, inList);
  }

  // 3. Unsupported consumer placement checks
  for (const node of nodes) {
    if (node.type === 'event-consumer') {
      const incoming = incomingMap.get(node.id) ?? [];
      const hasBrokerUpstream = incoming.some((e) => {
        const up = nodeMap.get(e.source);
        return up && ASYNC_BROKER_TYPES.has(up.type);
      });
      if (incoming.length > 0 && !hasBrokerUpstream) {
        checks.push({
          level: 'WARN',
          nodeId: node.id,
          message: `"${node.properties.label}" typically subscribes to a Message Broker or Message Queue.`,
        });
      }
    }
  }

  // 4. Reachability BFS from source
  const reachable = new Set<string>();
  if (sourceNode) {
    const queue = [sourceNode.id];
    reachable.add(sourceNode.id);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const edge of outgoingMap.get(curr) ?? []) {
        if (!reachable.has(edge.target)) {
          reachable.add(edge.target);
          queue.push(edge.target);
        }
      }
    }
  }

  if (sourceNode && (outgoingMap.get(sourceNode.id)?.length ?? 0) === 0) {
    checks.push({
      level: 'FAIL',
      nodeId: sourceNode.id,
      message: `"${sourceNode.properties.label}" has no outgoing connections.`,
    });
  }

  // 5. Disconnected nodes
  for (const node of nodes) {
    if (sourceNode && !reachable.has(node.id)) {
      checks.push({
        level: 'WARN',
        nodeId: node.id,
        message: `${node.properties.label} is disconnected from the active request path`,
      });
    }
  }

  // 6. Destination reachability
  if (targetNodeId) {
    const targetNode = nodeMap.get(targetNodeId);
    if (!targetNode) {
      checks.push({
        level: 'FAIL',
        message: 'Selected destination node no longer exists.',
      });
    } else if (sourceNode && !reachable.has(targetNodeId)) {
      checks.push({
        level: 'FAIL',
        nodeId: targetNodeId,
        message: `Destination "${targetNode.properties.label}" is unreachable from "${sourceNode.properties.label}".`,
      });
    } else if (targetNode) {
      checks.push({
        level: 'PASS',
        nodeId: targetNode.id,
        message: `Destination "${targetNode.properties.label}" reachable`,
      });
    }
  } else if (sourceNode) {
    const hasTerminal = Array.from(reachable).some((id) => {
      if (id === sourceNode.id) return false;
      const n = nodeMap.get(id);
      return (
        n &&
        (STORAGE_TYPES.has(n.type) ||
          (outgoingMap.get(id)?.length ?? 0) === 0)
      );
    });
    if (!hasTerminal) {
      checks.push({
        level: 'FAIL',
        message:
          'No reachable database or terminal service destination found from entry point.',
      });
    } else {
      checks.push({
        level: 'PASS',
        message: 'Reachable processing/storage destination verified',
      });
    }
  }

  // 7. Cycle detection via DFS
  const color = new Map<string, 0 | 1 | 2>();
  let hasCycle = false;
  const dfs = (id: string) => {
    color.set(id, 1);
    for (const edge of outgoingMap.get(id) ?? []) {
      const c = color.get(edge.target) ?? 0;
      if (c === 1) hasCycle = true;
      else if (c === 0) dfs(edge.target);
    }
    color.set(id, 2);
  };
  for (const n of nodes) {
    if ((color.get(n.id) ?? 0) === 0) dfs(n.id);
  }
  if (hasCycle) {
    checks.push({
      level: 'WARN',
      message: 'Directed cycle detected — simulation enforces a 24-hop loop guard.',
    });
  }

  const hasFail = checks.some((c) => c.level === 'FAIL');
  const hasWarn = checks.some((c) => c.level === 'WARN');

  return {
    valid: !hasFail && !hasWarn,
    canSimulate: !hasFail,
    summary: hasFail
      ? 'INVALID ARCHITECTURE'
      : hasWarn
        ? 'ARCHITECTURE REQUIRES ATTENTION'
        : 'ARCHITECTURE VALID',
    checks,
  };
}
