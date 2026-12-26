import type { EvidenceTag } from './javaTopics';

export interface MicroserviceTopic {
  id: string;
  title: string;
  evidence: EvidenceTag;
  summary: string;
}

export interface MicroserviceNodeInfo {
  id: string;
  name: string;
  role: string;
  endpointOrTopic: string;
}

export const MICROSERVICE_NODES: MicroserviceNodeInfo[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    role: 'Routes external HTTP/WS calls, validates JWTs, applies rate limits cleanly.',
    endpointOrTopic: '/api/** ingress proxy',
  },
  {
    id: 'order-service',
    name: 'Order Service',
    role: 'Creates order aggregates in its private store and coordinates inventory/events.',
    endpointOrTopic: 'POST /orders',
  },
  {
    id: 'inventory-service',
    name: 'Inventory Service',
    role: 'Reserves SKU stock synchronously or consumes OrderPlaced events asynchronously.',
    endpointOrTopic: 'POST /inventory/reserve · topic: order.created',
  },
  {
    id: 'user-service',
    name: 'User Service',
    role: 'Owns user identity, roles, and verified status metadata.',
    endpointOrTopic: 'GET /users/{id}',
  },
  {
    id: 'notification-service',
    name: 'Notification Service',
    role: 'Sends email/push alerts purely from async broker events without blocking checkout.',
    endpointOrTopic: 'consumer: order.created',
  },
  {
    id: 'message-broker',
    name: 'Message Broker',
    role: 'Buffers durable domain events (Kafka / RabbitMQ style) decoupling producers from consumers.',
    endpointOrTopic: 'exchange: events.orders',
  },
];

export const MICROSERVICE_TOPICS: MicroserviceTopic[] = [
  {
    id: 'boundaries',
    title: 'Service Boundaries',
    evidence: 'BUILT',
    summary: 'Separates distinct runtime workloads cleanly (e.g., Trust-Match-A Spring Boot core vs. FastAPI Python ML biometrics).',
  },
  {
    id: 'communication',
    title: 'Sync vs. Async Communication',
    evidence: 'BUILT',
    summary: 'Sync HTTP waits immediately for downstream answers; async events fire cleanly to a broker without holding the user HTTP socket.',
  },
  {
    id: 'gateway',
    title: 'API Gateway / Reverse Proxy',
    evidence: 'BUILT',
    summary: 'Unified ingress coordinator (`nginx/nginx.conf` in Trust-Match-A routing `/`, `/api/`, `/ws/`, `/ml/`).',
  },
  {
    id: 'discovery',
    title: 'Service Discovery',
    evidence: 'BUILT',
    summary: 'Container DNS names (`http://ml-service:8000`) or registries resolve service addresses dynamically without hardcoded IPs.',
  },
  {
    id: 'sync-rest',
    title: 'Synchronous REST / WebClient',
    evidence: 'BUILT',
    summary: 'Direct service-to-service call; simple consistency, but caller latency equals sum of downstream latencies.',
  },
  {
    id: 'async-messaging',
    title: 'Asynchronous Messaging',
    evidence: 'EXPLORING',
    summary: 'Durable broker absorbs spikes cleanly and isolates slow consumers like email notifications from checkout SLA.',
  },
  {
    id: 'failures',
    title: 'Partial Inter-Service Failures',
    evidence: 'EXPLORING',
    summary: 'Without isolation, one slow downstream dependency exhausts caller HTTP thread pools upstream.',
  },
  {
    id: 'resilience',
    title: 'Resilience & Timeouts',
    evidence: 'BUILT',
    summary: 'Explicit connect/read timeouts guarantee calls fail fast instead of hanging threads indefinitely.',
  },
  {
    id: 'circuit-breaker',
    title: 'Circuit Breakers',
    evidence: 'EXPLORING',
    summary: 'Trips open after consecutive errors so requests immediately return fallback behavior while downstream recovers.',
  },
  {
    id: 'retries',
    title: 'Retries with Backoff & Jitter',
    evidence: 'EXPLORING',
    summary: 'Re-attempts transient network blips gently on idempotent calls without creating a thundering herd.',
  },
  {
    id: 'health',
    title: 'Service Health Probes',
    evidence: 'BUILT',
    summary: 'Spring Actuator `/actuator/health` & FastAPI `/health` endpoints tell containers and gateways when a service is ready.',
  },
];

export const SYNC_VS_ASYNC_COMPARISON = [
  {
    dimension: 'Temporal Coupling',
    sync: 'High — Inventory must be UP when Order executes.',
    async: 'Low — Order commits and queues event even if Notification lags or restarts.',
  },
  {
    dimension: 'Client Latency',
    sync: 'Sum of downstream call durations.',
    async: 'Fast user response after broker ACK; consumers run out-of-band.',
  },
  {
    dimension: 'Failure Behavior',
    sync: 'Immediate HTTP 503 error unless retries/fallback handle it.',
    async: 'Broker buffers messages cleanly and retries dead-letter queues.',
  },
  {
    dimension: 'Consistency',
    sync: 'Immediate verification before HTTP 201 returns.',
    async: 'Eventual consistency across consumer databases.',
  },
];
