import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VoxelBatch, type VoxelBoxSpec } from './voxel/VoxelBatch';
import { getVoxelMaterials } from './voxel/VoxelTextures';

/**
 * Region A — Central District (00 Engineering Hub).
 * Stepped dark basalt bastion plaza with warm sand architectural trim,
 * corner lantern brazier pylons, and a towering voxel compass gateway.
 */
export function CentralHub() {
  const mats = useMemo(() => getVoxelMaterials(), []);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += dt * 0.3;
      outerRingRef.current.rotation.z += dt * 0.16;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= dt * 0.45;
    }
  });

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Central stepped octagon-like voxel plaza trim
    for (let x = -7; x <= 7; x += 1) {
      for (let z = -7; z <= 7; z += 1) {
        const manhattan = Math.abs(x) + Math.abs(z);
        if (manhattan > 11 || (Math.abs(x) < 3 && Math.abs(z) < 3)) continue;
        if (Math.abs(x) === 7 || Math.abs(z) === 7 || manhattan === 11) {
          b.push({ x, y: 0.08, z, sx: 1, sy: 0.16, sz: 1, mat: 'slateStone' });
        } else if (Math.abs(x) === 4 && Math.abs(z) === 4) {
          b.push({ x, y: 0.1, z, sx: 1, sy: 0.2, sz: 1, mat: 'roadAccent' });
        }
      }
    }

    // 4 Corner Lantern Braziers framing Central Plaza
    for (const [cx, cz] of [
      [-6.5, -6.5],
      [6.5, -6.5],
      [-6.5, 6.5],
      [6.5, 6.5],
    ]) {
      b.push({ x: cx, y: 0.5, z: cz, sx: 1.2, sy: 1, sz: 1.2, mat: 'slateStone' });
      b.push({ x: cx, y: 1.5, z: cz, sx: 0.8, sy: 1, sz: 0.8, mat: 'graphiteBasalt' });
      b.push({ x: cx, y: 2.3, z: cz, sx: 0.7, sy: 0.7, sz: 0.7, mat: 'lanternEmissive' });
      b.push({ x: cx, y: 2.8, z: cz, sx: 1.1, sy: 0.25, sz: 1.1, mat: 'sandstone' });
    }

    // Central Monument Base Pedestal (-2..+2)
    b.push({ x: 0, y: 0.5, z: 0, sx: 4.8, sy: 1, sz: 4.8, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 1.12, z: 0, sx: 3.8, sy: 0.25, sz: 3.8, mat: 'sandstone' });

    // Twin Stepped Slate Towers flanking the suspended Compass Core
    for (const side of [-1.5, 1.5]) {
      for (let y = 1.6; y <= 8.6; y += 1) {
        const w = y > 6.6 ? 0.9 : 1.1;
        b.push({ x: side, y, z: 0, sx: w, sy: 1, sz: 1.6, mat: y % 2 === 0 ? 'slateStone' : 'graphiteBasalt' });
      }
      // Glowing slit rune details along inner tower face
      b.push({ x: side * 0.72, y: 4.5, z: 0.85, sx: 0.22, sy: 4.2, sz: 0.16, mat: 'lanternEmissive' });
    }

    // Voxel Cantilever Crown Lintel
    b.push({ x: 0, y: 9.2, z: 0, sx: 5.2, sy: 0.85, sz: 2.2, mat: 'slateStone' });
    b.push({ x: 0, y: 9.85, z: 0, sx: 3.2, sy: 0.45, sz: 1.4, mat: 'sandstone' });
    b.push({ x: 0, y: 10.4, z: 0, sx: 0.8, sy: 0.75, sz: 0.8, mat: 'lanternEmissive' });

    // Forward Interaction Lectern & Pad at [0, 0, 4.6]
    b.push({ x: 0, y: 0.4, z: 3.5, sx: 1.6, sy: 0.8, sz: 1.0, mat: 'slateStone' });
    b.push({ x: 0, y: 0.88, z: 3.5, sx: 1.2, sy: 0.18, sz: 0.6, mat: 'windowWarm' });

    return b;
  }, []);

  return (
    <group name="central-hub">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      {/* Suspended Rotating Voxel Gyroscope Core */}
      <mesh
        ref={outerRingRef}
        position={[0, 5.2, 0]}
        castShadow
        material={mats.roadAccent}
      >
        <boxGeometry args={[2.1, 0.25, 2.1]} />
      </mesh>
      <mesh
        ref={innerCoreRef}
        position={[0, 5.2, 0]}
        castShadow
        material={mats.lanternEmissive}
      >
        <octahedronGeometry args={[0.78, 0]} />
      </mesh>

      {/* Plaza Ground Marker */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 4.6]}>
        <ringGeometry args={[1.45, 1.72, 24]} />
        <meshBasicMaterial color="#E88745" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}
