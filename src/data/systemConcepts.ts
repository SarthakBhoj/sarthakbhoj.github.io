import type { HangarProjectId } from '../world/data/hangarProjects';

export interface SystemConcept {
  id: string;
  title: string;
  group: 'Networking' | 'Databases' | 'Distributed Systems' | 'Caching' | 'Reliability' | 'Microservices';
  explanation: string;
  problem: string;
  howItWorks: string;
  whenToUse: string;
  tradeoffs: string;
  relatedTemplateId: string;
  realRepoConnection?: {
    projectId: HangarProjectId;
    repoName: string;
    note: string;
  };
}

export const SYSTEM_CONCEPTS: SystemConcept[] = [
  {
    id: 'scalability',
    title: 'Scalability',
    group: 'Distributed Systems',
    explanation: 'The ability of a system to handle increasing request volume or data size by adding compute or partitioning state.',
    problem: 'Single-node servers eventually hit CPU, memory, or connection limits under growing traffic.',
    howItWorks: 'Scale vertically (bigger hardware) or horizontally (stateless replicas behind a load balancer).',
    whenToUse: 'Whenever traffic spikes or tenant growth strains single-instance throughput.',
    tradeoffs: 'Horizontal scaling requires stateless application tiers (JWT/external session store) and coordination.',
    relatedTemplateId: 'basic-web',
    realRepoConnection: {
      projectId: 'emas-backend',
      repoName: 'emas-backend',
      note: 'Uses stateless JWT authentication so backend instances do not depend on local HTTP session state.',
    },
  },
  {
    id: 'availability',
    title: 'Availability',
    group: 'Reliability',
    explanation: 'The proportion of time a system remains operational and responsive despite component faults.',
    problem: 'Single points of failure (one DB or service instance) take the whole user workflow offline when they crash.',
    howItWorks: 'Redundant instances, health checks, failover routing, and graceful degradation.',
    whenToUse: 'Critical APIs where downtime disrupts user operations.',
    tradeoffs: 'Adds infrastructure cost and requires careful state synchronization across replicas.',
    relatedTemplateId: 'basic-web',
  },
  {
    id: 'load-balancing',
    title: 'Load Balancing',
    group: 'Networking',
    explanation: 'Distributes incoming client traffic across multiple upstream servers while bypassing unhealthy nodes.',
    problem: 'Traffic concentrated on one server causes overload even when idle capacity exists.',
    howItWorks: 'Uses round-robin, least-connections, or health-probe routing across backend targets.',
    whenToUse: 'Any multi-instance API or service mesh.',
    tradeoffs: 'Requires TLS termination planning and stateless sessions or sticky routing.',
    relatedTemplateId: 'basic-web',
    realRepoConnection: {
      projectId: 'trust-match-a',
      repoName: 'Trust-Match-A',
      note: 'Uses Nginx reverse proxy (/api/, /ws/, /ml/) as the single ingress coordinator across containers.',
    },
  },
  {
    id: 'caching',
    title: 'Caching',
    group: 'Caching',
    explanation: 'Stores frequently read data in low-latency memory (e.g., Redis) ahead of disk-backed databases.',
    problem: 'Repeated identical database reads waste CPU and IOPS and inflate response latency.',
    howItWorks: 'In cache-aside, services check Redis first; on miss they query DB and populate the key with a TTL.',
    whenToUse: 'Read-heavy endpoints with tolerable staleness windows.',
    tradeoffs: 'Stale reads before TTL expiry and cache-invalidation complexity on writes.',
    relatedTemplateId: 'cache-aside',
  },
  {
    id: 'db-replication',
    title: 'Database Replication',
    group: 'Databases',
    explanation: 'Maintains synchronized copies of database state across a primary writer and read replicas.',
    problem: 'Heavy analytical or read traffic slows down transactional writes on a single database node.',
    howItWorks: 'Writes commit on primary and stream via WAL/oplog to replicas.',
    whenToUse: 'Read-heavy workloads or durability requirements across availability zones.',
    tradeoffs: 'Asynchronous replication introduces brief read-after-write replication lag.',
    relatedTemplateId: 'basic-web',
  },
  {
    id: 'sharding',
    title: 'Sharding',
    group: 'Databases',
    explanation: 'Partitions a large dataset horizontally across independent database instances by shard key.',
    problem: 'Dataset size or write throughput outgrows what a single database server can store or index.',
    howItWorks: 'A consistent hash or range key maps records (e.g., tenantId) to a specific shard.',
    whenToUse: 'Very large multi-terabyte datasets after indexing and replication are exhausted.',
    tradeoffs: 'Cross-shard joins and distributed transactions become expensive and complex.',
    relatedTemplateId: 'ecommerce-orders',
  },
  {
    id: 'message-queues',
    title: 'Message Queues',
    group: 'Microservices',
    explanation: 'Decouples request producers from slow or spiky downstream consumers using durable event buffers.',
    problem: 'Running emails, inventory updates, or ML jobs synchronously blocks the user HTTP response.',
    howItWorks: 'Producer commits core state, publishes an event to a broker/queue, and returns immediately while workers process async.',
    whenToUse: 'Notifications, billing webhooks, batch pipelines, and cross-service workflows.',
    tradeoffs: 'Introduces eventual consistency and requires dead-letter queues and idempotent consumers.',
    relatedTemplateId: 'ecommerce-orders',
  },
  {
    id: 'cap-theorem',
    title: 'CAP Theorem',
    group: 'Distributed Systems',
    explanation: 'During a network partition (P), a distributed data store must choose between Consistency (C) or Availability (A).',
    problem: 'Distributed nodes cannot simultaneously guarantee linearizable reads and 100% uptime when links split.',
    howItWorks: 'CP systems reject stale writes/reads on split; AP systems stay writable and reconcile later.',
    whenToUse: 'Guiding database and coordination trade-offs during architecture design.',
    tradeoffs: 'Sacrificing availability protects strict invariants (payments); sacrificing consistency keeps feeds responsive.',
    relatedTemplateId: 'ecommerce-orders',
  },
  {
    id: 'consistency',
    title: 'Consistency Models',
    group: 'Databases',
    explanation: 'Defines when concurrent readers observe a newly written value (strong vs. eventual consistency).',
    problem: 'Cross-service writes and async caches create windows where two components hold different versions of state.',
    howItWorks: 'ACID transactions enforce immediate visibility on one DB; event-driven updates converge asynchronously.',
    whenToUse: 'Strong consistency for balances/auth; eventual consistency for notifications/search indexes.',
    tradeoffs: 'Strong consistency increases coordination latency under load.',
    relatedTemplateId: 'cache-aside',
  },
  {
    id: 'idempotency',
    title: 'Idempotency',
    group: 'Reliability',
    explanation: 'Ensures repeating the same request (due to network retries) applies the side effect at most once.',
    problem: 'Client or broker retries after a lost ACK can create duplicate orders or charges.',
    howItWorks: 'Clients supply an idempotency key checked atomically before committing mutations.',
    whenToUse: 'Payment, order creation, and message-consumer handlers.',
    tradeoffs: 'Requires deduplication key storage and expiry management.',
    relatedTemplateId: 'ecommerce-orders',
  },
  {
    id: 'circuit-breakers',
    title: 'Circuit Breakers',
    group: 'Reliability',
    explanation: 'Automatically stops calling a failing or timing-out dependency once error thresholds trip.',
    problem: 'Threads waiting on a dead downstream service exhaust pools and cascade failures upstream.',
    howItWorks: 'Transitions Closed -> Open (fail fast) -> Half-Open probe to recover cleanly.',
    whenToUse: 'Calling external APIs, ML workers, or non-critical internal services.',
    tradeoffs: 'Needs sensible threshold tuning and fallback responses when open.',
    relatedTemplateId: 'basic-web',
    realRepoConnection: {
      projectId: 'trust-match-a',
      repoName: 'Trust-Match-A',
      note: 'Spring Boot backend configures explicit timeouts toward FastAPI ML endpoints behind internal Docker networking.',
    },
  },
  {
    id: 'retries-backoff',
    title: 'Retries & Backoff',
    group: 'Reliability',
    explanation: 'Re-attempts transient failures with exponentially increasing pauses plus jitter.',
    problem: 'Immediate aggressive retries create a thundering herd that keeps recovering servers down.',
    howItWorks: 'Waits e.g. 100ms, 200ms, 400ms (+ random jitter) before bounded retries.',
    whenToUse: 'Transient network blips on idempotent operations.',
    tradeoffs: 'Retries increase tail latency; non-idempotent requests require idempotency keys first.',
    relatedTemplateId: 'basic-web',
  },
  {
    id: 'distributed-tx',
    title: 'Distributed Transactions',
    group: 'Microservices',
    explanation: 'Coordinates state changes across separate service databases without a single monolithic ACID lock.',
    problem: 'Updating an Order DB and Inventory DB across two services risks partial failure.',
    howItWorks: 'Saga choreography/orchestration executes local commits plus compensating actions on failure.',
    whenToUse: 'Multi-service business workflows where separate services own separate schemas.',
    tradeoffs: 'Significantly more complex than local ACID transactions; prefer modular monoliths when unnecessary.',
    relatedTemplateId: 'ecommerce-orders',
    realRepoConnection: {
      projectId: 'ironwall-backend',
      repoName: 'IronWall-Backend',
      note: 'Pairs MongoDB documents + GridFS binary media in one datastore alongside real-time WebSocket updates.',
    },
  },
];
