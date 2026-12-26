import type { BoxCollider } from '../../controls/CollisionWorld';

export type BackendStationId =
  | 'reactor'
  | 'java-core'
  | 'spring-container'
  | 'rest-gateway'
  | 'security-reactor'
  | 'persistence-engine'
  | 'microservice-network';

export interface BackendStationMeta {
  id: BackendStationId;
  code: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  position: [number, number, number];
  facingYaw: number;
  interactionRadius: number;
  cameraPos: [number, number, number];
  cameraYaw: number;
  cameraPitch: number;
}

export const BACKEND_BOUNDS = {
  minX: -11.4,
  maxX: 11.4,
  minZ: -11.4,
  maxZ: 11.4,
};

export const BACKEND_STATIONS: BackendStationMeta[] = [
  {
    id: 'reactor',
    code: 'SYS-00',
    title: 'Spring Boot Reactor',
    subtitle: 'Central request execution & full-stack lifecycle trace',
    actionLabel: 'Activate Request Simulator',
    position: [0, 0, 0],
    facingYaw: 0,
    interactionRadius: 3.9,
    cameraPos: [0, 2.25, 3.45],
    cameraYaw: 0,
    cameraPitch: -0.34,
  },
  {
    id: 'java-core',
    code: 'SYS-01',
    title: 'Java Core',
    subtitle: 'OOP, JVM heap model, collections, generics, streams & concurrency',
    actionLabel: 'Open Java Explorer',
    position: [-7.2, 0, 4.2],
    facingYaw: Math.PI * 0.35,
    interactionRadius: 2.95,
    cameraPos: [-5.1, 1.85, 5.45],
    cameraYaw: Math.atan2(7.2 - 5.1, -(4.2 - 5.45)), // look toward [-7.2, 4.2] -> let's compute exact look yaw cleanly
    cameraPitch: -0.18,
  },
  {
    id: 'spring-container',
    code: 'SYS-02',
    title: 'Spring Container',
    subtitle: 'IoC ApplicationContext, beans & Dependency Injection simulator',
    actionLabel: 'Inspect DI Container',
    position: [-7.6, 0, -1.6],
    facingYaw: Math.PI * 0.52,
    interactionRadius: 2.95,
    cameraPos: [-5.15, 1.85, -1.45],
    cameraYaw: Math.PI / 2,
    cameraPitch: -0.18,
  },
  {
    id: 'rest-gateway',
    code: 'SYS-03',
    title: 'REST Gateway',
    subtitle: 'HTTP methods, DTO validation, controllers & API trace explorer',
    actionLabel: 'Open API Explorer',
    position: [-3.6, 0, -7.4],
    facingYaw: 0.38,
    interactionRadius: 3.05,
    cameraPos: [-2.6, 1.9, -4.85],
    cameraYaw: 0.36,
    cameraPitch: -0.18,
  },
  {
    id: 'security-reactor',
    code: 'SYS-04',
    title: 'Security Reactor',
    subtitle: 'Spring Security filter chain, JWT tokens & RBAC diagnostics',
    actionLabel: 'Inspect Security Reactor',
    position: [3.6, 0, -7.4],
    facingYaw: -0.38,
    interactionRadius: 3.05,
    cameraPos: [2.6, 1.9, -4.85],
    cameraYaw: -0.36,
    cameraPitch: -0.18,
  },
  {
    id: 'persistence-engine',
    code: 'SYS-05',
    title: 'Persistence Engine',
    subtitle: 'JPA / Hibernate, ACID transactions, SQL queries & PostgreSQL',
    actionLabel: 'Inspect Persistence Engine',
    position: [7.6, 0, -1.6],
    facingYaw: -Math.PI * 0.52,
    interactionRadius: 2.95,
    cameraPos: [5.15, 1.85, -1.45],
    cameraYaw: -Math.PI / 2,
    cameraPitch: -0.18,
  },
  {
    id: 'microservice-network',
    code: 'SYS-06',
    title: 'Microservice Network',
    subtitle: 'Sync REST vs. async message broker events & fault resilience',
    actionLabel: 'Explore Service Mesh',
    position: [7.2, 0, 4.2],
    facingYaw: -Math.PI * 0.35,
    interactionRadius: 2.95,
    cameraPos: [5.1, 1.85, 5.45],
    cameraYaw: -1.1,
    cameraPitch: -0.18,
  },
];

// Normalize exact yaw from cameraPos -> station.position in Three.js (-Z forward convention: yaw = atan2(-dx, -dz))
for (const s of BACKEND_STATIONS) {
  const dx = s.position[0] - s.cameraPos[0];
  const dz = s.position[2] - s.cameraPos[2];
  s.cameraYaw = Math.atan2(-dx, -dz);
}

export const BACKEND_STATIONS_BY_ID: Record<BackendStationId, BackendStationMeta> =
  Object.fromEntries(BACKEND_STATIONS.map((s) => [s.id, s])) as Record<
    BackendStationId,
    BackendStationMeta
  >;

export const BACKEND_COLLIDERS: BoxCollider[] = [
  // Central Spring Boot Reactor plinth
  { id: 'be-reactor', minX: -2.05, maxX: 2.05, minZ: -2.05, maxZ: 2.05 },
  // Six surrounding server / subsystem installations
  { id: 'be-java-core', minX: -8.35, maxX: -6.05, minZ: 3.05, maxZ: 5.35 },
  { id: 'be-spring-container', minX: -8.75, maxX: -6.45, minZ: -2.75, maxZ: -0.45 },
  { id: 'be-rest-gateway', minX: -4.85, maxX: -2.35, minZ: -8.55, maxZ: -6.25 },
  { id: 'be-security-reactor', minX: 2.35, maxX: 4.85, minZ: -8.55, maxZ: -6.25 },
  { id: 'be-persistence-engine', minX: 6.45, maxX: 8.75, minZ: -2.75, maxZ: -0.45 },
  { id: 'be-microservice-network', minX: 6.05, maxX: 8.35, minZ: 3.05, maxZ: 5.35 },
];

export function resolveBackendMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < BACKEND_BOUNDS.minX ||
      x + r > BACKEND_BOUNDS.maxX ||
      z - r < BACKEND_BOUNDS.minZ ||
      z + r > BACKEND_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const b of BACKEND_COLLIDERS) {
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
