import type { BoxCollider } from '../../controls/CollisionWorld';

export type TowerStationId =
  | 'resume'
  | 'github'
  | 'linkedin'
  | 'leetcode'
  | 'contact'
  | 'observation';

export interface TowerStationMeta {
  id: TowerStationId;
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

export const TOWER_BOUNDS = {
  minX: -14.8,
  maxX: 14.8,
  minZ: -12.4,
  maxZ: 12.2,
};

/**
 * Interior ground elevation function:
 * - Main Control Deck (z > -3.2): y = 0
 * - Central Ramp (-6.8 <= z <= -3.2, |x| <= 2.6): smooth linear rise 0 -> +1.5m
 * - Upper Panoramic Observation Deck (z < -6.8): y = +1.5m
 */
export function getTowerGroundHeightAt(x: number, z: number): number {
  if (z <= -6.8) return 1.5;
  if (z < -3.2 && Math.abs(x) <= 2.75) {
    const t = Math.max(0, Math.min(1, (-3.2 - z) / 3.6));
    return t * 1.5;
  }
  return 0;
}

export const TOWER_STATIONS: TowerStationMeta[] = [
  {
    id: 'resume',
    code: 'TERM-01',
    title: 'RESUME TERMINAL',
    subtitle: 'Curriculum Vitae & Document Verification',
    actionLabel: 'Access Resume Terminal',
    position: [-9.2, 0, 4.4],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-5.8, 1.85, 4.4],
    cameraYaw: 0,
    cameraPitch: -0.05,
  },
  {
    id: 'github',
    code: 'UPLINK-02',
    title: 'GITHUB UPLINK',
    subtitle: 'github.com/sarthakBhoj · 6 Verified Repositories',
    actionLabel: 'Open GitHub Uplink',
    position: [-9.2, 0, -1.2],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-5.8, 1.85, -1.2],
    cameraYaw: 0,
    cameraPitch: -0.05,
  },
  {
    id: 'contact',
    code: 'COMMS-05',
    title: 'DIRECT COMMUNICATION CONSOLE',
    subtitle: 'Email · Phone · WhatsApp Transmitter Desk',
    actionLabel: 'Open Direct Contact',
    position: [0, 0, 1.8],
    facingYaw: 0,
    interactionRadius: 3.2,
    cameraPos: [0, 1.95, 5.2],
    cameraYaw: 0,
    cameraPitch: -0.1,
  },
  {
    id: 'linkedin',
    code: 'RELAY-03',
    title: 'LINKEDIN CONNECTION',
    subtitle: 'in/sarthakbhoj · Career Overview & External Link',
    actionLabel: 'Inspect LinkedIn Relay',
    position: [9.2, 0, -1.2],
    facingYaw: -Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [5.8, 1.85, -1.2],
    cameraYaw: 0,
    cameraPitch: -0.05,
  },
  {
    id: 'leetcode',
    code: 'ALGO-04',
    title: 'LEETCODE TERMINAL',
    subtitle: 'Separate Profiles: CompileDaily & bsarthak4u',
    actionLabel: 'Open LeetCode Profiles',
    position: [9.2, 0, 4.4],
    facingYaw: -Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [5.8, 1.85, 4.4],
    cameraYaw: 0,
    cameraPitch: -0.05,
  },
  {
    id: 'observation',
    code: 'DECK-06',
    title: 'OBSERVATION DECK TERMINAL',
    subtitle: 'World Discovery State & Return to Hub',
    actionLabel: 'View World Telemetry',
    position: [0, 1.5, -10.4],
    facingYaw: 0,
    interactionRadius: 3.25,
    cameraPos: [0, 3.35, -7.2],
    cameraYaw: 0,
    cameraPitch: -0.08,
  },
];

// Align camera yaw squarely toward each station (-Z forward)
for (const s of TOWER_STATIONS) {
  const dx = s.position[0] - s.cameraPos[0];
  const dz = s.position[2] - s.cameraPos[2];
  s.cameraYaw = Math.atan2(-dx, -dz);
}

export const TOWER_STATIONS_BY_ID: Record<TowerStationId, TowerStationMeta> =
  Object.fromEntries(TOWER_STATIONS.map((s) => [s.id, s])) as Record<
    TowerStationId,
    TowerStationMeta
  >;

export const TOWER_COLLIDERS: BoxCollider[] = [
  // Station plinths
  { id: 'tower-resume', minX: -10.35, maxX: -8.05, minZ: 3.25, maxZ: 5.55 },
  { id: 'tower-github', minX: -10.35, maxX: -8.05, minZ: -2.35, maxZ: -0.05 },
  { id: 'tower-contact', minX: -1.45, maxX: 1.45, minZ: 0.75, maxZ: 2.85 },
  { id: 'tower-linkedin', minX: 8.05, maxX: 10.35, minZ: -2.35, maxZ: -0.05 },
  { id: 'tower-leetcode', minX: 8.05, maxX: 10.35, minZ: 3.25, maxZ: 5.55 },
  { id: 'tower-observation', minX: -1.65, maxX: 1.65, minZ: -11.45, maxZ: -9.35 },
  // Mezzanine retaining balustrade walls flanking central stair ramp (prevent stepping off drop)
  { id: 'mezz-wall-west', minX: -14.8, maxX: -2.75, minZ: -6.6, maxZ: -3.2 },
  { id: 'mezz-wall-east', minX: 2.75, maxX: 14.8, minZ: -6.6, maxZ: -3.2 },
];

export function resolveTowerMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < TOWER_BOUNDS.minX ||
      x + r > TOWER_BOUNDS.maxX ||
      z - r < TOWER_BOUNDS.minZ ||
      z + r > TOWER_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const c of TOWER_COLLIDERS) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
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
