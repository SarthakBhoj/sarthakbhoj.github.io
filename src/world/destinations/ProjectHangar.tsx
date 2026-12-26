import { useMemo } from 'react';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region B — Industrial District (01 Project Hangar).
 * Multi-bay voxel steel gantry hangar with external cargo stacks,
 * illuminated exhibition bay clerestories, and smokestack exhausts.
 */
export function ProjectHangar() {
  const loc = LOCATIONS_BY_ID['project-hangar'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Stepped heavy basalt foundation (13 x 11)
    b.push({ x: 0, y: 0.25, z: 0, sx: 13.4, sy: 0.5, sz: 11.4, mat: 'graphiteBasalt' });

    // Industrial Side Walls with recessed warm clerestory windows
    for (const side of [-6.0, 6.0]) {
      b.push({ x: side, y: 2.2, z: -0.5, sx: 1.0, sy: 3.4, sz: 9.8, mat: 'slateStone' });
      b.push({ x: side, y: 4.5, z: -0.5, sx: 0.6, sy: 1.2, sz: 8.2, mat: 'windowWarm' });
      b.push({ x: side, y: 6.1, z: -0.5, sx: 1.0, sy: 2.0, sz: 9.8, mat: 'graphiteBasalt' });
    }

    // 4 External Steel Portal Ribs + Gantry Crown
    for (const rz of [-4.6, -1.5, 1.5, 4.6]) {
      b.push({ x: -6.2, y: 4.4, z: rz, sx: 1.2, sy: 7.8, sz: 1.1, mat: 'steelPanel' });
      b.push({ x: 6.2, y: 4.4, z: rz, sx: 1.2, sy: 7.8, sz: 1.1, mat: 'steelPanel' });
      b.push({ x: 0, y: 8.4, z: rz, sx: 13.6, sy: 1.1, sz: 1.1, mat: 'steelPanel' });
    }

    // Back Shear Wall + Twin Industrial Chimneys
    b.push({ x: 0, y: 4.2, z: -5.2, sx: 11.8, sy: 7.8, sz: 1.1, mat: 'graphiteBasalt' });
    for (const cx of [-4.0, 4.0]) {
      b.push({ x: cx, y: 9.8, z: -4.6, sx: 1.2, sy: 2.8, sz: 1.2, mat: 'steelPanel' });
      b.push({ x: cx, y: 11.4, z: -4.6, sx: 1.4, sy: 0.4, sz: 1.4, mat: 'roadAccent' });
    }

    // Front Crane Overhang & Signage Beam
    b.push({ x: 0, y: 7.2, z: 5.1, sx: 11.4, sy: 0.85, sz: 0.85, mat: 'roadAccent' });
    b.push({ x: 0, y: 9.15, z: 0, sx: 12.6, sy: 0.55, sz: 10.6, mat: 'graphiteBasalt' });

    // 6 Interior Exhibition Pedestal Silhouettes visible through entrance
    for (const hx of [-3.4, 0, 3.4]) {
      for (const hz of [1.6, -1.8]) {
        b.push({ x: hx, y: 1.1, z: hz, sx: 1.2, sy: 1.2, sz: 1.2, mat: 'sandstone' });
        b.push({
          x: hx,
          y: 2.4,
          z: hz,
          sx: 1.6,
          sy: 1.1,
          sz: 0.35,
          mat: hx === 0 ? 'lanternEmissive' : 'windowCool',
        });
      }
    }

    // Exterior Freight Crates beside entrance
    b.push({ x: -7.6, y: 1.0, z: 3.4, sx: 1.5, sy: 1.5, sz: 1.5, mat: 'woodTimber' });
    b.push({ x: 7.6, y: 1.0, z: 3.8, sx: 1.4, sy: 1.4, sz: 1.4, mat: 'woodTimber' });
    b.push({ x: 7.6, y: 2.3, z: 3.8, sx: 1.1, sy: 1.1, sz: 1.1, mat: 'roadAccent' });

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="project-hangar">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      {/* Ground Interaction Ring */}
      <mesh
        position={[0, 0.05, 8.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.45, 1.75, 24]} />
      </mesh>
    </group>
  );
}
