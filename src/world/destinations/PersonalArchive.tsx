import { useMemo } from 'react';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region G — Archive Sanctuary (06 Personal Archive, elevation y = +0.5m).
 * Warm sandstone & slate gallery colonnade overlooking South Sanctuary Bridge.
 */
export function PersonalArchive() {
  const loc = LOCATIONS_BY_ID['personal-archive'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Sandstone Sanctuary Platform
    b.push({ x: 0, y: 0.25, z: 0, sx: 12.4, sy: 0.5, sz: 10.6, mat: 'sandstone' });

    // Rear Cloister Backdrop Wall + Side Wing Walls
    b.push({ x: 0, y: 3.9, z: -4.4, sx: 11.6, sy: 6.8, sz: 0.9, mat: 'slateStone' });
    b.push({ x: -5.4, y: 3.9, z: 0, sx: 0.9, sy: 6.8, sz: 8.6, mat: 'slateStone' });
    b.push({ x: 5.4, y: 3.9, z: 0, sx: 0.9, sy: 6.8, sz: 8.6, mat: 'slateStone' });

    // Warm Illuminated Library Alcoves on Back Wall
    for (const ax of [-3.2, 0, 3.2]) {
      b.push({ x: ax, y: 3.4, z: -3.85, sx: 1.4, sy: 3.4, sz: 0.2, mat: 'windowWarm' });
    }

    // Rhythmic Front Sandstone Voxel Columns
    for (const px of [-4.6, -2.3, 0, 2.3, 4.6]) {
      b.push({ x: px, y: 3.7, z: 4.1, sx: 0.8, sy: 6.4, sz: 0.8, mat: 'sandstone' });
      b.push({ x: px, y: 0.8, z: 4.1, sx: 1.0, sy: 0.6, sz: 1.0, mat: 'graphiteBasalt' });
    }

    // Stepped Coffered Roof Crown
    b.push({ x: 0, y: 7.35, z: 0, sx: 12.8, sy: 0.75, sz: 11.0, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 7.95, z: 0, sx: 9.6, sy: 0.5, sz: 7.6, mat: 'sandstone' });

    // 3 Sculptural Journey Plinths inside Gallery
    for (const [mx, mh] of [
      [-3.0, 1.3],
      [0, 1.9],
      [3.0, 1.5],
    ]) {
      b.push({ x: mx, y: mh / 2 + 0.5, z: -0.6, sx: 1.35, sy: mh, sz: 1.35, mat: 'graphiteBasalt' });
      b.push({
        x: mx,
        y: mh + 0.95,
        z: -0.6,
        sx: 0.65,
        sy: 0.65,
        sz: 0.65,
        mat: mx === 0 ? 'lanternEmissive' : 'windowWarm',
      });
    }

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="personal-archive">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />
      <mesh
        position={[0, 0.05, 8.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.4, 1.7, 24]} />
      </mesh>
    </group>
  );
}
