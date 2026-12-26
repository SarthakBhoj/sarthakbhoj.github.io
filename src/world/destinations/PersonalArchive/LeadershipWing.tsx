import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';

interface LeadershipWingProps {
  nearbyExhibitId: string | null;
  showLabels: boolean;
}

/**
 * EXHIBITION 02 — LEADERSHIP WING (West-North Gallery)
 * Dedicated command podiums & relief walls representing COSA Presidency
 * and GDG on Campus RSCOE Android Coordinator.
 */
export function LeadershipWing({ nearbyExhibitId, showLabels }: LeadershipWingProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Wing Floor Dais
    b.push({ x: -12.2, y: 0.08, z: -6.3, sx: 4.4, sy: 0.16, sz: 9.2, mat: 'graphiteBasalt' });
    b.push({ x: -10.8, y: 0.17, z: -6.3, sx: 0.3, sy: 0.06, sz: 6.4, mat: 'steelPanel' });

    // Exhibit 02A — COSA President Podium & Community Network Relief (z = -3.6)
    b.push({ x: -12.2, y: 0.65, z: -3.6, sx: 1.9, sy: 1.0, sz: 1.9, mat: 'slateStone' });
    b.push({ x: -12.2, y: 1.35, z: -3.6, sx: 1.3, sy: 0.4, sz: 1.3, mat: 'graphiteBasalt' });
    // Symmetrical Trio Voxel Crown Emblem representing Collective Leadership
    b.push({ x: -12.2, y: 2.05, z: -3.6, sx: 0.45, sy: 0.95, sz: 0.45, mat: 'lanternEmissive' });
    b.push({ x: -12.2, y: 1.85, z: -4.15, sx: 0.35, sy: 0.55, sz: 0.35, mat: 'sandstone' });
    b.push({ x: -12.2, y: 1.85, z: -3.05, sx: 0.35, sy: 0.55, sz: 0.35, mat: 'sandstone' });
    // Backdrop Control Wall
    b.push({ x: -13.9, y: 2.7, z: -3.6, sx: 0.5, sy: 4.8, sz: 2.8, mat: 'graphiteBasalt' });
    b.push({ x: -13.6, y: 3.0, z: -3.6, sx: 0.18, sy: 1.8, sz: 1.6, mat: 'windowWarm' });

    // Exhibit 02B — GDG on Campus RSCOE Android Coordinator Wall & Signal Beacon (z = -9.0)
    b.push({ x: -12.2, y: 0.65, z: -9.0, sx: 1.9, sy: 1.0, sz: 1.9, mat: 'slateStone' });
    b.push({ x: -12.2, y: 1.35, z: -9.0, sx: 1.3, sy: 0.4, sz: 1.3, mat: 'graphiteBasalt' });
    // Dual Mobile Track Pillars + Top Bridge
    b.push({ x: -12.2, y: 2.0, z: -9.35, sx: 0.36, sy: 0.85, sz: 0.36, mat: 'darkFoliage' });
    b.push({ x: -12.2, y: 2.0, z: -8.65, sx: 0.36, sy: 0.85, sz: 0.36, mat: 'darkFoliage' });
    b.push({ x: -12.2, y: 2.55, z: -9.0, sx: 0.5, sy: 0.35, sz: 1.25, mat: 'lanternEmissive' });
    // Community Exhibition Backplane
    b.push({ x: -13.9, y: 2.7, z: -9.0, sx: 0.5, sy: 4.8, sz: 2.8, mat: 'graphiteBasalt' });
    b.push({ x: -13.6, y: 3.0, z: -9.0, sx: 0.18, sy: 1.8, sz: 1.6, mat: 'windowCool' });

    return b;
  }, []);

  return (
    <group name="exhibition-leadership-wing">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      <pointLight position={[-10.4, 3.6, -3.6]} intensity={2.0} distance={9} color="#E88745" />
      <pointLight position={[-10.4, 3.6, -9.0]} intensity={1.9} distance={9} color="#9bc7e5" />

      <mesh
        position={[-12.2, 0.04, -3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'lead-cosa' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>
      <mesh
        position={[-12.2, 0.04, -9.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'lead-gdg' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>

      {showLabels && (
        <>
          <Html position={[-12.2, 3.55, -3.6]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">02A · President</span>
              <span className="font-semibold whitespace-nowrap">COSA · Student Assoc.</span>
            </div>
          </Html>
          <Html position={[-12.2, 3.55, -9.0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">02B · Android Lead</span>
              <span className="font-semibold whitespace-nowrap">GDG on Campus RSCOE</span>
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
