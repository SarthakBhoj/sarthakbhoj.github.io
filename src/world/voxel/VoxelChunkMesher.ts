import * as THREE from 'three';
import {
  MAP_HALF_EXTENT,
  WATER_CHANNEL_HALF_WIDTH,
  distToWaterChannel,
  getGroundHeightAt,
  isOnBridge,
  isOnRoad,
} from './VoxelWorldData';
import type { VoxelMaterialKey } from './VoxelTextures';

export const CHUNK_SIZE_METERS = 32;
export const VOXEL_CELL_SIZE = 2; // 2m world terrain grid step -> 16x16 grid cells per chunk

interface CellSample {
  mat: VoxelMaterialKey | null;
  h: number;
  isWater: boolean;
  hasAccent: boolean;
}

function sampleCell(gx: number, gz: number): CellSample {
  const rad = Math.hypot(gx, gz);
  if (rad > MAP_HALF_EXTENT + 2) {
    return { mat: null, h: -4, isWater: false, hasAccent: false };
  }

  const bridge = isOnBridge(gx, gz);
  const h = bridge ? 0 : getGroundHeightAt(gx, gz);
  const road = isOnRoad(gx, gz);
  const nearCanal = distToWaterChannel(gx, gz) < WATER_CHANNEL_HALF_WIDTH;

  if (nearCanal && !bridge && h <= -1.2) {
    return { mat: 'waterSurface', h: -0.5, isWater: true, hasAccent: false };
  }

  const mat: VoxelMaterialKey = road
    ? 'roadCobble'
    : Math.abs(h) >= 1.5
      ? 'slateStone'
      : Math.abs(gx + gz) % 6 === 0 && rad > 20
        ? 'slateStone'
        : 'graphiteBasalt';

  const hasAccent = road && (Math.abs(gx) + Math.abs(gz)) % 6 === 0 && !bridge;

  return { mat, h, isWater: false, hasAccent };
}

interface MeshAccumulator {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
}

function appendQuad(
  acc: MeshAccumulator,
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  n: [number, number, number],
  uSpan: number,
  vSpan: number
) {
  const base = acc.positions.length / 3;
  acc.positions.push(
    p0[0], p0[1], p0[2],
    p1[0], p1[1], p1[2],
    p2[0], p2[1], p2[2],
    p3[0], p3[1], p3[2]
  );
  acc.normals.push(
    n[0], n[1], n[2],
    n[0], n[1], n[2],
    n[0], n[1], n[2],
    n[0], n[1], n[2]
  );
  acc.uvs.push(0, 0, uSpan, 0, uSpan, vSpan, 0, vSpan);
  acc.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function toBufferGeometry(acc: MeshAccumulator): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uvs, 2));
  geo.setIndex(acc.indices);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export interface ChunkTerrainResult {
  geometries: Array<{
    material: VoxelMaterialKey;
    geometry: THREE.BufferGeometry;
    castShadow: boolean;
  }>;
  stats: {
    cellsChecked: number;
    greedyQuads: number;
    cliffQuads: number;
    totalTriangles: number;
    rawEquivalentTriangles: number;
  };
}

/**
 * Generates hidden-face-culled & greedy-merged BufferGeometries for a single
 * 32m x 32m chunk [minX..maxX) x [minZ..maxZ).
 * - Adjacent coplanar same-height & same-material top quads merge across rows/cols.
 * - Side faces emit ONLY where neighbor surface drops below the current voxel height.
 * - Underground bottom & buried interior faces emit 0 triangles.
 */
export function buildChunkTerrainMesh(
  chunkMinX: number,
  chunkMinZ: number,
  sizeMeters = CHUNK_SIZE_METERS
): ChunkTerrainResult {
  const step = VOXEL_CELL_SIZE;
  const n = Math.round(sizeMeters / step);
  const grid: CellSample[][] = [];

  let rawEquivalentCols = 0;

  for (let ix = 0; ix < n; ix++) {
    grid[ix] = [];
    const gx = chunkMinX + ix * step;
    for (let iz = 0; iz < n; iz++) {
      const gz = chunkMinZ + iz * step;
      const cell = sampleCell(gx, gz);
      grid[ix][iz] = cell;
      if (cell.mat) rawEquivalentCols++;
    }
  }

  const buckets = new Map<VoxelMaterialKey, MeshAccumulator>();
  const getAcc = (mat: VoxelMaterialKey): MeshAccumulator => {
    let a = buckets.get(mat);
    if (!a) {
      a = { positions: [], normals: [], uvs: [], indices: [] };
      buckets.set(mat, a);
    }
    return a;
  };

  let greedyQuads = 0;
  let cliffQuads = 0;

  // 1. Greedy merge horizontal top surfaces (+Y) across coplanar same-material cells
  const visited: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      if (visited[ix][iz]) continue;
      const start = grid[ix][iz];
      if (!start.mat) {
        visited[ix][iz] = true;
        continue;
      }

      // Expand width along +X
      let w = 1;
      while (ix + w < n) {
        if (visited[ix + w][iz]) break;
        const c = grid[ix + w][iz];
        if (c.mat !== start.mat || Math.abs(c.h - start.h) > 1e-4) break;
        w++;
      }

      // Expand depth along +Z while full row span matches
      let d = 1;
      outer: while (iz + d < n) {
        for (let kx = 0; kx < w; kx++) {
          if (visited[ix + kx][iz + d]) break outer;
          const c = grid[ix + kx][iz + d];
          if (c.mat !== start.mat || Math.abs(c.h - start.h) > 1e-4) break outer;
        }
        d++;
      }

      for (let kz = 0; kz < d; kz++) {
        for (let kx = 0; kx < w; kx++) {
          visited[ix + kx][iz + kz] = true;
        }
      }

      const x0 = chunkMinX + ix * step - step * 0.5;
      const x1 = x0 + w * step;
      const z0 = chunkMinZ + iz * step - step * 0.5;
      const z1 = z0 + d * step;
      const y = start.h;

      // Top face CCW looking from +Y
      appendQuad(
        getAcc(start.mat),
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0],
        [0, 1, 0],
        w,
        d
      );
      greedyQuads++;

      // Emit canal seabed directly beneath water plane only once per merged water patch
      if (start.isWater) {
        const bedY = -1.6;
        appendQuad(
          getAcc('graphiteBasalt'),
          [x0, bedY, z1],
          [x1, bedY, z1],
          [x1, bedY, z0],
          [x0, bedY, z0],
          [0, 1, 0],
          w,
          d
        );
        greedyQuads++;
      }
    }
  }

  // 2. Hidden-face-culled vertical cliff/terrace walls ONLY where neighbor drops below cell height
  for (let ix = 0; ix < n; ix++) {
    const gx = chunkMinX + ix * step;
    for (let iz = 0; iz < n; iz++) {
      const gz = chunkMinZ + iz * step;
      const cell = grid[ix][iz];
      if (!cell.mat || cell.isWater) continue;

      const x0 = gx - step * 0.5;
      const x1 = gx + step * 0.5;
      const z0 = gz - step * 0.5;
      const z1 = gz + step * 0.5;
      const yTop = cell.h;

      const dirs: Array<{
        dx: number;
        dz: number;
        makeQuad: (yBot: number) => void;
      }> = [
        {
          dx: step,
          dz: 0,
          makeQuad: (yBot) =>
            appendQuad(
              getAcc(cell.mat!),
              [x1, yBot, z1],
              [x1, yBot, z0],
              [x1, yTop, z0],
              [x1, yTop, z1],
              [1, 0, 0],
              1,
              Math.max(1, (yTop - yBot) / step)
            ),
        },
        {
          dx: -step,
          dz: 0,
          makeQuad: (yBot) =>
            appendQuad(
              getAcc(cell.mat!),
              [x0, yBot, z0],
              [x0, yBot, z1],
              [x0, yTop, z1],
              [x0, yTop, z0],
              [-1, 0, 0],
              1,
              Math.max(1, (yTop - yBot) / step)
            ),
        },
        {
          dx: 0,
          dz: step,
          makeQuad: (yBot) =>
            appendQuad(
              getAcc(cell.mat!),
              [x0, yBot, z1],
              [x1, yBot, z1],
              [x1, yTop, z1],
              [x0, yTop, z1],
              [0, 0, 1],
              1,
              Math.max(1, (yTop - yBot) / step)
            ),
        },
        {
          dx: 0,
          dz: -step,
          makeQuad: (yBot) =>
            appendQuad(
              getAcc(cell.mat!),
              [x1, yBot, z0],
              [x0, yBot, z0],
              [x0, yTop, z0],
              [x1, yTop, z0],
              [0, 0, -1],
              1,
              Math.max(1, (yTop - yBot) / step)
            ),
        },
      ];

      for (const dir of dirs) {
        const neighbor = sampleCell(gx + dir.dx, gz + dir.dz);
        const dropTo = neighbor.mat === null ? yTop - 3.5 : neighbor.isWater ? -1.6 : neighbor.h;
        if (yTop - dropTo > 0.08) {
          dir.makeQuad(dropTo);
          cliffQuads++;
        }
      }

      // Road center subtle warm cobblestone trim inset cleanly flush at +0.015
      if (cell.hasAccent) {
        const ay = yTop + 0.025;
        appendQuad(
          getAcc('roadAccent'),
          [gx - 0.22, ay, gz + 0.22],
          [gx + 0.22, ay, gz + 0.22],
          [gx + 0.22, ay, gz - 0.22],
          [gx - 0.22, ay, gz - 0.22],
          [0, 1, 0],
          1,
          1
        );
        greedyQuads++;
      }
    }
  }

  let totalTriangles = 0;
  const geometries: ChunkTerrainResult['geometries'] = [];

  for (const [mat, acc] of buckets.entries()) {
    if (acc.indices.length === 0) continue;
    const tris = acc.indices.length / 3;
    totalTriangles += tris;
    geometries.push({
      material: mat,
      geometry: toBufferGeometry(acc),
      // Only elevated stone cliffs/walls need shadow casting; avoids shadow-map pass over flat ground quads
      castShadow: mat === 'slateStone',
    });
  }

  return {
    geometries,
    stats: {
      cellsChecked: n * n,
      greedyQuads,
      cliffQuads,
      totalTriangles,
      rawEquivalentTriangles: rawEquivalentCols * 12,
    },
  };
}
