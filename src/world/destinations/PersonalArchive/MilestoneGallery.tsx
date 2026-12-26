import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';

interface MilestoneGalleryProps {
  nearbyExhibitId: string | null;
  showLabels: boolean;
}

/**
 * EXHIBITION 04 — MILESTONE GALLERY (East-North Wing)
 * Features abstract voxel sculptures rather than synthetic certificates/plaques.
 */
export function MilestoneGallery({ nearbyExhibitId, showLabels }: MilestoneGalleryProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);
  const crownFoundationsRef = useRef<THREE.Group>(null);
  const crownSystemsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (crownFoundationsRef.current) {
      crownFoundationsRef.current.rotation.y = t * 0.45;
      crownFoundationsRef.current.position.y = 2.35 + Math.sin(t * 1.8) * 0.08;
    }
    if (crownSystemsRef.current) {
      crownSystemsRef.current.rotation.y = -t * 0.55;
      crownSystemsRef.current.position.y = 2.35 + Math.cos(t * 1.8) * 0.08;
    }
  });

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // East-North Gallery Slate Floor Dais
    b.push({ x: 12.2, y: 0.08, z: -6.3, sx: 4.4, sy: 0.16, sz: 9.2, mat: 'graphiteBasalt' });
    b.push({ x: 10.8, y: 0.17, z: -6.3, sx: 0.3, sy: 0.06, sz: 6.4, mat: 'lanternEmissive' });

    // Exhibit 04A — Academic & Leadership Abstract Monolith Pedestal (z = -9.0)
    b.push({ x: 12.2, y: 0.65, z: -9.0, sx: 2.0, sy: 1.0, sz: 2.0, mat: 'graphiteBasalt' });
    b.push({ x: 12.2, y: 1.35, z: -9.0, sx: 1.35, sy: 0.4, sz: 1.35, mat: 'sandstone' });
    // Rear Architectural Gallery Wall
    b.push({ x: 13.9, y: 2.7, z: -9.0, sx: 0.5, sy: 4.8, sz: 2.8, mat: 'slateStone' });
    b.push({ x: 13.6, y: 3.1, z: -9.0, sx: 0.18, sy: 2.2, sz: 1.1, mat: 'windowWarm' });

    // Exhibit 04B — Engineering Repositories & DSA Abstract Catalyst Pedestal (z = -3.6)
    b.push({ x: 12.2, y: 0.65, z: -3.6, sx: 2.0, sy: 1.0, sz: 2.0, mat: 'graphiteBasalt' });
    b.push({ x: 12.2, y: 1.35, z: -3.6, sx: 1.35, sy: 0.4, sz: 1.35, mat: 'steelPanel' });
    b.push({ x: 13.9, y: 2.7, z: -3.6, sx: 0.5, sy: 4.8, sz: 2.8, mat: 'slateStone' });
    b.push({ x: 13.6, y: 3.1, z: -3.6, sx: 0.18, sy: 2.2, sz: 1.1, mat: 'windowCool' });

    return b;
  }, []);

  return (
    <group name="exhibition-milestone-gallery">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      <pointLight position={[10.4, 3.8, -9.0]} intensity={2.0} distance={9} color="#ffd5a3" />
      <pointLight position={[10.4, 3.8, -3.6]} intensity={2.1} distance={9} color="#E88745" />

      {/* Abstract Stepped Sandstone Sculpture (04A) */}
      <group ref={crownFoundationsRef} position={[12.2, 2.35, -9.0]}>
        <mesh material={mats.sandstone} castShadow>
          <boxGeometry args={[0.75, 0.75, 0.75]} />
        </mesh>
        <mesh position={[0, 0.52, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.lanternEmissive}>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
        </mesh>
      </group>

      {/* Abstract Interlocking Catalyst Sculpture (04B) */}
      <group ref={crownSystemsRef} position={[12.2, 2.35, -3.6]}>
        <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]} material={mats.steelPanel} castShadow>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
        </mesh>
        <mesh material={mats.lanternEmissive}>
          <boxGeometry args={[0.98, 0.24, 0.24]} />
        </mesh>
        <mesh material={mats.lanternEmissive}>
          <boxGeometry args={[0.24, 0.98, 0.24]} />
        </mesh>
      </group>

      <mesh
        position={[12.2, 0.04, -9.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'milestone-foundations' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>
      <mesh
        position={[12.2, 0.04, -3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearbyExhibitId === 'milestone-systems' ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.65, 1.9, 28]} />
      </mesh>

      {showLabels && (
        <>
          <Html position={[12.2, 3.65, -9.0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">04A · Monolith</span>
              <span className="font-semibold whitespace-nowrap">Academics & Leadership</span>
            </div>
          </Html>
          <Html position={[12.2, 3.65, -3.6]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
            <div className="border border-[#E88745]/75 bg-[#101821]/92 px-2.5 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
              <span className="block text-[8px] font-bold text-[#E88745] uppercase">04B · Catalyst</span>
              <span className="font-semibold whitespace-nowrap">6 Repos & DSA Tracks</span>
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
