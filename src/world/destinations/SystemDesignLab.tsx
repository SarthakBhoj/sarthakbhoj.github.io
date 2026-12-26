import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region D — Research Plateau (04 System Design Lab, elevation y = +2m).
 * Three stepped slate-and-sandstone voxel research towers linked by
 * elevated network bridges beneath a rotating packet node crown.
 */
export function SystemDesignLab() {
  const loc = LOCATIONS_BY_ID['system-design-lab'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const coreRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = loc.position;
  const facing = Math.atan2(-x, -z);

  useFrame((_, dt) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.42;
      coreRef.current.rotation.x += dt * 0.16;
    }
  });

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Stepped Plateau Terraced Pad
    b.push({ x: 0, y: 0.25, z: 0, sx: 13.0, sy: 0.5, sz: 12.6, mat: 'slateStone' });

    // Three Asymmetric Stepped Voxel Towers
    const towers: Array<[number, number, number]> = [
      [-3.4, -2.0, 6.2],
      [3.4, -2.0, 7.8],
      [0, 2.8, 4.6],
    ];
    for (const [tx, tz, h] of towers) {
      b.push({ x: tx, y: h / 2 + 0.4, z: tz, sx: 3.4, sy: h, sz: 3.4, mat: 'slateStone' });
      b.push({ x: tx, y: h + 0.65, z: tz, sx: 3.8, sy: 0.5, sz: 3.8, mat: 'graphiteBasalt' });
      b.push({
        x: tx,
        y: h - 0.6,
        z: tz,
        sx: 3.55,
        sy: 0.5,
        sz: 3.55,
        mat: h > 7 ? 'lanternEmissive' : 'windowCool',
      });
    }

    // Interconnecting Elevated Network Conduit Bridges
    b.push({ x: 0, y: 4.5, z: -2.0, sx: 5.2, sy: 0.65, sz: 1.2, mat: 'steelPanel' });
    b.push({ x: 0, y: 4.95, z: -2.0, sx: 5.2, sy: 0.22, sz: 0.4, mat: 'roadAccent' });
    b.push({ x: -1.7, y: 3.5, z: 0.4, sx: 1.1, sy: 0.55, sz: 3.8, mat: 'steelPanel' });
    b.push({ x: 1.7, y: 3.5, z: 0.4, sx: 1.1, sy: 0.55, sz: 3.8, mat: 'steelPanel' });

    return b;
  }, []);

  return (
    <group position={[x, y, z]} rotation={[0, facing, 0]} name="system-design-lab">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      {/* Central Suspended Voxel Packet Core */}
      <mesh
        ref={coreRef}
        position={[0, 7.2, 0.2]}
        castShadow
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <boxGeometry args={[1.6, 1.6, 1.6]} />
      </mesh>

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
