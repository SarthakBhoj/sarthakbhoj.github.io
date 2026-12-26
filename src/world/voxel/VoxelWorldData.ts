export interface PolylineRoad {
  id: string;
  label: string;
  width: number;
  points: Array<[number, number]>;
}

export interface BridgeSpec {
  id: string;
  name: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  deckY: number;
}

export interface DistrictZone {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  elevation: number;
}

export const MAP_HALF_EXTENT = 64;

/**
 * Eight organic districts — deliberately irregular terrain, plateaus,
 * waterfront canal basins, and varying distances (no symmetrical star layout).
 */
export const WORLD_DISTRICTS: DistrictZone[] = [
  { id: 'central-hub', name: 'Central District', x: 0, z: 0, radius: 13.5, elevation: 0 },
  { id: 'project-hangar', name: 'Industrial District', x: -34, z: -16, radius: 12.5, elevation: 0 },
  { id: 'backend-core', name: 'Technical Core', x: 30, z: -24, radius: 12.0, elevation: 0 },
  { id: 'dsa-workstation', name: 'Programming Quarter', x: -28, z: 14, radius: 10.5, elevation: 0 },
  { id: 'system-design-lab', name: 'Research Plateau', x: 38, z: 10, radius: 11.5, elevation: 2 },
  { id: 'arcade-sector', name: 'Sunken Arcade', x: -14, z: 38, radius: 10.5, elevation: -1 },
  { id: 'personal-archive', name: 'Archive Sanctuary', x: 22, z: 34, radius: 11.5, elevation: 0.5 },
  { id: 'communication-tower', name: 'Comm Ridge', x: -4, z: -48, radius: 11.5, elevation: 4 },
];

/**
 * Meandering organic river/canal separating Industrial Harbor, Research Plateau,
 * and South Archive Sanctuary — crossed by stone/timber voxel bridges.
 */
export const WATER_CHANNEL_POINTS: Array<[number, number]> = [
  [-48, -30],
  [-22, -24],
  [-15, -6],
  [-8, 12],
  [4, 21],
  [17, 16],
  [25, 22],
  [46, 36],
];

export const WATER_CHANNEL_HALF_WIDTH = 3.2;

export const WORLD_BRIDGES: BridgeSpec[] = [
  {
    id: 'bridge-west-industrial',
    name: 'West Industrial Span',
    x1: -11,
    z1: -8,
    x2: -21,
    z2: -11,
    width: 3.8,
    deckY: 0.75,
  },
  {
    id: 'bridge-studio-lane',
    name: 'Studio Canal Span',
    x1: -7.5,
    z1: 4.2,
    x2: -14.5,
    z2: 6.8,
    width: 3.6,
    deckY: 0.7,
  },
  {
    id: 'bridge-south-archive',
    name: 'South Sanctuary Arch',
    x1: 11,
    z1: 14,
    x2: 18,
    z2: 24,
    width: 3.8,
    deckY: 0.85,
  },
];

/**
 * Winding non-radial avenue network connecting regions naturally
 * (plus a secondary cross-route between Programming Quarter and Arcade).
 */
export const WORLD_ROADS: PolylineRoad[] = [
  {
    id: 'road-central-industrial',
    label: 'Foundry Way',
    width: 3.4,
    points: [
      [-6, -3],
      [-11, -8],
      [-21, -11],
      [-28, -14],
    ],
  },
  {
    id: 'road-central-backend',
    label: 'Core Concourse',
    width: 3.2,
    points: [
      [6, -3],
      [14, -10],
      [21, -18],
      [26, -22],
    ],
  },
  {
    id: 'road-central-dsa',
    label: 'Studio Lane',
    width: 3.0,
    points: [
      [-7, 4],
      [-15, 7],
      [-22, 11],
    ],
  },
  {
    id: 'road-dsa-arcade',
    label: 'Underground Steps',
    width: 3.2,
    points: [
      [-24, 18],
      [-18, 25],
      [-14, 31],
    ],
  },
  {
    id: 'road-central-research',
    label: 'Plateau Ramp',
    width: 3.4,
    points: [
      [7, 2],
      [18, 5],
      [27, 8],
      [33, 9],
    ],
  },
  {
    id: 'road-central-archive',
    label: 'Sanctuary Causeway',
    width: 3.2,
    points: [
      [4, 7],
      [11, 14],
      [18, 24],
      [20, 29],
    ],
  },
  {
    id: 'road-north-ridge',
    label: 'Signal Ascent',
    width: 3.6,
    points: [
      [0, -9],
      [-2, -20],
      [-5, -31],
      [-4, -39],
    ],
  },
  {
    id: 'road-research-backend',
    label: 'East Bypass',
    width: 2.6,
    points: [
      [34, 0],
      [31, -12],
    ],
  },
];

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

export function isOnRoad(x: number, z: number): boolean {
  for (const r of WORLD_ROADS) {
    for (let i = 0; i < r.points.length - 1; i++) {
      const [ax, az] = r.points[i];
      const [bx, bz] = r.points[i + 1];
      if (distToSegment(x, z, ax, az, bx, bz) <= r.width * 0.52) {
        return true;
      }
    }
  }
  return false;
}

export function isOnBridge(x: number, z: number): BridgeSpec | null {
  for (const b of WORLD_BRIDGES) {
    if (distToSegment(x, z, b.x1, b.z1, b.x2, b.z2) <= b.width * 0.55) {
      return b;
    }
  }
  return null;
}

export function distToWaterChannel(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < WATER_CHANNEL_POINTS.length - 1; i++) {
    const [ax, az] = WATER_CHANNEL_POINTS[i];
    const [bx, bz] = WATER_CHANNEL_POINTS[i + 1];
    best = Math.min(best, distToSegment(x, z, ax, az, bx, bz));
  }
  return best;
}

/**
 * Analytical deterministic height function shared cleanly by:
 * 1) Voxel terrain builder,
 * 2) Road / bridge surface builder,
 * 3) First-person ground elevation tracking so player walks smoothly up
 *    ramps, staircases, ridges, and over canal bridges without falling into water.
 */
export function getGroundHeightAt(x: number, z: number): number {
  // Check bridges first so player walks over water deck safely
  const bridge = isOnBridge(x, z);
  if (bridge) {
    const len = Math.hypot(bridge.x2 - bridge.x1, bridge.z2 - bridge.z1);
    const vx = (bridge.x2 - bridge.x1) / len;
    const vz = (bridge.z2 - bridge.z1) / len;
    const proj = Math.max(0, Math.min(1, ((x - bridge.x1) * vx + (z - bridge.z1) * vz) / len));
    return Math.sin(proj * Math.PI) * bridge.deckY;
  }

  // Smooth ascent ramp up Communication Ridge (South -> North along x ~ -4)
  if (z < -16 && x > -16 && x < 10) {
    const t = Math.max(0, Math.min(1, (-16 - z) / 20));
    const ridgeY = Math.round(t * 8) * 0.5;
    if (z <= -36) return 4;
    if (ridgeY > 0) return ridgeY;
  }

  // Elevated East Research Plateau (System Design Lab) + ramp from Central
  if (x > 16 && z > -2 && z < 24) {
    const t = Math.max(0, Math.min(1, (x - 16) / 14));
    const plateauY = Math.round(t * 4) * 0.5;
    if (x >= 30) return 2;
    return plateauY;
  }

  // Sunken Underground Arcade Courtyard (y = -1)
  const distArc = Math.hypot(x - -14, z - 38);
  if (distArc < 13.5) {
    if (distArc < 10) return -1;
    const t = (13.5 - distArc) / 3.5;
    return -Math.round(t * 2) * 0.5;
  }

  // Archive Sanctuary gentle dais (y = +0.5)
  if (Math.hypot(x - 22, z - 34) < 11.5) {
    return 0.5;
  }

  // Canal depression below water level (y = -1.5) outside districts/bridges
  if (distToWaterChannel(x, z) < WATER_CHANNEL_HALF_WIDTH) {
    return -1.5;
  }

  // Gentle rocky outer perimeter knolls outside navigable districts
  const rad = Math.hypot(x, z);
  if (rad > 48 && !isOnRoad(x, z)) {
    const knoll = Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1;
    return Math.round(knoll * 2) * 0.5 + 1.0;
  }

  return 0;
}

export const VOXEL_TREES: Array<[number, number, number]> = [
  [-18, 2, -2],
  [-22, 6, 0],
  [-26, 1, 20],
  [-34, -2, 8],
  [14, -4, -6],
  [21, 18, 12],
  [8, 26, 20],
  [-6, 24, 24],
  [-18, -28, -22],
  [14, -30, -30],
  [24, -10, -4],
  [44, 22, 22],
  [-36, 24, 22],
  [30, 26, 30],
];

export const VOXEL_LANTERNS: Array<[number, number, number]> = [
  [-8, 0, -5],
  [8, 0, -5],
  [-8, 0, 5],
  [8, 0, 5],
  [-16, 0.5, -10],
  [-26, 0, -14],
  [18, 0, -15],
  [-19, 0, 10],
  [24, 1.5, 8],
  [14, 0.5, 19],
  [-16, -0.5, 30],
  [-3, 2, -26],
  [-6, 4, -37],
];
