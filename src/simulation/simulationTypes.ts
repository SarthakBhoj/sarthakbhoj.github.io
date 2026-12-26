export type ComponentCategory =
  | 'Entry Points'
  | 'Networking'
  | 'Compute & Services'
  | 'Storage'
  | 'Messaging & Async'
  | 'Infrastructure';

export type ComponentTypeId =
  | 'client'
  | 'web-browser'
  | 'mobile-app'
  | 'external-api'
  | 'dns'
  | 'load-balancer'
  | 'reverse-proxy'
  | 'api-gateway'
  | 'rate-limiter'
  | 'backend-service'
  | 'auth-service'
  | 'order-service'
  | 'inventory-service'
  | 'notification-service'
  | 'worker-service'
  | 'postgresql'
  | 'mysql'
  | 'mongodb'
  | 'redis-cache'
  | 'object-storage'
  | 'message-broker'
  | 'message-queue'
  | 'event-consumer'
  | 'background-worker'
  | 'cdn'
  | 'logging-service'
  | 'monitoring-service'
  | 'circuit-breaker';

export type ConnectionType =
  | 'HTTP Request'
  | 'REST Response'
  | 'Database Query'
  | 'Message Event'
  | 'Cache Lookup'
  | 'Internal Service Call';

export type CacheStrategy = 'cache-aside' | 'write-through' | 'read-through';
export type DbOperation = 'READ' | 'WRITE' | 'READ_WRITE';

export interface ComponentProperties {
  label: string;
  endpoint?: string;
  latencyMs: number;
  timeoutMs: number;
  retries: number;
  available: boolean;
  cacheStrategy?: CacheStrategy;
  ttlSeconds?: number;
  forceCacheMiss?: boolean;
  dbOperation?: DbOperation;
  connectionLimit?: number;
  rateLimitRps?: number;
  brokerDelayMs?: number;
  circuitBreakerEnabled?: boolean;
  circuitTripped?: boolean;
  simulatedDelaySpikeMs?: number;
}

export interface ComponentDefinition {
  type: ComponentTypeId;
  name: string;
  category: ComponentCategory;
  shortDesc: string;
  acceptsInput: boolean;
  providesOutput: boolean;
  defaultConnectionType: ConnectionType;
  defaultProps: Omit<ComponentProperties, 'label'>;
}

export interface ArchitectureNode {
  id: string;
  type: ComponentTypeId;
  position: { x: number; y: number };
  properties: ComponentProperties;
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  sourcePort: 'out';
  targetPort: 'in';
  connectionType: ConnectionType;
  latencyMs?: number;
}

export interface FailureConfiguration {
  nodeOverrides: Record<
    string,
    {
      unavailable?: boolean;
      extraDelayMs?: number;
      forceCacheMiss?: boolean;
      brokerDelayMs?: number;
    }
  >;
  edgeLatencyOverrides: Record<string, number>;
}

export interface SimulationRequest {
  requestId: string;
  method: 'GET' | 'POST';
  path: string;
  sourceNodeId: string;
  targetNodeId?: string;
  simulateCacheWarmSecondRun?: boolean;
}

export interface ValidationCheck {
  level: 'PASS' | 'WARN' | 'FAIL';
  message: string;
  nodeId?: string;
}

export interface ValidationResult {
  valid: boolean;
  canSimulate: boolean;
  summary:
    | 'ARCHITECTURE VALID'
    | 'ARCHITECTURE REQUIRES ATTENTION'
    | 'INVALID ARCHITECTURE';
  checks: ValidationCheck[];
}

export interface TraceEvent {
  id: string;
  index: number;
  timestampMs: number;
  nodeId: string;
  nodeName: string;
  edgeId?: string;
  channel: 'SYNC' | 'ASYNC' | 'RESPONSE' | 'ERROR';
  incomingRequest: string;
  action: string;
  outgoingPayload: string;
  latencyMs: number;
  status: 'OK' | 'WARN' | 'ERROR';
}

export interface SimulationResult {
  requestId: string;
  outcome: 'SUCCESS' | 'FAILED' | 'PARTIAL_ASYNC_DELAYED';
  totalTimeMs: number;
  visitedNodeIds: string[];
  trace: TraceEvent[];
  summary: string;
  errorDetail?: string;
}

export interface ArchitectureTemplate {
  id: string;
  code: string;
  name: string;
  description: string;
  requestMethod: 'GET' | 'POST';
  requestPath: string;
  sourceNodeId: string;
  targetNodeId?: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface DesignChallenge {
  id: string;
  number: string;
  title: string;
  objective: string;
  allowedTypes: ComponentTypeId[];
  hint: string;
  reasoning: string;
  starterTemplateId?: string;
  validate: (
    nodes: ArchitectureNode[],
    edges: ArchitectureEdge[],
    failures: FailureConfiguration,
    lastResult: SimulationResult | null
  ) => { passed: boolean; feedback: string[] };
}
