import type {
  ArchitectureEdge,
  ArchitectureNode,
  DesignChallenge,
} from '../simulation/simulationTypes';

function hasReachablePath(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
  startTypes: string[],
  endTypes: string[]
): boolean {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const arr = adj.get(e.source) ?? [];
    arr.push(e.target);
    adj.set(e.source, arr);
  }
  const starts = nodes.filter((n) => startTypes.includes(n.type));
  for (const s of starts) {
    const seen = new Set<string>([s.id]);
    const q = [s.id];
    while (q.length > 0) {
      const curr = q.shift()!;
      const currNode = nodeMap.get(curr);
      if (currNode && endTypes.includes(currNode.type) && curr !== s.id) {
        return true;
      }
      for (const nxt of adj.get(curr) ?? []) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          q.push(nxt);
        }
      }
    }
  }
  return false;
}

export const DESIGN_CHALLENGES: DesignChallenge[] = [
  {
    id: 'ch-basic-web',
    number: '01',
    title: 'Build a Basic Web Architecture',
    objective:
      'Construct a valid synchronous request path connecting Client -> API Gateway -> Backend Service -> Database.',
    allowedTypes: ['client', 'api-gateway', 'backend-service', 'postgresql', 'mysql', 'mongodb'],
    hint: 'Connect Client to API Gateway, API Gateway to Backend Service, and Backend Service to a Database.',
    reasoning:
      'Routing client calls through an API Gateway decouples external endpoints from internal backend services and database access.',
    validate: (nodes, edges) => {
      const feedback: string[] = [];
      const hasClient = nodes.some((n) => n.type === 'client');
      const hasGw = nodes.some((n) => n.type === 'api-gateway');
      const hasBackend = nodes.some((n) => n.type === 'backend-service');
      const hasDb = nodes.some((n) =>
        ['postgresql', 'mysql', 'mongodb'].includes(n.type)
      );
      const pathOk = hasReachablePath(
        nodes,
        edges,
        ['client'],
        ['postgresql', 'mysql', 'mongodb']
      );

      if (!hasClient) feedback.push('Missing Client entry node.');
      if (!hasGw) feedback.push('Missing API Gateway node.');
      if (!hasBackend) feedback.push('Missing Backend Service node.');
      if (!hasDb) feedback.push('Missing Database destination.');
      if (hasClient && hasDb && !pathOk)
        feedback.push('Client cannot reach a Database through connected edges.');

      const gwBeforeBe = hasReachablePath(
        nodes,
        edges,
        ['api-gateway'],
        ['backend-service']
      );
      if (hasGw && hasBackend && !gwBeforeBe) {
        feedback.push('API Gateway must connect downstream to Backend Service.');
      }

      return {
        passed: hasClient && hasGw && hasBackend && hasDb && pathOk && gwBeforeBe,
        feedback:
          feedback.length === 0
            ? ['Client -> API Gateway -> Backend Service -> Database verified!']
            : feedback,
      };
    },
  },
  {
    id: 'ch-cache-aside',
    number: '02',
    title: 'Implement Cache-Aside with Redis',
    objective:
      'Place Redis Cache between your Backend Service and Database so cache misses fall back cleanly to storage.',
    allowedTypes: ['client', 'api-gateway', 'backend-service', 'redis-cache', 'postgresql'],
    hint: 'Load Template 03 (Cache-Aside) or wire Backend Service -> Redis Cache -> PostgreSQL.',
    reasoning:
      'Putting Redis ahead of PostgreSQL lets cache hits return in single-digit milliseconds while misses fall back cleanly.',
    starterTemplateId: 'basic-web',
    validate: (nodes, edges) => {
      const feedback: string[] = [];
      const hasRedis = nodes.some((n) => n.type === 'redis-cache');
      const svcToRedis = hasReachablePath(
        nodes,
        edges,
        ['backend-service', 'order-service'],
        ['redis-cache']
      );
      const redisToDb = hasReachablePath(
        nodes,
        edges,
        ['redis-cache'],
        ['postgresql', 'mysql', 'mongodb']
      );

      if (!hasRedis) feedback.push('Add a Redis Cache node.');
      if (hasRedis && !svcToRedis)
        feedback.push('Connect a backend service into Redis Cache.');
      if (hasRedis && !redisToDb)
        feedback.push('Connect Redis Cache to a fallback Database (or sibling fallback).');

      return {
        passed: hasRedis && svcToRedis && redisToDb,
        feedback:
          feedback.length === 0
            ? ['Cache-aside topology verified: Backend -> Redis -> DB!']
            : feedback,
      };
    },
  },
  {
    id: 'ch-async-broker',
    number: '03',
    title: 'Decouple Notifications via Message Broker',
    objective:
      'Add asynchronous notification processing using a Message Broker (or Queue) fed by a service.',
    allowedTypes: [
      'client',
      'api-gateway',
      'order-service',
      'backend-service',
      'message-broker',
      'message-queue',
      'notification-service',
      'postgresql',
    ],
    hint: 'Connect Order/Backend Service -> Message Broker -> Notification Service using Message Event edges.',
    reasoning:
      'Offloading notifications to an async broker keeps the synchronous HTTP response fast even when notification delivery lags.',
    starterTemplateId: 'basic-web',
    validate: (nodes, edges) => {
      const feedback: string[] = [];
      const hasBroker = nodes.some(
        (n) => n.type === 'message-broker' || n.type === 'message-queue'
      );
      const svcToBroker = hasReachablePath(
        nodes,
        edges,
        ['order-service', 'backend-service'],
        ['message-broker', 'message-queue']
      );
      const brokerToNotif = hasReachablePath(
        nodes,
        edges,
        ['message-broker', 'message-queue'],
        ['notification-service', 'event-consumer']
      );

      if (!hasBroker) feedback.push('Add a Message Broker or Message Queue.');
      if (hasBroker && !svcToBroker)
        feedback.push('Connect Backend/Order Service into the Message Broker.');
      if (hasBroker && !brokerToNotif)
        feedback.push('Connect Message Broker to Notification Service or Event Consumer.');

      return {
        passed: hasBroker && svcToBroker && brokerToNotif,
        feedback:
          feedback.length === 0
            ? ['Asynchronous decoupled event flow verified!']
            : feedback,
      };
    },
  },
  {
    id: 'ch-db-failure',
    number: '04',
    title: 'Diagnose a Database Outage',
    objective:
      'Inject a Database Failure on any Database node and run the simulation to observe the failed trace.',
    allowedTypes: ['client', 'api-gateway', 'backend-service', 'postgresql'],
    hint: 'Open Failure Injection, disable PostgreSQL / Order Database, and click Run Simulation.',
    reasoning:
      'Understanding which synchronous endpoints collapse when a database drops clarifies why caches, replicas, or async decoupling matter.',
    starterTemplateId: 'basic-web',
    validate: (nodes, _edges, failures, lastResult) => {
      const feedback: string[] = [];
      const dbNodes = nodes.filter((n) =>
        ['postgresql', 'mysql', 'mongodb'].includes(n.type)
      );
      const anyDbDown = dbNodes.some(
        (n) => !n.properties.available || failures.nodeOverrides[n.id]?.unavailable
      );
      const ranAndFailed = Boolean(lastResult && lastResult.outcome === 'FAILED');

      if (!anyDbDown)
        feedback.push('Mark a Database unavailable via Failure Injection or Inspector.');
      if (!ranAndFailed)
        feedback.push('Click Run Simulation so the trace captures the database failure.');

      return {
        passed: anyDbDown && ranAndFailed,
        feedback:
          feedback.length === 0
            ? ['Database outage reproduced and inspected in Packet Trace!']
            : feedback,
      };
    },
  },
  {
    id: 'ch-resilience',
    number: '05',
    title: 'Configure Retry or Failover Resilience',
    objective:
      'Configure retries >= 1 or circuitBreakerEnabled on a service (or wire Load Balancer failover across two backends) and test under failure.',
    allowedTypes: ['client', 'load-balancer', 'backend-service', 'circuit-breaker', 'postgresql'],
    hint: 'Select a Backend Service in Inspector to enable retries/circuitBreaker, OR wire a Load Balancer to two Backend Services and fail one.',
    reasoning:
      'Configured failover paths and bounded circuit breakers prevent one failed node from cascading silently.',
    starterTemplateId: 'basic-web',
    validate: (nodes, edges, failures) => {
      const feedback: string[] = [];
      const hasRetryOrCb = nodes.some(
        (n) =>
          (n.properties.retries >= 1 && n.type !== 'client') ||
          Boolean(n.properties.circuitBreakerEnabled) ||
          n.type === 'circuit-breaker'
      );
      const lbCount = nodes.filter((n) => n.type === 'load-balancer');
      const hasMultiTargetLb = lbCount.some(
        (lb) => edges.filter((e) => e.source === lb.id).length >= 2
      );
      const hasFailureActive =
        Object.keys(failures.nodeOverrides).length > 0 ||
        nodes.some((n) => !n.properties.available);

      if (!hasRetryOrCb && !hasMultiTargetLb) {
        feedback.push(
          'Enable Circuit Breaker / Retries >= 1 on a service, or connect Load Balancer to >= 2 backends.'
        );
      }
      if (!hasFailureActive) {
        feedback.push('Inject a failure or latency spike to test resilience behavior.');
      }

      return {
        passed: (hasRetryOrCb || hasMultiTargetLb) && hasFailureActive,
        feedback:
          feedback.length === 0
            ? ['Resilience configuration & fault test verified!']
            : feedback,
      };
    },
  },
];
