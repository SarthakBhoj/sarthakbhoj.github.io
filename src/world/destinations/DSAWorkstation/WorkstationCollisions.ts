import type { BoxCollider } from '../../controls/CollisionWorld';

export const WORKSTATION_BOUNDS = {
  minX: -6.1,
  maxX: 6.1,
  minZ: -5.9,
  maxZ: 5.9,
};

export const WORKSTATION_COLLIDERS: BoxCollider[] = [
  { id: 'ws-desk', minX: -2.2, maxX: 2.2, minZ: -5.1, maxZ: -3.25 },
  { id: 'ws-bookshelf', minX: 4.8, maxX: 6.5, minZ: -2.5, maxZ: 2.5 },
];

export function resolveWorkstationMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < WORKSTATION_BOUNDS.minX ||
      x + r > WORKSTATION_BOUNDS.maxX ||
      z - r < WORKSTATION_BOUNDS.minZ ||
      z + r > WORKSTATION_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const b of WORKSTATION_COLLIDERS) {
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
