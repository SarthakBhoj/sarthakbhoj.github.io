import {
  CHUNK_SIZE_METERS,
  buildChunkTerrainMesh,
  type ChunkTerrainResult,
} from '../voxel/VoxelChunkMesher';
import { MAP_HALF_EXTENT } from '../voxel/VoxelWorldData';
import type { LocationId } from '../data/locations';
import { WORLD_LOCATIONS } from '../data/locations';

export type RegionLifecycleState =
  | 'UNLOADED'
  | 'QUEUED'
  | 'LOADING'
  | 'READY'
  | 'ACTIVE'
  | 'CACHED';

export interface WorldRegionMeta {
  id: string;
  gx: number;
  gz: number;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  neighborIds: string[];
  locationIds: LocationId[];
}

export interface ChunkCacheRecord {
  meta: WorldRegionMeta;
  state: RegionLifecycleState;
  asset: ChunkTerrainResult | null;
  lastActiveAt: number;
  lastDistance: number;
  errorCount: number;
}

const GRID_COUNT = (MAP_HALF_EXTENT * 2) / CHUNK_SIZE_METERS; // 4 x 4 = 16 chunks of 32m x 32m

export function createWorldRegions(): WorldRegionMeta[] {
  const list: WorldRegionMeta[] = [];
  for (let gx = 0; gx < GRID_COUNT; gx++) {
    for (let gz = 0; gz < GRID_COUNT; gz++) {
      const minX = -MAP_HALF_EXTENT + gx * CHUNK_SIZE_METERS;
      const minZ = -MAP_HALF_EXTENT + gz * CHUNK_SIZE_METERS;
      const maxX = minX + CHUNK_SIZE_METERS;
      const maxZ = minZ + CHUNK_SIZE_METERS;
      const id = `chunk_${gx}_${gz}`;

      const neighbors: string[] = [];
      for (const [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx >= 0 && nx < GRID_COUNT && nz >= 0 && nz < GRID_COUNT) {
          neighbors.push(`chunk_${nx}_${nz}`);
        }
      }

      const locs = WORLD_LOCATIONS.filter(
        (loc) =>
          loc.position[0] >= minX - 10 &&
          loc.position[0] <= maxX + 10 &&
          loc.position[2] >= minZ - 10 &&
          loc.position[2] <= maxZ + 10
      ).map((l) => l.id);

      list.push({
        id,
        gx,
        gz,
        minX,
        minZ,
        maxX,
        maxZ,
        centerX: (minX + maxX) * 0.5,
        centerZ: (minZ + maxZ) * 0.5,
        neighborIds: neighbors,
        locationIds: locs,
      });
    }
  }
  return list;
}

export const WORLD_REGIONS: WorldRegionMeta[] = createWorldRegions();
export const WORLD_REGIONS_BY_ID: Record<string, WorldRegionMeta> = Object.fromEntries(
  WORLD_REGIONS.map((r) => [r.id, r])
);

export function disposeChunkTerrainResult(asset: ChunkTerrainResult | null): void {
  if (!asset) return;
  for (const item of asset.geometries) {
    item.geometry.dispose();
  }
}

export function distToRegionBounds(px: number, pz: number, meta: WorldRegionMeta): number {
  const dx = Math.max(meta.minX - px, 0, px - meta.maxX);
  const dz = Math.max(meta.minZ - pz, 0, pz - meta.maxZ);
  return Math.hypot(dx, dz);
}

export function findRegionIdAtPoint(x: number, z: number): string | null {
  for (const r of WORLD_REGIONS) {
    if (x >= r.minX && x < r.maxX && z >= r.minZ && z < r.maxZ) {
      return r.id;
    }
  }
  // Fallback nearest
  let bestId: string | null = null;
  let bestDist = Infinity;
  for (const r of WORLD_REGIONS) {
    const d = Math.hypot(x - r.centerX, z - r.centerZ);
    if (d < bestDist) {
      bestDist = d;
      bestId = r.id;
    }
  }
  return bestId;
}

export function buildChunkAssetSync(meta: WorldRegionMeta): ChunkTerrainResult {
  return buildChunkTerrainMesh(meta.minX, meta.minZ, CHUNK_SIZE_METERS);
}
