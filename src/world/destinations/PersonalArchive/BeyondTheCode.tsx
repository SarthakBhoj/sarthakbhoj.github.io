import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';

interface BeyondTheCodeProps {
  nearbyExhibitId: string | null;
  showLabels: boolean;
}

/**
 * EXHIBITION 05 — BEYOND THE CODE (East-South Alcove)
 * Calm timber & warm sandstone hearth space visually distinct from cold steel systems.
 */
export function BeyondTheCode({ nearbyExhibitId, showLabels }: BeyondTheCodeProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Warm Cedar & Sandstone Sanctuary Deck (East-South)
    b.push({ x: 12.2, y: 0.09, z: 5.2, sx: 4.8, sy: 0.18, sz: 7.4, mat: 'woodTimber' });
    b.push({ x: 10.6, y: 0.2, z: 5.2, sx: 0.35, sy: 0.08, sz: 6.2, mat: 'sandstone' });

    // Timber Acoustic Slats framing the Personal Alcove
    for (const sz of [2.1, 3.3, 7.1, 8.3]) {
      b.push({ x: 14.0, y: 2.5, z: sz, sx: 0.45, sy: 4.6, sz: 0.45, mat: 'woodTimber' });
    }
    b.push({ x: 14.0, y: 4.7, z: 5.2, sx: 0.6, sy: 0.45, sz: 6.9, mat: 'sandstone' });

    // Central Reflective Reading Table & Hearth Ember Plinth
    b.push({ x: 12.2, y: 0.65, z: 5.2, sx: 2.2, sy: 0.9, sz: 2.4, mat: 'graphiteBasalt' });
    b.push({ x: 12.2, y: 1.2, z: 5.2, sx: 1.8, sy: 0.2, sz: 2.0, mat: 'woodTimber' });

    // Warm Amber Hearth Core & Companion Note Bookshelf Blocks
    b.push({ x: 12.2, y: 1.65, z: 5.2, sx: 0.75, sy: 0.75, sz: 0.75, mat: 'lanternEmissive' });
    b.push({ x: 12.2, y: 1.48, z: 6.0, sx: 0.5, sy: 0.35, sz: 0.32, mat: 'sandstone' });
    b.push({ x: 12.2, y: 1.52, z: 4.4, sx: 0.45, sy: 0.45, sz: 0.36, mat: 'windowWarm' });

    // Quiet Timber Bench beside Alcove
    b.push({ x: 10.6, y: 0.45, z: 8.1, sx: 1.8, sy: 0.4, sz: 0.7, mat: 'woodTimber' });
    b.push({ x: 10.6, y: 0.45, z: 2.3, sx: 1.8, sy: 0.4, sz: 0.7, mat: 'woodTimber' });

    return b;
  }, []);

  return (
    <group name="exhibition-beyond-the-code">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      {/* Gentle Hearth Wash */}
      <pointLight position={[11.6, 2.9, 5.2]} intensity={2.4} distance={10} color="#ffbe85" />

      <mesh
        position={[12.2, 0.04, 5.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'beyond-hearth' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.9, 2.18, 28]} />
      </mesh>

      {showLabels && (
        <Html position={[12.2, 3.25, 5.2]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#E88745]/75 bg-[#101821]/92 px-3 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
            <span className="block text-[8px] font-bold text-[#E88745] uppercase">
              05 · Beyond the Code
            </span>
            <span className="font-semibold whitespace-nowrap">
              Philosophy, Community & Notes
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
