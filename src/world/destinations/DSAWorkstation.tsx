import { useMemo } from 'react';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region E — Programming Quarter (03 DSA Workstation).
 * Warm sand-and-timber voxel coder studio with expansive picture windows
 * revealing glowing dual coding monitors, voxel desk, and lantern chimney.
 */
export function DSAWorkstation() {
  const loc = LOCATIONS_BY_ID['dsa-workstation'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Grounded sandstone & basalt base terrace
    b.push({ x: 0, y: 0.25, z: 0, sx: 11.2, sy: 0.5, sz: 9.8, mat: 'slateStone' });

    // Timber & Sand Study Shell (open front wall for glowing window visibility)
    b.push({ x: 0, y: 3.4, z: -4.2, sx: 10.6, sy: 5.8, sz: 1.0, mat: 'sandstone' });
    b.push({ x: -4.9, y: 3.4, z: 0, sx: 1.0, sy: 5.8, sz: 9.0, mat: 'woodTimber' });
    b.push({ x: 4.9, y: 3.4, z: 0, sx: 1.0, sy: 5.8, sz: 9.0, mat: 'woodTimber' });

    // Recessed glowing picture window mullions
    b.push({ x: 0, y: 3.3, z: 4.15, sx: 8.8, sy: 5.2, sz: 0.22, mat: 'windowWarm' });
    b.push({ x: 0, y: 3.3, z: 4.25, sx: 0.35, sy: 5.2, sz: 0.35, mat: 'graphiteBasalt' });

    // Cantilevered stepped gable voxel roof + rooftop chimney lantern
    b.push({ x: 0.4, y: 6.7, z: 0.3, sx: 12.6, sy: 0.8, sz: 11.0, mat: 'graphiteBasalt' });
    b.push({ x: 0.4, y: 7.45, z: 0.3, sx: 9.2, sy: 0.7, sz: 8.0, mat: 'slateStone' });
    b.push({ x: 6.65, y: 6.7, z: 0.3, sx: 0.28, sy: 0.84, sz: 11.0, mat: 'roadAccent' });
    b.push({ x: -3.2, y: 8.6, z: -2.2, sx: 1.1, sy: 2.0, sz: 1.1, mat: 'slateStone' });
    b.push({ x: -3.2, y: 9.75, z: -2.2, sx: 0.85, sy: 0.5, sz: 0.85, mat: 'lanternEmissive' });

    // Interior Voxel Desk, Chair & Dual Glowing Monitors
    b.push({ x: 0, y: 1.5, z: -0.5, sx: 4.4, sy: 0.28, sz: 1.6, mat: 'woodTimber' });
    b.push({ x: -1.8, y: 0.9, z: -0.5, sx: 0.4, sy: 1.1, sz: 1.2, mat: 'graphiteBasalt' });
    b.push({ x: 1.8, y: 0.9, z: -0.5, sx: 0.4, sy: 1.1, sz: 1.2, mat: 'graphiteBasalt' });
    b.push({ x: -0.8, y: 2.2, z: -0.9, sx: 1.3, sy: 0.8, sz: 0.18, mat: 'windowCool' });
    b.push({ x: 0.8, y: 2.2, z: -0.9, sx: 1.3, sy: 0.8, sz: 0.18, mat: 'lanternEmissive' });
    b.push({ x: 0, y: 0.9, z: 1.1, sx: 1.0, sy: 0.3, sz: 1.0, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 1.5, z: 1.5, sx: 1.0, sy: 0.95, sz: 0.25, mat: 'roadAccent' });

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="dsa-workstation">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />
      <mesh
        position={[0, 0.05, 7.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.4, 1.7, 24]} />
      </mesh>
    </group>
  );
}
