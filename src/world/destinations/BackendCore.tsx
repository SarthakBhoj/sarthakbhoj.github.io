import { useMemo } from 'react';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region C — Technical Core (02 Backend Core).
 * Obsidian reactor bunker with cooling towers, insulated data pipes,
 * glowing ember core vents, and reinforced airlock arch.
 */
export function BackendCore() {
  const loc = LOCATIONS_BY_ID['backend-core'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Obsidian terraced foundation
    b.push({ x: 0, y: 0.25, z: 0, sx: 13.4, sy: 0.5, sz: 11.4, mat: 'graphiteBasalt' });

    // Flanking cooling fins / stepped slate walls
    for (const side of [-5.6, 5.6]) {
      b.push({ x: side, y: 4.5, z: 0, sx: 1.4, sy: 8.6, sz: 9.6, mat: 'slateStone' });
      b.push({ x: side, y: 9.2, z: 0, sx: 1.0, sy: 1.2, sz: 7.4, mat: 'steelPanel' });
    }

    // Back vault shear wall + Twin Tall Geothermal Reactor Towers
    b.push({ x: 0, y: 4.8, z: -4.8, sx: 11.0, sy: 9.2, sz: 1.4, mat: 'graphiteBasalt' });
    for (const rx of [-3.4, 3.4]) {
      for (let py = 1; py <= 11; py += 2) {
        b.push({
          x: rx,
          y: py,
          z: -2.4,
          sx: 2.2,
          sy: 1.8,
          sz: 2.2,
          mat: py === 7 ? 'lanternEmissive' : 'graphiteBasalt',
        });
      }
      b.push({ x: rx, y: 12.2, z: -2.4, sx: 2.6, sy: 0.5, sz: 2.6, mat: 'steelPanel' });
    }

    // 4 Dense Central Server Blade Racks with ember indicator vents
    for (const bx of [-2.4, -0.8, 0.8, 2.4]) {
      b.push({ x: bx, y: 3.4, z: 0.4, sx: 1.1, sy: 6.2, sz: 2.4, mat: 'steelPanel' });
      for (const vy of [1.6, 3.2, 4.8]) {
        b.push({
          x: bx,
          y: vy,
          z: 1.68,
          sx: 0.65,
          sy: 0.25,
          sz: 0.16,
          mat: (bx > 0 && vy === 3.2) || vy === 4.8 ? 'lanternEmissive' : 'windowCool',
        });
      }
    }

    // Overhead Reactor Conduit Bridge
    b.push({ x: 0, y: 9.2, z: 1.4, sx: 12.2, sy: 1.1, sz: 4.4, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 8.9, z: 3.65, sx: 9.0, sy: 0.35, sz: 0.2, mat: 'roadAccent' });

    // Front Intake Terminal Plinth
    b.push({ x: 0, y: 0.9, z: 4.2, sx: 3.8, sy: 0.8, sz: 1.2, mat: 'slateStone' });
    b.push({ x: 0, y: 1.4, z: 4.2, sx: 3.0, sy: 0.2, sz: 0.8, mat: 'windowWarm' });

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="backend-core">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />
      <mesh
        position={[0, 0.05, 8.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.45, 1.75, 24]} />
      </mesh>
    </group>
  );
}
