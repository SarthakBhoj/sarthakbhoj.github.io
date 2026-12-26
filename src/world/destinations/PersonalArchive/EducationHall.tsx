import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';

interface EducationHallProps {
  nearbyExhibitId: string | null;
  showLabels: boolean;
}

/**
 * EXHIBITION 01 — EDUCATION HALL (West-South Wing)
 * Houses Government Polytechnic Karad (Diploma) & JSPM RSCOE (B.Tech)
 * connected visually by an illuminated sandstone & burnt-orange ceiling truss.
 */
export function EducationHall({ nearbyExhibitId, showLabels }: EducationHallProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);

  const structureBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Continuous Sandstone Wing Runner connecting both academic stations (z = 2.2 -> 7.6)
    b.push({ x: -12.2, y: 0.08, z: 4.9, sx: 4.2, sy: 0.16, sz: 8.6, mat: 'slateStone' });
    b.push({ x: -11.2, y: 0.17, z: 4.9, sx: 0.35, sy: 0.06, sz: 5.4, mat: 'lanternEmissive' });

    // Overhead Educational Progression Bridge Beam linking Karad Diploma -> RSCOE B.Tech
    b.push({ x: -12.2, y: 4.6, z: 4.9, sx: 0.7, sy: 0.45, sz: 6.2, mat: 'sandstone' });
    for (const bz of [3.5, 4.9, 6.3]) {
      b.push({ x: -12.2, y: 4.3, z: bz, sx: 0.35, sy: 0.2, sz: 0.35, mat: 'lanternEmissive' });
    }

    // Station 01A: Government Polytechnic Karad (z = 7.6)
    b.push({ x: -12.2, y: 0.65, z: 7.6, sx: 2.0, sy: 1.0, sz: 2.0, mat: 'graphiteBasalt' });
    b.push({ x: -12.2, y: 1.3, z: 7.6, sx: 1.4, sy: 0.3, sz: 1.4, mat: 'sandstone' });
    // Stepped Diploma Scroll Voxel Crest
    b.push({ x: -12.55, y: 1.85, z: 7.6, sx: 0.25, sy: 0.75, sz: 0.9, mat: 'sandstone' });
    b.push({ x: -11.85, y: 1.75, z: 7.6, sx: 0.25, sy: 0.55, sz: 0.9, mat: 'windowWarm' });
    b.push({ x: -12.2, y: 2.35, z: 7.6, sx: 1.25, sy: 0.2, sz: 0.95, mat: 'woodTimber' });
    // Rear Alcove Pilasters
    b.push({ x: -13.9, y: 2.6, z: 8.6, sx: 0.7, sy: 5.0, sz: 0.7, mat: 'slateStone' });
    b.push({ x: -13.9, y: 2.6, z: 6.6, sx: 0.7, sy: 5.0, sz: 0.7, mat: 'slateStone' });
    b.push({ x: -13.9, y: 3.1, z: 7.6, sx: 0.4, sy: 2.4, sz: 1.3, mat: 'windowWarm' });

    // Station 01B: JSPM RSCOE Pune (z = 2.2)
    b.push({ x: -12.2, y: 0.75, z: 2.2, sx: 2.1, sy: 1.2, sz: 2.1, mat: 'graphiteBasalt' });
    b.push({ x: -12.2, y: 1.5, z: 2.2, sx: 1.5, sy: 0.35, sz: 1.5, mat: 'steelPanel' });
    // Engineering Layered Column Motif on Pedestal
    b.push({ x: -12.2, y: 2.15, z: 2.2, sx: 0.75, sy: 0.95, sz: 0.75, mat: 'lanternEmissive' });
    b.push({ x: -12.2, y: 2.75, z: 2.2, sx: 1.05, sy: 0.22, sz: 1.05, mat: 'sandstone' });
    b.push({ x: -13.9, y: 2.6, z: 3.2, sx: 0.7, sy: 5.0, sz: 0.7, mat: 'slateStone' });
    b.push({ x: -13.9, y: 2.6, z: 1.2, sx: 0.7, sy: 5.0, sz: 0.7, mat: 'slateStone' });
    b.push({ x: -13.9, y: 3.1, z: 2.2, sx: 0.4, sy: 2.6, sz: 1.3, mat: 'windowCool' });

    return b;
  }, []);

  return (
    <group name="exhibition-education-hall">
      <VoxelBatch blocks={structureBlocks} castShadow receiveShadow />

      {/* Warm Gallery Sconce Lights */}
      <pointLight position={[-10.4, 3.6, 7.6]} intensity={2.0} distance={9} color="#E88745" />
      <pointLight position={[-10.4, 3.6, 2.2]} intensity={2.0} distance={9} color="#ffd5a3" />

      {/* Proximity Floor Rings */}
      <mesh
        position={[-12.2, 0.04, 7.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'edu-karad' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>
      <mesh
        position={[-12.2, 0.04, 2.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'edu-rscoe' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>

      {showLabels && (
        <>
          <Html position={[-12.2, 3.55, 7.6]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">01A · Diploma</span>
              <span className="font-semibold whitespace-nowrap">Govt. Polytechnic Karad</span>
            </div>
          </Html>
          <Html position={[-12.2, 3.55, 2.2]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">01B · B.Tech CS</span>
              <span className="font-semibold whitespace-nowrap">JSPM RSCOE Pune</span>
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
