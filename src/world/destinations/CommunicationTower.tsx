import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from '../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';
import { getVoxelMaterials } from '../voxel/VoxelTextures';

/**
 * Region H — Communication Ridge (07 Communication Tower, elevation y = +4m).
 * Towering voxel beacon spire sitting on the elevated North overlook,
 * acting as a clear nocturnal skyline anchor visible from every district.
 */
export function CommunicationTower() {
  const loc = LOCATIONS_BY_ID['communication-tower'];
  const mats = useMemo(() => getVoxelMaterials(), []);
  const nearby = useWorldStore((s) => s.nearbyLocationId === loc.id);
  const beaconRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = loc.position;

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 2.5) * 0.14;
      beaconRef.current.scale.set(s, s, s);
    }
  });

  const blocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Twin Stepped Fortress Base Plinth + Recessed South Portal Archway
    b.push({ x: -3.2, y: 1.5, z: 4.5, sx: 4.0, sy: 3.0, sz: 1.6, mat: 'graphiteBasalt' });
    b.push({ x: 3.2, y: 1.5, z: 4.5, sx: 4.0, sy: 3.0, sz: 1.6, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 2.75, z: 4.5, sx: 3.2, sy: 0.9, sz: 1.6, mat: 'sandstone' });
    b.push({ x: 0, y: 1.15, z: 4.0, sx: 2.1, sy: 2.3, sz: 0.25, mat: 'windowWarm' });
    b.push({ x: 0, y: 0.45, z: -0.6, sx: 10.6, sy: 0.9, sz: 9.2, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 1.25, z: 0, sx: 7.4, sy: 0.8, sz: 7.4, mat: 'sandstone' });
    // Approach Stone Causeway Steps toward Ridge Spawn
    b.push({ x: 0, y: 0.08, z: 6.4, sx: 3.2, sy: 0.16, sz: 3.8, mat: 'roadCobble' });
    b.push({ x: -1.5, y: 0.4, z: 6.2, sx: 0.35, sy: 0.8, sz: 0.35, mat: 'lanternEmissive' });
    b.push({ x: 1.5, y: 0.4, z: 6.2, sx: 0.35, sy: 0.8, sz: 0.35, mat: 'lanternEmissive' });

    // Multi-tier Voxel Spire Shaft + Elevated Mid-Level Observation Terrace (y = 8)
    for (let sy = 2; sy <= 18; sy += 2) {
      b.push({
        x: 0,
        y: sy,
        z: 0,
        sx: sy >= 6 && sy <= 10 ? 4.2 : 3.4,
        sy: 1.95,
        sz: sy >= 6 && sy <= 10 ? 4.2 : 3.4,
        mat: sy % 4 === 0 ? 'slateStone' : 'graphiteBasalt',
      });
    }
    b.push({ x: 0, y: 8.6, z: 1.8, sx: 6.2, sy: 0.55, sz: 3.8, mat: 'sandstone' });
    b.push({ x: 0, y: 9.2, z: 3.4, sx: 6.2, sy: 0.65, sz: 0.3, mat: 'graphiteBasalt' });

    // Asymmetric Shear Fins
    b.push({ x: -2.2, y: 12.0, z: 0.4, sx: 0.95, sy: 21.0, sz: 4.4, mat: 'slateStone' });
    b.push({ x: 2.2, y: 9.5, z: -0.4, sx: 0.95, sy: 16.0, sz: 4.0, mat: 'steelPanel' });

    // Vertical Ember Signal Trace Strip facing South (toward Central Hub)
    b.push({ x: 0, y: 11.0, z: 1.8, sx: 0.35, sy: 16.5, sz: 0.2, mat: 'lanternEmissive' });

    // Observation Collar Crown
    b.push({ x: 0, y: 19.6, z: 0, sx: 5.8, sy: 1.2, sz: 4.8, mat: 'roadAccent' });
    b.push({ x: 0, y: 20.6, z: 0, sx: 4.2, sy: 0.8, sz: 3.8, mat: 'sandstone' });

    // Pixelated Voxel Antenna Mast & Crossbar Arms
    b.push({ x: 0, y: 24.4, z: 0, sx: 0.55, sy: 7.2, sz: 0.55, mat: 'steelPanel' });
    b.push({ x: 0, y: 24.8, z: 0, sx: 3.8, sy: 0.3, sz: 0.3, mat: 'steelPanel' });
    b.push({ x: 0, y: 26.5, z: 0, sx: 2.4, sy: 0.25, sz: 0.25, mat: 'sandstone' });

    return b;
  }, []);

  return (
    <group position={[x, y, z]} name="communication-tower">
      <VoxelBatch blocks={blocks} castShadow receiveShadow />

      {/* Pulsing Voxel Summit Beacon */}
      <mesh ref={beaconRef} position={[0, 28.4, 0]} material={mats.lanternEmissive}>
        <boxGeometry args={[0.95, 0.95, 0.95]} />
      </mesh>

      <mesh
        position={[0, 0.05, 8.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={nearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <ringGeometry args={[1.5, 1.8, 24]} />
      </mesh>
    </group>
  );
}
