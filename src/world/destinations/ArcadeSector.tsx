import { useMemo } from 'react';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region F — Sunken Entertainment Pit (05 Arcade Sector, elevation y = -1m).
 * Underground dark basalt vault framed by a stepped burnt-orange marquee portal
 * and glowing voxel arcade cabinet silhouettes inside.
 */
export function ArcadeSector() {
  const loc = LOCATIONS_BY_ID['arcade-sector'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Sunken Floor Slab
    b.push({ x: 0, y: 0.2, z: 0, sx: 12.2, sy: 0.4, sz: 10.6, mat: 'graphiteBasalt' });

    // Vault Side Walls & Back Wall
    b.push({ x: 0, y: 3.6, z: -4.5, sx: 11.4, sy: 6.4, sz: 1.0, mat: 'slateStone' });
    b.push({ x: -5.2, y: 3.6, z: -0.4, sx: 1.0, sy: 6.4, sz: 8.8, mat: 'graphiteBasalt' });
    b.push({ x: 5.2, y: 3.6, z: -0.4, sx: 1.0, sy: 6.4, sz: 8.8, mat: 'graphiteBasalt' });

    // Stepped Retro-Pixel Marquee Entrance Arch
    b.push({ x: -4.0, y: 3.5, z: 3.8, sx: 2.2, sy: 6.2, sz: 1.4, mat: 'roadAccent' });
    b.push({ x: 4.0, y: 3.5, z: 3.8, sx: 2.2, sy: 6.2, sz: 1.4, mat: 'roadAccent' });
    b.push({ x: 0, y: 6.8, z: 3.8, sx: 10.6, sy: 1.5, sz: 1.6, mat: 'roadAccent' });
    b.push({ x: 0, y: 6.0, z: 4.65, sx: 6.6, sy: 0.55, sz: 0.25, mat: 'lanternEmissive' });
    b.push({ x: 0, y: 7.45, z: -0.4, sx: 11.8, sy: 0.75, sz: 9.6, mat: 'graphiteBasalt' });

    // Three Glowing Voxel Arcade Cabinets visible inside
    for (const [cx, screenMat] of [
      [-2.5, 'windowWarm'],
      [0, 'lanternEmissive'],
      [2.5, 'windowCool'],
    ] as const) {
      b.push({ x: cx, y: 1.8, z: -1.6, sx: 1.4, sy: 3.2, sz: 1.4, mat: 'graphiteBasalt' });
      b.push({ x: cx, y: 2.3, z: -0.85, sx: 1.0, sy: 0.9, sz: 0.16, mat: screenMat });
      b.push({ x: cx, y: 3.15, z: -0.85, sx: 1.1, sy: 0.3, sz: 0.18, mat: 'roadAccent' });
    }

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="arcade-sector">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />
      <mesh
        position={[0, 0.05, 8.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.45, 1.75, 24]} />
      </mesh>
    </group>
  );
}
