import { create } from 'zustand';
import {
  WORLD_REGIONS,
  WORLD_REGIONS_BY_ID,
  buildChunkAssetSync,
  disposeChunkTerrainResult,
  distToRegionBounds,
  findRegionIdAtPoint,
  type ChunkCacheRecord,
  type RegionLifecycleState,
} from './RegionManager';
import { QUALITY_TIER_PARAMS, useQualityStore } from '../systems/useQualityStore';

interface StreamingStore {
  version: number;
  records: Record<string, ChunkCacheRecord>;
  queue: string[];
  activeIds: string[];
  loadingIds: string[];
  readyIds: string[];
  loadedDistricts: string[];

  updateStreamingAround: (
    px: number,
    pz: number,
    yaw: number,
    nowMs: number,
    maxBuildPerStep?: number
  ) => void;
  prepareRegionForPoint: (x: number, z: number, nowMs: number) => void;
  flushAllChunks: () => void;
}

const UNLOAD_GRACE_MS = 1800;

function initRecords(): Record<string, ChunkCacheRecord> {
  const rec: Record<string, ChunkCacheRecord> = {};
  for (const meta of WORLD_REGIONS) {
    rec[meta.id] = {
      meta,
      state: 'UNLOADED',
      asset: null,
      lastActiveAt: 0,
      lastDistance: Infinity,
      errorCount: 0,
    };
  }
  return rec;
}

function buildOneChunkSafe(rec: ChunkCacheRecord, nowMs: number): boolean {
  try {
    rec.state = 'LOADING';
    if (!rec.asset) {
      rec.asset = buildChunkAssetSync(rec.meta);
    }
    rec.state = rec.lastDistance <= QUALITY_TIER_PARAMS[useQualityStore.getState().effectiveTier].ring0ActiveRadius
      ? 'ACTIVE'
      : 'READY';
    rec.lastActiveAt = nowMs;
    return true;
  } catch {
    rec.errorCount++;
    rec.state = 'UNLOADED';
    return false;
  }
}

export const useStreamingStore = create<StreamingStore>((set, get) => ({
  version: 0,
  records: initRecords(),
  queue: [],
  activeIds: [],
  loadingIds: [],
  readyIds: [],
  loadedDistricts: [],

  updateStreamingAround: (px, pz, yaw, nowMs, maxBuildPerStep = 2) => {
    const { effectiveTier } = useQualityStore.getState();
    const params = QUALITY_TIER_PARAMS[effectiveTier];
    const records = get().records;

    // Forward directional look vector for predictive Ring-1 preloading bias
    const lookX = -Math.sin(yaw);
    const lookZ = -Math.cos(yaw);
    const predictX = px + lookX * 16;
    const predictZ = pz + lookZ * 16;

    const currentRegionId = findRegionIdAtPoint(px, pz);
    const neighborSet = new Set(
      currentRegionId ? WORLD_REGIONS_BY_ID[currentRegionId]?.neighborIds ?? [] : []
    );

    const pendingBuild: Array<{ rec: ChunkCacheRecord; priorityDist: number }> = [];
    let mutated = false;

    for (const meta of WORLD_REGIONS) {
      const rec = records[meta.id];
      const dPlayer = distToRegionBounds(px, pz, meta);
      const dPredict = distToRegionBounds(predictX, predictZ, meta);
      const effectiveDist = Math.min(dPlayer, dPredict + 4);
      rec.lastDistance = dPlayer;

      // Active Ring 0 (+ directional hysteresis: stay ACTIVE until outside ring0 + 6m)
      const activeLimit =
        rec.state === 'ACTIVE'
          ? params.ring0ActiveRadius + 6
          : params.ring0ActiveRadius;
      const preloadLimit =
        params.ring1PreloadRadius + (neighborSet.has(meta.id) ? 10 : 0);

      if (dPlayer <= activeLimit) {
        if (rec.asset) {
          if (rec.state !== 'ACTIVE') {
            rec.state = 'ACTIVE';
            mutated = true;
          }
          rec.lastActiveAt = nowMs;
        } else {
          if (rec.state !== 'QUEUED') {
            rec.state = 'QUEUED';
            mutated = true;
          }
          pendingBuild.push({ rec, priorityDist: dPlayer - 20 });
        }
      } else if (effectiveDist <= preloadLimit) {
        if (rec.asset) {
          const nextState: RegionLifecycleState = rec.state === 'ACTIVE' ? 'READY' : rec.state;
          if (rec.state !== nextState && nextState === 'READY') {
            rec.state = 'READY';
            mutated = true;
          }
          rec.lastActiveAt = Math.max(rec.lastActiveAt, nowMs - UNLOAD_GRACE_MS * 0.5);
        } else {
          if (rec.state !== 'QUEUED') {
            rec.state = 'QUEUED';
            mutated = true;
          }
          pendingBuild.push({ rec, priorityDist: effectiveDist });
        }
      } else if (dPlayer > params.chunkUnloadRadius) {
        // Hysteresis grace window prevents boundary thrashing
        if (rec.asset && nowMs - rec.lastActiveAt > UNLOAD_GRACE_MS) {
          disposeChunkTerrainResult(rec.asset);
          rec.asset = null;
          rec.state = 'UNLOADED';
          mutated = true;
        } else if (rec.state === 'ACTIVE' || rec.state === 'READY') {
          rec.state = 'CACHED';
          mutated = true;
        } else if (rec.state === 'QUEUED') {
          rec.state = 'UNLOADED';
          mutated = true;
        }
      }
    }

    // Build highest-priority queued chunks strictly within per-frame budget
    pendingBuild.sort((a, b) => a.priorityDist - b.priorityDist);
    let builtCount = 0;
    for (const item of pendingBuild) {
      if (builtCount >= maxBuildPerStep) break;
      if (buildOneChunkSafe(item.rec, nowMs)) {
        builtCount++;
        mutated = true;
      }
    }

    if (mutated) {
      const activeIds: string[] = [];
      const loadingIds: string[] = [];
      const readyIds: string[] = [];
      const districtSet = new Set<string>();

      for (const r of Object.values(records)) {
        if (r.state === 'ACTIVE') {
          activeIds.push(r.meta.id);
          for (const lid of r.meta.locationIds) districtSet.add(lid);
        } else if (r.state === 'QUEUED' || r.state === 'LOADING') {
          loadingIds.push(r.meta.id);
        } else if (r.state === 'READY' || r.state === 'CACHED') {
          readyIds.push(r.meta.id);
          if (r.lastDistance <= params.ring1PreloadRadius) {
            for (const lid of r.meta.locationIds) districtSet.add(lid);
          }
        }
      }

      set({
        version: get().version + 1,
        queue: pendingBuild.slice(builtCount).map((p) => p.rec.meta.id),
        activeIds,
        loadingIds,
        readyIds,
        loadedDistricts: Array.from(districtSet),
      });
    }
  },

  prepareRegionForPoint: (x, z, nowMs) => {
    const records = get().records;
    const params = QUALITY_TIER_PARAMS[useQualityStore.getState().effectiveTier];
    let changed = false;

    for (const meta of WORLD_REGIONS) {
      const rec = records[meta.id];
      const d = distToRegionBounds(x, z, meta);
      rec.lastDistance = d;
      if (d <= params.ring0ActiveRadius) {
        if (!rec.asset) {
          buildOneChunkSafe(rec, nowMs);
        }
        rec.state = 'ACTIVE';
        rec.lastActiveAt = nowMs;
        changed = true;
      } else if (d <= params.ring1PreloadRadius) {
        if (!rec.asset) {
          buildOneChunkSafe(rec, nowMs);
        }
        if (rec.state === 'UNLOADED' || rec.state === 'QUEUED') {
          rec.state = 'READY';
        }
        rec.lastActiveAt = nowMs;
        changed = true;
      }
    }

    if (changed) {
      const activeIds = Object.values(records)
        .filter((r) => r.state === 'ACTIVE')
        .map((r) => r.meta.id);
      const readyIds = Object.values(records)
        .filter((r) => r.state === 'READY' || r.state === 'CACHED')
        .map((r) => r.meta.id);
      const districtSet = new Set<string>();
      for (const r of Object.values(records)) {
        if (r.state === 'ACTIVE' || r.state === 'READY') {
          for (const lid of r.meta.locationIds) districtSet.add(lid);
        }
      }
      set({
        version: get().version + 1,
        activeIds,
        readyIds,
        loadingIds: [],
        loadedDistricts: Array.from(districtSet),
      });
    }
  },

  flushAllChunks: () => {
    const records = get().records;
    for (const rec of Object.values(records)) {
      disposeChunkTerrainResult(rec.asset);
      rec.asset = null;
      rec.state = 'UNLOADED';
    }
    set({
      version: get().version + 1,
      queue: [],
      activeIds: [],
      loadingIds: [],
      readyIds: [],
      loadedDistricts: [],
    });
  },
}));
