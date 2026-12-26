import type { BoxCollider } from '../../controls/CollisionWorld';

export type ConceptPlinthId =
  | 'networking'
  | 'caching'
  | 'databases'
  | 'distributed'
  | 'reliability'
  | 'microservices';

export interface ConceptPlinthMeta {
  id: ConceptPlinthId;
  code: string;
  title: string;
  subtitle: string;
  defaultConceptId: string;
  position: [number, number, number];
  yaw: number;
}

export const LAB_BOUNDS = {
  minX: -10.2,
  maxX: 10.2,
  minZ: -10.2,
  maxZ: 10.2,
};

export const LAB_CONSOLE_ANCHOR: [number, number, number] = [0, 0, 0.5];

export const LAB_CONCEPT_PLINTHS: ConceptPlinthMeta[] = [
  {
    id: 'networking',
    code: 'M-01',
    title: 'Networking & Ingress',
    subtitle: 'Load balancing, API gateways, DNS & rate limits',
    defaultConceptId: 'load-balancing',
    position: [-7.2, 0, 4.0],
    yaw: Math.PI * 0.42,
  },
  {
    id: 'caching',
    code: 'M-02',
    title: 'Caching & Hot Paths',
    subtitle: 'Cache-aside patterns, TTL & fallback isolation',
    defaultConceptId: 'caching',
    position: [-7.2, 0, -3.6],
    yaw: Math.PI * 0.55,
  },
  {
    id: 'databases',
    code: 'M-03',
    title: 'Databases & Storage',
    subtitle: 'Replication, sharding & durable write paths',
    defaultConceptId: 'db-replication',
    position: [-3.3, 0, -7.8],
    yaw: 0.16,
  },
  {
    id: 'distributed',
    code: 'M-04',
    title: 'Distributed Systems',
    subtitle: 'CAP theorem, consistency & distributed transactions',
    defaultConceptId: 'cap-theorem',
    position: [3.3, 0, -7.8],
    yaw: -0.16,
  },
  {
    id: 'reliability',
    code: 'M-05',
    title: 'Reliability & Faults',
    subtitle: 'Availability, circuit breakers, retries & backoff',
    defaultConceptId: 'circuit-breakers',
    position: [7.2, 0, -3.6],
    yaw: -Math.PI * 0.55,
  },
  {
    id: 'microservices',
    code: 'M-06',
    title: 'Microservices & Async',
    subtitle: 'Message queues, fan-out & horizontal scale',
    defaultConceptId: 'message-queues',
    position: [7.2, 0, 4.0],
    yaw: -Math.PI * 0.42,
  },
];

export const LAB_COLLIDERS: BoxCollider[] = [
  // Central holographic simulation table & angled front control deck
  { id: 'lab-console-table', minX: -2.15, maxX: 2.15, minZ: -1.75, maxZ: 2.1 },
  // Six peripheral concept plinths
  { id: 'lab-plinth-networking', minX: -8.25, maxX: -6.15, minZ: 2.95, maxZ: 5.05 },
  { id: 'lab-plinth-caching', minX: -8.25, maxX: -6.15, minZ: -4.65, maxZ: -2.55 },
  { id: 'lab-plinth-databases', minX: -4.35, maxX: -2.25, minZ: -8.85, maxZ: -6.75 },
  { id: 'lab-plinth-distributed', minX: 2.25, maxX: 4.35, minZ: -8.85, maxZ: -6.75 },
  { id: 'lab-plinth-reliability', minX: 6.15, maxX: 8.25, minZ: -4.65, maxZ: -2.55 },
  { id: 'lab-plinth-microservices', minX: 6.15, maxX: 8.25, minZ: 2.95, maxZ: 5.05 },
];

export function resolveLabMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < LAB_BOUNDS.minX ||
      x + r > LAB_BOUNDS.maxX ||
      z - r < LAB_BOUNDS.minZ ||
      z + r > LAB_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const b of LAB_COLLIDERS) {
      if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        return true;
      }
    }
    return false;
  };

  let nx = currentX;
  let nz = currentZ;
  if (!hits(targetX, currentZ)) nx = targetX;
  if (!hits(nx, targetZ)) nz = targetZ;
  return [nx, nz];
}
