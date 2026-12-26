import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD_LOCATIONS } from './data/locations';
import { useQualityStore, QUALITY_TIER_PARAMS } from './systems/useQualityStore';
import { useWorldStore } from './systems/useWorldStore';
import { useStreamingStore } from './streaming/useStreamingStore';
import { VoxelBatch, type VoxelBoxSpec } from './voxel/VoxelBatch';
import { getVoxelMaterials } from './voxel/VoxelTextures';
import {
  VOXEL_LANTERNS,
  VOXEL_TREES,
  WORLD_BRIDGES,
  getGroundHeightAt,
} from './voxel/VoxelWorldData';

/**
 * Renders only currently active streamed terrain chunks whose geometry has been
 * built via hidden-face culling & greedy quad merging in VoxelChunkMesher.
 */
function StreamedTerrainChunks({ shadowsEnabled }: { shadowsEnabled: boolean }) {
  const mats = useMemo(() => getVoxelMaterials(), []);
  const activeIds = useStreamingStore((s) => s.activeIds);
  const version = useStreamingStore((s) => s.version);
  const records = useStreamingStore((s) => s.records);

  const activeMeshes = useMemo(() => {
    void version;
    return activeIds
      .map((id) => records[id])
      .filter((r) => r && r.asset);
  }, [activeIds, records, version]);

  return (
    <group name="streamed-terrain-chunks">
      {activeMeshes.map((rec) =>
        rec.asset!.geometries.map((bucket) => (
          <mesh
            key={`${rec.meta.id}-${bucket.material}`}
            geometry={bucket.geometry}
            material={mats[bucket.material]}
            castShadow={shadowsEnabled && bucket.castShadow}
            receiveShadow={bucket.material !== 'waterSurface'}
            frustumCulled={true}
          />
        ))
      )}
    </group>
  );
}

// Shared warm illumination anchor candidates (Central Hub, 7 district entrances, bridges, tunnel)
const LIGHT_POOL_ANCHORS: Array<[number, number, number]> = [
  [0, 6.2, 0],
  [0, 4.2, 7.5],
  [-16, 3.2, -9.5],
  [-11, 3.0, 5.5],
  [14.5, 3.2, 19],
  [15.5, 4.0, -13],
  ...WORLD_LOCATIONS.filter((l) => !l.isSpawnHub).map(
    (l) => [l.interactionPoint[0], l.interactionPoint[1] + 4.8, l.interactionPoint[2]] as [number, number, number]
  ),
];

/**
 * Keeps at most 3 real-time GPU PointLights active simultaneously and places them
 * smoothly at the 3 warm anchors nearest the camera—preserving warm local pools
 * while preventing expensive 9+ PointLight PBR shader loops.
 */
function PooledLocalLights() {
  const { camera } = useThree();
  const l0 = useRef<THREE.PointLight>(null);
  const l1 = useRef<THREE.PointLight>(null);
  const l2 = useRef<THREE.PointLight>(null);
  const accum = useRef(1);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current < 0.22) return;
    accum.current = 0;

    const px = camera.position.x;
    const pz = camera.position.z;

    const sorted = LIGHT_POOL_ANCHORS.map((pos) => ({
      pos,
      d2: (pos[0] - px) * (pos[0] - px) + (pos[2] - pz) * (pos[2] - pz),
    })).sort((a, b) => a.d2 - b.d2);

    const refs = [l0.current, l1.current, l2.current];
    for (let i = 0; i < 3; i++) {
      const light = refs[i];
      const anchor = sorted[i];
      if (!light || !anchor) continue;
      light.position.set(anchor.pos[0], anchor.pos[1], anchor.pos[2]);
    }
  });

  return (
    <>
      <pointLight ref={l0} position={[0, 6.2, 0]} intensity={2.6} distance={28} decay={1.6} color="#E88745" />
      <pointLight ref={l1} position={[0, 4.2, 7.5]} intensity={2.1} distance={22} decay={1.7} color="#f5a569" />
      <pointLight ref={l2} position={[-16, 3.2, -9.5]} intensity={1.9} distance={22} decay={1.7} color="#E88745" />
    </>
  );
}

/**
 * Dark-But-Readable Voxel World:
 * - Greedy-meshed, hidden-face-culled chunk terrain via StreamedTerrainChunks
 * - Instanced bridges, tunnel arches, trees, lanterns & skyline rim with tight bounds
 * - Adaptive Lighting Hierarchy (Ambient/Hemi fill + Directional Key + 3 Pooled Warm PointLights)
 */
export function Environment() {
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const lightingPreset = useQualityStore((s) => s.lightingPreset);
  const quality = QUALITY_TIER_PARAMS[effectiveTier];
  const isClearNight = lightingPreset === 'clear-night';

  // Ensure chunks around current player spawn are ready immediately on mount
  useEffect(() => {
    const [px, , pz] = useWorldStore.getState().playerPosition;
    useStreamingStore.getState().prepareRegionForPoint(px, pz, performance.now());
  }, []);

  const starGeo = useMemo(() => {
    const count = quality.starCount;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = ((i * 73.13) % 360) * (Math.PI / 180);
      const r = 72 + ((i * 19.7) % 45);
      const y = 18 + ((i * 11.3) % 48);
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [quality.starCount]);

  // Prevent GPU BufferGeometry leaks across scene unmounts / tier toggles
  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  // Instanced architectural structures above terrain (bridges, tunnel, pines, lanterns, outer silhouettes)
  const propBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const list: VoxelBoxSpec[] = [];

    // Three Stepped Voxel Arched Bridges crossing the Canal + glowing edge rails
    for (const b of WORLD_BRIDGES) {
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = b.x1 + (b.x2 - b.x1) * t;
        const bz = b.z1 + (b.z2 - b.z1) * t;
        const deck = Math.sin(t * Math.PI) * b.deckY;
        const len = Math.hypot(b.x2 - b.x1, b.z2 - b.z1);
        const nx = -(b.z2 - b.z1) / len;
        const nz = (b.x2 - b.x1) / len;

        list.push({
          x: bx,
          y: deck - 0.35,
          z: bz,
          sx: 1.9,
          sy: 0.7,
          sz: 1.9,
          mat: 'woodTimber',
        });

        // Subtle warm guide rail edge trim on bridge steps
        for (const side of [-1.4, 1.4]) {
          list.push({
            x: bx + nx * side,
            y: deck + 0.04,
            z: bz + nz * side,
            sx: 0.22,
            sy: 0.08,
            sz: 0.22,
            mat: 'roadAccent',
          });
        }

        if (i % 2 === 0) {
          for (const side of [-1.75, 1.75]) {
            list.push({
              x: bx + nx * side,
              y: deck + 0.45,
              z: bz + nz * side,
              sx: 0.45,
              sy: 0.9,
              sz: 0.45,
              mat: 'slateStone',
            });
            if (i === 2 || i === steps - 2) {
              list.push({
                x: bx + nx * side,
                y: deck + 1.05,
                z: bz + nz * side,
                sx: 0.35,
                sy: 0.35,
                sz: 0.35,
                mat: 'lanternEmissive',
              });
            }
          }
        }
      }
    }

    // Covered Stone Overpass Tunnel along Core Concourse
    const tunnelCenter = [15.5, -13.0];
    for (let s = -2; s <= 2; s++) {
      const tx = tunnelCenter[0] + s * 1.1;
      const tz = tunnelCenter[1] - s * 1.1;
      list.push({ x: tx - 2.6, y: 1.5, z: tz - 2.6, sx: 1.2, sy: 3.2, sz: 1.2, mat: 'slateStone' });
      list.push({ x: tx + 2.6, y: 1.5, z: tz + 2.6, sx: 1.2, sy: 3.2, sz: 1.2, mat: 'slateStone' });
      list.push({ x: tx, y: 3.35, z: tz, sx: 6.2, sy: 0.75, sz: 1.5, mat: 'graphiteBasalt' });
      if (s === 0 || Math.abs(s) === 2) {
        list.push({ x: tx, y: 2.85, z: tz, sx: 0.55, sy: 0.3, sz: 0.55, mat: 'lanternEmissive' });
      }
    }

    // Voxel Pine Trees
    for (const [tx, , tz] of VOXEL_TREES) {
      const baseH = getGroundHeightAt(tx, tz);
      list.push({ x: tx, y: baseH + 1.2, z: tz, sx: 0.7, sy: 2.4, sz: 0.7, mat: 'woodTimber' });
      list.push({ x: tx, y: baseH + 2.7, z: tz, sx: 2.6, sy: 1.1, sz: 2.6, mat: 'darkFoliage' });
      list.push({ x: tx, y: baseH + 3.7, z: tz, sx: 1.8, sy: 1.0, sz: 1.8, mat: 'darkFoliage' });
      list.push({ x: tx, y: baseH + 4.5, z: tz, sx: 1.0, sy: 0.9, sz: 1.0, mat: 'darkFoliage' });
    }

    // Warm Street Lantern Posts with subtle glowing curb bases for wayfinding
    for (const [lx, manualY, lz] of VOXEL_LANTERNS) {
      const gh = Math.max(manualY, getGroundHeightAt(lx, lz));
      list.push({ x: lx, y: gh + 0.35, z: lz, sx: 0.65, sy: 0.7, sz: 0.65, mat: 'slateStone' });
      list.push({ x: lx, y: gh + 1.35, z: lz, sx: 0.28, sy: 1.4, sz: 0.28, mat: 'steelPanel' });
      list.push({ x: lx, y: gh + 2.25, z: lz, sx: 0.5, sy: 0.55, sz: 0.5, mat: 'lanternEmissive' });
      list.push({ x: lx, y: gh + 2.6, z: lz, sx: 0.68, sy: 0.2, sz: 0.68, mat: 'graphiteBasalt' });
    }

    // Distant Perimeter Horizon Silhouette Peaks
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 65 + (i % 3) * 3;
      const height = 6 + ((i * 7) % 10);
      list.push({
        x: Math.cos(a) * r,
        y: height / 2 - 1,
        z: Math.sin(a) * r,
        sx: 5.5,
        sy: height,
        sz: 5.5,
        mat: i % 2 === 0 ? 'graphiteBasalt' : 'slateStone',
      });
    }

    return list;
  }, []);

  const moonRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (moonRef.current) {
      moonRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  const skyHex = isClearNight ? '#162231' : '#111a24';

  return (
    <group>
      {/* Calibrated Midnight Sky & Depth Fog (Never obscures nearby walkways) */}
      <color attach="background" args={[skyHex]} />
      <fog
        attach="fog"
        args={[
          skyHex,
          isClearNight ? 64 : 46,
          isClearNight ? 172 : 128,
        ]}
      />

      <points geometry={starGeo}>
        <pointsMaterial
          color="#D9C9A9"
          size={0.35}
          sizeAttenuation
          transparent
          opacity={isClearNight ? 0.55 : 0.78}
        />
      </points>

      <mesh ref={moonRef} position={[-42, 46, -54]}>
        <boxGeometry args={[6.5, 6.5, 6.5]} />
        <meshStandardMaterial color="#D9C9A9" emissive="#D9C9A9" emissiveIntensity={0.88} />
      </mesh>

      {/* Dark-But-Readable 3-Tier Lighting Hierarchy */}
      <ambientLight
        intensity={isClearNight ? 1.02 : 0.74}
        color={isClearNight ? '#b4cce6' : '#8eaacc'}
      />
      <hemisphereLight
        args={[
          isClearNight ? '#96b9de' : '#6c8eb3',
          isClearNight ? '#445466' : '#2f3d4d',
          isClearNight ? 1.32 : 1.02,
        ]}
      />
      <directionalLight
        position={[-36, 48, -32]}
        intensity={isClearNight ? 1.65 : 1.92}
        color={isClearNight ? '#e6f1ff' : '#d6e7ff'}
        castShadow={quality.shadowsEnabled}
        shadow-mapSize={[quality.shadowMapSize, quality.shadowMapSize]}
        shadow-camera-left={-58}
        shadow-camera-right={58}
        shadow-camera-top={58}
        shadow-camera-bottom={-58}
        shadow-camera-near={8}
        shadow-camera-far={165}
        shadow-bias={-0.0005}
      />

      {/* Dynamically Pooled Warm Amber Local Lights (Max 3 active pointLights) */}
      <PooledLocalLights />

      {/* Readable Abyssal Foundation Horizon Skirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 0]}>
        <planeGeometry args={[280, 280]} />
        <meshBasicMaterial color={isClearNight ? '#111b26' : '#0d151e'} />
      </mesh>

      {/* Greedy-Meshed & Culled Active Spatial Terrain Chunks */}
      <StreamedTerrainChunks shadowsEnabled={quality.shadowsEnabled} />

      {/* Instanced Bridges, Tunnel, Trees, Lanterns & Distant Peaks (non-terrain blocks) */}
      <VoxelBatch blocks={propBlocks} castShadow={quality.shadowsEnabled} receiveShadow />
    </group>
  );
}
