import { WORLD_RADIUS } from '../data/locations';
import { getGroundHeightAt } from '../voxel/VoxelWorldData';

export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const PLAYER_RADIUS = 0.65;

/**
 * Analytical AABB colliders aligned with the new organic Voxel World
 * central monument and all seven irregular district structures.
 */
export const WORLD_COLLIDERS: BoxCollider[] = [
  // 00 Central Hub Bastion Monument (0, 0)
  { id: 'hub-monument', minX: -2.5, maxX: 2.5, minZ: -2.5, maxZ: 2.5 },

  // 01 Project Hangar (-34, -16)
  { id: 'hangar-body', minX: -41.5, maxX: -28.0, minZ: -22.5, maxZ: -9.5 },

  // 02 Backend Core (30, -24)
  { id: 'backend-body', minX: 24.0, maxX: 37.5, minZ: -30.5, maxZ: -17.5 },

  // 03 DSA Workstation (-28, 14)
  { id: 'dsa-body', minX: -33.5, maxX: -22.5, minZ: 8.8, maxZ: 19.5 },

  // 04 System Design Lab (38, 10)
  { id: 'sysdesign-body', minX: 31.8, maxX: 44.2, minZ: 3.8, maxZ: 16.2 },

  // 05 Arcade Sector (-14, 38)
  { id: 'arcade-body', minX: -20.2, maxX: -7.8, minZ: 33.2, maxZ: 43.8 },

  // 06 Personal Archive (22, 34)
  { id: 'archive-body', minX: 16.0, maxX: 28.2, minZ: 29.0, maxZ: 39.8 },

  // 07 Communication Tower (-4, -48)
  { id: 'tower-base', minX: -9.5, maxX: 1.5, minZ: -53.5, maxZ: -42.5 },
];

function hitsCollider(x: number, z: number): boolean {
  const maxR = WORLD_RADIUS - PLAYER_RADIUS - 1;
  if (x * x + z * z > maxR * maxR) return true;

  // Keep player out of deep submerged river channel when not crossing a voxel bridge
  if (getGroundHeightAt(x, z) <= -1.35) {
    return true;
  }

  for (const box of WORLD_COLLIDERS) {
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      z + PLAYER_RADIUS > box.minZ &&
      z - PLAYER_RADIUS < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Resolves desired movement against world perimeter, river shoreline, and
 * voxel structure AABBs independently per axis for clean wall gliding.
 */
export function resolveWorldMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  let finalX = currentX;
  let finalZ = currentZ;

  if (!hitsCollider(targetX, currentZ)) {
    finalX = targetX;
  }
  if (!hitsCollider(finalX, targetZ)) {
    finalZ = targetZ;
  }
  return [finalX, finalZ];
}
