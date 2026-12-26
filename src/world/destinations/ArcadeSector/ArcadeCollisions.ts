import type { BoxCollider } from '../../controls/CollisionWorld';

export type ArcadeStationId = 'stacktrace' | 'packet-run' | 'scoreboard';

export interface ArcadeStationMeta {
  id: ArcadeStationId;
  code: string;
  title: string;
  tagline: string;
  actionLabel: string;
  position: [number, number, number];
  facingYaw: number;
  interactionRadius: number;
  cameraPos: [number, number, number];
  cameraYaw: number;
  cameraPitch: number;
}

export const ARCADE_BOUNDS = {
  minX: -10.2,
  maxX: 10.2,
  minZ: -8.8,
  maxZ: 8.8,
};

export const ARCADE_STATIONS: ArcadeStationMeta[] = [
  {
    id: 'stacktrace',
    code: 'CAB-01',
    title: 'STACKTRACE',
    tagline: 'Find the bug. Save the service.',
    actionLabel: 'Play Game',
    position: [-4.4, 0, -2.8],
    facingYaw: 0.35,
    interactionRadius: 2.95,
    cameraPos: [-3.35, 1.72, -0.35],
    cameraYaw: 0,
    cameraPitch: -0.06,
  },
  {
    id: 'packet-run',
    code: 'CAB-02',
    title: 'PACKET RUN',
    tagline: 'Route packets. Evade firewalls. Beat the TTL.',
    actionLabel: 'Play Game',
    position: [4.4, 0, -2.8],
    facingYaw: -0.35,
    interactionRadius: 2.95,
    cameraPos: [3.35, 1.72, -0.35],
    cameraYaw: 0,
    cameraPitch: -0.06,
  },
  {
    id: 'scoreboard',
    code: 'BOARD-00',
    title: 'LOCAL RECORDS & ACHIEVEMENTS',
    tagline: 'Inspect saved high scores, achievements & reset browser records.',
    actionLabel: 'Inspect Scoreboard',
    position: [0, 0, -6.6],
    facingYaw: 0,
    interactionRadius: 3.35,
    cameraPos: [0, 1.85, -3.5],
    cameraYaw: 0,
    cameraPitch: 0.04,
  },
];

// Normalize exact yaw looking from cameraPos -> station.position (-Z forward)
for (const s of ARCADE_STATIONS) {
  const dx = s.position[0] - s.cameraPos[0];
  const dz = s.position[2] - s.cameraPos[2];
  s.cameraYaw = Math.atan2(-dx, -dz);
}

export const ARCADE_STATIONS_BY_ID: Record<ArcadeStationId, ArcadeStationMeta> =
  Object.fromEntries(ARCADE_STATIONS.map((s) => [s.id, s])) as Record<
    ArcadeStationId,
    ArcadeStationMeta
  >;

export const ARCADE_COLLIDERS: BoxCollider[] = [
  { id: 'arc-stacktrace', minX: -5.45, maxX: -3.35, minZ: -3.75, maxZ: -1.85 },
  { id: 'arc-packetrun', minX: 3.35, maxX: 5.45, minZ: -3.75, maxZ: -1.85 },
  { id: 'arc-scoreboard', minX: -2.4, maxX: 2.4, minZ: -7.5, maxZ: -5.7 },
];

export function resolveArcadeMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < ARCADE_BOUNDS.minX ||
      x + r > ARCADE_BOUNDS.maxX ||
      z - r < ARCADE_BOUNDS.minZ ||
      z + r > ARCADE_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const b of ARCADE_COLLIDERS) {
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
