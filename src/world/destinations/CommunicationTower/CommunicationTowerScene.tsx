import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { useWorldStore } from '../../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';
import { TowerInteraction } from './TowerInteraction';
import { TowerStations } from './TowerStations';

/**
 * SECTOR 07 INTERIOR — COMMUNICATION TOWER & OBSERVATION OVERLOOK
 * Dark voxel transmission facility overlooking a panoramic northern skyline
 * representing Sectors 00-06 + interactive terminals + stair ascent to Observation Deck.
 */
export function CommunicationTowerScene() {
  const nearbyStationId = useWorldStore((s) => s.nearbyTowerStationId);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const towerExitNearby = useWorldStore((s) => s.towerExitNearby);
  const discoveredLocations = useWorldStore((s) => s.discoveredLocations);

  const mats = useMemo(() => getVoxelMaterials(), []);
  const showLabels = towerConsoleState === 'exploring';

  const architectureBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Floor Cable Conduits leading from South Entrance & Flanking Wing Bays to Center Console
    b.push({ x: 0, y: 0.02, z: 6.2, sx: 1.4, sy: 0.04, sz: 8.6, mat: 'roadCobble' });
    b.push({ x: 0, y: 0.04, z: 6.2, sx: 0.28, sy: 0.04, sz: 8.4, mat: 'lanternEmissive' });
    b.push({ x: -5.4, y: 0.02, z: 1.6, sx: 7.4, sy: 0.04, sz: 0.45, mat: 'steelPanel' });
    b.push({ x: 5.4, y: 0.02, z: 1.6, sx: 7.4, sy: 0.04, sz: 0.45, mat: 'steelPanel' });

    // Wing Floor Pads (West SW/NW, East SE/NE)
    b.push({ x: -9.2, y: 0.04, z: 1.6, sx: 4.4, sy: 0.08, sz: 10.2, mat: 'slateStone' });
    b.push({ x: 9.2, y: 0.04, z: 1.6, sx: 4.4, sy: 0.08, sz: 10.2, mat: 'slateStone' });

    // Stepped Ascent Ramp leading North from Control Room (z = -3.2) to Observation Deck (z = -6.8, y = +1.5)
    for (let i = 0; i < 6; i++) {
      const rz = -3.5 - i * 0.6;
      const rh = 0.25 * (i + 1);
      b.push({ x: 0, y: rh / 2, z: rz, sx: 5.2, sy: rh, sz: 0.65, mat: i % 2 === 0 ? 'graphiteBasalt' : 'slateStone' });
    }
    // Ramp Side Guide Strips
    b.push({ x: -2.5, y: 0.85, z: -5.0, sx: 0.2, sy: 0.25, sz: 3.6, mat: 'lanternEmissive' });
    b.push({ x: 2.5, y: 0.85, z: -5.0, sx: 0.2, sy: 0.25, sz: 3.6, mat: 'lanternEmissive' });

    // Retaining Balustrades Flanking Ramp & Upper Mezzanine Elevation Deck (y = +1.5m slab for z < -6.8)
    b.push({ x: -8.8, y: 0.75, z: -4.9, sx: 12.1, sy: 1.5, sz: 3.4, mat: 'graphiteBasalt' });
    b.push({ x: 8.8, y: 0.75, z: -4.9, sx: 12.1, sy: 1.5, sz: 3.4, mat: 'graphiteBasalt' });
    // Mezzanine Safety Parapet Rail Caps
    b.push({ x: -8.8, y: 2.1, z: -3.35, sx: 12.0, sy: 0.3, sz: 0.35, mat: 'sandstone' });
    b.push({ x: 8.8, y: 2.1, z: -3.35, sx: 12.0, sy: 0.3, sz: 0.35, mat: 'sandstone' });
    // Upper Observation Deck Slab (z = -6.8 .. -12.6, top at y = 1.5)
    b.push({ x: 0, y: 0.75, z: -9.7, sx: 30.2, sy: 1.5, sz: 6.2, mat: 'slateStone' });
    b.push({ x: 0, y: 1.53, z: -8.6, sx: 16.0, sy: 0.06, sz: 0.35, mat: 'lanternEmissive' });

    // Panoramic North Observation Window Framing Columns (Looking out at dusk world horizon)
    for (const wx of [-12.5, -7.5, -3.5, 3.5, 7.5, 12.5]) {
      b.push({ x: wx, y: 4.5, z: -12.45, sx: 0.9, sy: 6.0, sz: 0.7, mat: 'graphiteBasalt' });
    }
    b.push({ x: 0, y: 2.05, z: -12.45, sx: 30.2, sy: 1.1, sz: 0.6, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 7.45, z: -12.45, sx: 30.2, sy: 1.0, sz: 0.8, mat: 'slateStone' });

    // West & East Side Walls
    b.push({ x: -15.2, y: 4.0, z: 0, sx: 0.8, sy: 8.0, sz: 26.2, mat: 'slateStone' });
    b.push({ x: 15.2, y: 4.0, z: 0, sx: 0.8, sy: 8.0, sz: 26.2, mat: 'slateStone' });

    // South Portal Entry Wall (z = +12.6)
    b.push({ x: -8.9, y: 4.0, z: 12.6, sx: 13.0, sy: 8.0, sz: 0.8, mat: 'graphiteBasalt' });
    b.push({ x: 8.9, y: 4.0, z: 12.6, sx: 13.0, sy: 8.0, sz: 0.8, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 6.4, z: 12.6, sx: 4.8, sy: 3.2, sz: 0.8, mat: 'sandstone' });

    // Overhead Voxel Signal Core Columns Rising into Spire Ceiling
    for (const [cx, cz] of [
      [-5.2, 6.2],
      [5.2, 6.2],
      [-5.2, -7.8],
      [5.2, -7.8],
    ]) {
      b.push({ x: cx, y: 4.2, z: cz, sx: 0.95, sy: 8.4, sz: 0.95, mat: 'graphiteBasalt' });
      b.push({ x: cx, y: 5.5, z: cz, sx: 1.15, sy: 0.25, sz: 1.15, mat: 'lanternEmissive' });
    }

    // Coffered Ceiling Beams
    for (const bz of [-10, -4, 2, 8]) {
      b.push({ x: 0, y: 7.75, z: bz, sx: 30.0, sy: 0.55, sz: 0.75, mat: 'graphiteBasalt' });
    }

    // Panoramic Distant World Landmark Silhouettes Visible Beyond North Observation Glass (z = -19..-28)
    const distantSectors: Array<{ id: string; x: number; z: number; h: number }> = [
      { id: 'central-hub', x: 0, z: -26, h: 6.5 },
      { id: 'project-hangar', x: -12, z: -24, h: 5.2 },
      { id: 'backend-core', x: 10, z: -25, h: 5.8 },
      { id: 'dsa-workstation', x: -8, z: -20, h: 4.0 },
      { id: 'system-design-lab', x: 14, z: -21, h: 5.4 },
      { id: 'arcade-sector', x: -4, z: -18, h: 3.6 },
      { id: 'personal-archive', x: 5, z: -19, h: 4.6 },
    ];
    for (const s of distantSectors) {
      b.push({ x: s.x, y: s.h / 2 - 2.0, z: s.z, sx: 2.2, sy: s.h, sz: 2.2, mat: 'slateStone' });
      b.push({
        x: s.x,
        y: s.h - 1.6,
        z: s.z,
        sx: 0.65,
        sy: 0.65,
        sz: 0.65,
        mat: discoveredLocations.includes(s.id as never) ? 'lanternEmissive' : 'roadAccent',
      });
    }

    return b;
  }, [discoveredLocations]);

  return (
    <group name="communication-tower-interior">
      <TowerInteraction />

      {/* Midnight Dusk Observatory Atmosphere */}
      <color attach="background" args={['#0b121b']} />
      <fog attach="fog" args={['#0b121b', 16, 48]} />

      <ambientLight intensity={0.45} color="#d9e4f2" />
      <hemisphereLight args={['#a9c2de', '#101821', 0.48]} />
      <directionalLight
        position={[-8, 15, 10]}
        intensity={1.1}
        color="#ffe8cb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Dark Basalt Main Control Room Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 27]} />
        <meshStandardMaterial color="#121b26" roughness={0.85} metalness={0.12} />
      </mesh>
      <gridHelper args={[30, 30, '#273747', '#1a2736']} position={[0, 0.005, 0]} />

      {/* Roof Slab covering Control Room + Overlook */}
      <mesh position={[0, 8.15, 0]}>
        <boxGeometry args={[31, 0.45, 26.5]} />
        <meshStandardMaterial color="#0b121b" roughness={0.95} />
      </mesh>

      <VoxelBatch blocks={architectureBlocks} castShadow receiveShadow />

      {/* South Portal Return Threshold */}
      <mesh position={[0, 0.02, 11.1]}>
        <boxGeometry args={[4.4, 0.03, 1.5]} />
        <meshStandardMaterial
          color="#16212e"
          emissive="#E88745"
          emissiveIntensity={towerExitNearby ? 1.15 : 0.3}
        />
      </mesh>
      <mesh
        position={[0, 4.7, 12.1]}
        material={towerExitNearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <boxGeometry args={[4.4, 0.22, 0.16]} />
      </mesh>

      {showLabels && (
        <Html position={[0, 6.2, -11.9]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#E88745]/80 bg-[#101821]/92 px-4 py-1.5 text-center font-mono text-[#D9C9A9] shadow-lg">
            <p className="text-[9px] tracking-[0.22em] text-[#E88745] uppercase">
              Sector 07 // Observation Overlook
            </p>
            <p className="text-[8px] text-[#9bb0c7] uppercase whitespace-nowrap">
              {discoveredLocations.filter((id) => id !== 'central-hub' && id !== 'communication-tower').length} / 6 Content Destinations Discovered
            </p>
          </div>
        </Html>
      )}

      <TowerStations nearbyStationId={nearbyStationId} showLabels={showLabels} />
    </group>
  );
}
