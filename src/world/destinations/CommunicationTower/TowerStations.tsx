import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';
import {
  TOWER_STATIONS,
  TOWER_STATIONS_BY_ID,
  type TowerStationId,
} from './TowerCollisions';

interface TowerStationsProps {
  nearbyStationId: TowerStationId | null;
  showLabels: boolean;
}

/**
 * Five Distinct Physical Communication Consoles + Upper Observation Deck Terminal.
 * Every console has bespoke voxel architecture matching its purpose.
 */
export function TowerStations({ nearbyStationId, showLabels }: TowerStationsProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);
  const dishRef = useRef<THREE.Mesh>(null);
  const pulseCoreRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (dishRef.current) {
      dishRef.current.rotation.y = Math.sin(t * 0.9) * 0.45 - Math.PI / 2;
    }
    if (pulseCoreRef.current) {
      const s = 1 + Math.sin(t * 3.0) * 0.1;
      pulseCoreRef.current.scale.set(s, s, s);
    }
  });

  const stationBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // 1. RESUME TERMINAL ([-9.2, 0, 4.4], Southwest Archival Kiosk)
    b.push({ x: -9.2, y: 0.55, z: 4.4, sx: 1.8, sy: 1.1, sz: 1.8, mat: 'graphiteBasalt' });
    b.push({ x: -9.2, y: 1.35, z: 4.4, sx: 1.35, sy: 0.5, sz: 1.35, mat: 'sandstone' });
    b.push({ x: -9.55, y: 2.1, z: 4.4, sx: 0.45, sy: 1.15, sz: 1.25, mat: 'slateStone' });
    b.push({ x: -9.25, y: 2.1, z: 4.4, sx: 0.15, sy: 0.8, sz: 0.85, mat: 'windowWarm' });
    b.push({ x: -8.9, y: 1.65, z: 4.4, sx: 0.45, sy: 0.16, sz: 0.9, mat: 'lanternEmissive' });

    // 2. GITHUB UPLINK ([-9.2, 0, -1.2], 6-Blade Repository Rack)
    b.push({ x: -9.2, y: 0.5, z: -1.2, sx: 1.9, sy: 1.0, sz: 1.9, mat: 'graphiteBasalt' });
    for (let i = 0; i < 6; i++) {
      const bz = -1.7 + i * 0.2;
      b.push({
        x: -9.2,
        y: 1.55 + (i % 2) * 0.18,
        z: bz,
        sx: 1.15,
        sy: 0.95,
        sz: 0.12,
        mat: i % 2 === 0 ? 'steelPanel' : 'slateStone',
      });
    }
    b.push({ x: -8.5, y: 1.85, z: -1.2, sx: 0.18, sy: 1.1, sz: 0.25, mat: 'lanternEmissive' });

    // 3. LINKEDIN CONNECTION ([9.2, 0, -1.2], Northeast Broadcast Dish Pylon)
    b.push({ x: 9.2, y: 0.6, z: -1.2, sx: 1.8, sy: 1.2, sz: 1.8, mat: 'slateStone' });
    b.push({ x: 9.2, y: 1.55, z: -1.2, sx: 1.0, sy: 0.7, sz: 1.0, mat: 'graphiteBasalt' });
    b.push({ x: 9.2, y: 2.35, z: -1.2, sx: 0.35, sy: 1.1, sz: 0.35, mat: 'steelPanel' });
    b.push({ x: 8.65, y: 1.55, z: -1.2, sx: 0.2, sy: 0.5, sz: 1.1, mat: 'windowCool' });

    // 4. LEETCODE TERMINAL ([9.2, 0, 4.4], Dual Separate Towers — CompileDaily / bsarthak4u)
    b.push({ x: 9.2, y: 0.45, z: 4.4, sx: 1.9, sy: 0.9, sz: 2.1, mat: 'graphiteBasalt' });
    // Physically separate twin pylons reflecting unmerged profiles
    b.push({ x: 9.2, y: 1.55, z: 3.85, sx: 0.75, sy: 1.4, sz: 0.65, mat: 'slateStone' });
    b.push({ x: 9.2, y: 1.7, z: 4.95, sx: 0.75, sy: 1.7, sz: 0.65, mat: 'steelPanel' });
    b.push({ x: 8.78, y: 1.65, z: 3.85, sx: 0.14, sy: 0.7, sz: 0.45, mat: 'windowWarm' });
    b.push({ x: 8.78, y: 1.8, z: 4.95, sx: 0.14, sy: 0.95, sz: 0.45, mat: 'lanternEmissive' });

    // 5. DIRECT COMMUNICATION CONSOLE ([0, 0, 1.8], Central Transmitter Command Table)
    b.push({ x: 0, y: 0.48, z: 1.8, sx: 2.6, sy: 0.96, sz: 1.6, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 1.06, z: 1.8, sx: 2.4, sy: 0.2, sz: 1.4, mat: 'sandstone' });
    // Dual Antenna Spurs + Keypad Console
    b.push({ x: -0.95, y: 1.65, z: 1.55, sx: 0.22, sy: 1.05, sz: 0.22, mat: 'steelPanel' });
    b.push({ x: 0.95, y: 1.65, z: 1.55, sx: 0.22, sy: 1.05, sz: 0.22, mat: 'steelPanel' });
    b.push({ x: 0, y: 1.24, z: 2.15, sx: 1.35, sy: 0.16, sz: 0.45, mat: 'windowWarm' });

    // 6. OBSERVATION DECK TERMINAL ([0, 1.5, -10.4], Panoramic Upper Overlook Desk)
    b.push({ x: 0, y: 1.98, z: -10.4, sx: 2.8, sy: 0.96, sz: 1.5, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 2.58, z: -10.4, sx: 2.5, sy: 0.24, sz: 1.2, mat: 'steelPanel' });
    b.push({ x: -0.9, y: 2.9, z: -10.65, sx: 0.6, sy: 0.55, sz: 0.2, mat: 'windowCool' });
    b.push({ x: 0.9, y: 2.9, z: -10.65, sx: 0.6, sy: 0.55, sz: 0.2, mat: 'windowWarm' });
    b.push({ x: 0, y: 2.95, z: -10.65, sx: 0.75, sy: 0.65, sz: 0.22, mat: 'lanternEmissive' });

    return b;
  }, []);

  const linkedInMeta = TOWER_STATIONS_BY_ID['linkedin'];
  const contactMeta = TOWER_STATIONS_BY_ID['contact'];

  return (
    <group name="tower-stations">
      <VoxelBatch blocks={stationBlocks} castShadow receiveShadow />

      {/* Rotating Voxel Broadcast Dish above LinkedIn Relay */}
      <mesh
        ref={dishRef}
        position={[linkedInMeta.position[0], 3.05, linkedInMeta.position[2]]}
        material={mats.lanternEmissive}
        castShadow
      >
        <boxGeometry args={[0.95, 0.7, 0.22]} />
      </mesh>

      {/* Pulsing Transmitter Core above Central Direct Communication Console */}
      <mesh
        ref={pulseCoreRef}
        position={[contactMeta.position[0], 1.75, contactMeta.position[2]]}
        material={mats.lanternEmissive}
        castShadow
      >
        <boxGeometry args={[0.52, 0.52, 0.52]} />
      </mesh>

      {/* Individual Station Spotlights */}
      <pointLight position={[-7.6, 3.2, 4.4]} intensity={1.8} distance={8} color="#ffd5a3" />
      <pointLight position={[-7.6, 3.2, -1.2]} intensity={1.8} distance={8} color="#E88745" />
      <pointLight position={[7.6, 3.2, -1.2]} intensity={1.8} distance={8} color="#9bc7e5" />
      <pointLight position={[7.6, 3.2, 4.4]} intensity={1.8} distance={8} color="#ffd5a3" />
      <pointLight position={[0, 3.6, 1.8]} intensity={2.4} distance={10} color="#E88745" />
      <pointLight position={[0, 4.8, -10.2]} intensity={2.0} distance={10} color="#9bc7e5" />

      {/* Proximity Floor Rings & World-Space Diegetic Signs */}
      {TOWER_STATIONS.map((station) => {
        const active = nearbyStationId === station.id;
        const [sx, sy, sz] = station.position;
        return (
          <group key={station.id}>
            <mesh
              position={[sx, sy + 0.04, sz]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={active ? mats.lanternEmissive : mats.roadAccent}
            >
              <ringGeometry args={[1.65, 1.9, 28]} />
            </mesh>
            {showLabels && (
              <Html
                position={[sx, sy + 3.2, sz]}
                center
                distanceFactor={13}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`border px-2.5 py-1 text-center font-mono text-[9px] shadow-md transition-colors ${
                    active
                      ? 'border-[#E88745] bg-[#E88745] text-[#101821]'
                      : 'border-[#E88745]/75 bg-[#101821]/92 text-[#D9C9A9]'
                  }`}
                >
                  <span
                    className={`block text-[8px] font-bold uppercase ${
                      active ? 'text-[#101821]' : 'text-[#E88745]'
                    }`}
                  >
                    {station.code}
                  </span>
                  <span className="font-semibold whitespace-nowrap">{station.title}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
