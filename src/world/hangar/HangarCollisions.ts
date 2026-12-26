import { HANGAR_PROJECTS } from '../data/hangarProjects';
import type { BoxCollider } from '../controls/CollisionWorld';

export const HANGAR_BOUNDS = {
  minX: -17.6,
  maxX: 17.6,
  minZ: -24.5,
  maxZ: 24.5,
};

export const HANGAR_PLAYER_RADIUS = 0.65;

export const HANGAR_COLLIDERS: BoxCollider[] = HANGAR_PROJECTS.map((proj) => {
  const [px, , pz] = proj.installation.position;
  return {
    id: `exhibit-${proj.id}`,
    minX: px - 3.3,
    maxX: px + 3.3,
    minZ: pz - 3.3,
    maxZ: pz + 3.3,
  };
});

function hitsHangar(x: number, z: number): boolean {
  if (
    x - HANGAR_PLAYER_RADIUS < HANGAR_BOUNDS.minX ||
    x + HANGAR_PLAYER_RADIUS > HANGAR_BOUNDS.maxX ||
    z - HANGAR_PLAYER_RADIUS < HANGAR_BOUNDS.minZ ||
    z + HANGAR_PLAYER_RADIUS > HANGAR_BOUNDS.maxZ
  ) {
    return true;
  }

  for (const box of HANGAR_COLLIDERS) {
    if (
      x + HANGAR_PLAYER_RADIUS > box.minX &&
      x - HANGAR_PLAYER_RADIUS < box.maxX &&
      z + HANGAR_PLAYER_RADIUS > box.minZ &&
      z - HANGAR_PLAYER_RADIUS < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

export function resolveHangarMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  let finalX = currentX;
  let finalZ = currentZ;

  if (!hitsHangar(targetX, currentZ)) {
    finalX = targetX;
  }
  if (!hitsHangar(finalX, targetZ)) {
    finalZ = targetZ;
  }
  return [finalX, finalZ];
}
