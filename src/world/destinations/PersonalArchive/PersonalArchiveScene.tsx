import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { useWorldStore } from '../../systems/useWorldStore';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';
import { ArchiveInteraction } from './ArchiveInteraction';
import { BeyondTheCode } from './BeyondTheCode';
import { EducationHall } from './EducationHall';
import { EngineeringTimeline } from './EngineeringTimeline';
import { LeadershipWing } from './LeadershipWing';
import { MilestoneGallery } from './MilestoneGallery';

/**
 * SECTOR 06 INTERIOR — THE PERSONAL ARCHIVE MUSEUM
 * Dark Voxel Architectural Museum organized across 5 exhibitions:
 *   SW: 01 Education Hall      NW: 02 Leadership Wing
 *   Center Spine: 03 Engineering Timeline (8 steps)
 *   NE: 04 Milestone Gallery   SE: 05 Beyond the Code Hearth
 */
export function PersonalArchiveScene() {
  const nearbyExhibitId = useWorldStore((s) => s.nearbyArchiveExhibitId);
  const nearbyTimelineStageId = useWorldStore((s) => s.nearbyTimelineStageId);
  const archiveExhibitState = useWorldStore((s) => s.archiveExhibitState);
  const archiveExitNearby = useWorldStore((s) => s.archiveExitNearby);

  const mats = useMemo(() => getVoxelMaterials(), []);
  const showLabels = archiveExhibitState === 'exploring';

  const architectureBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Reflective Dark Granite Floor Tiles Bordering Central Axis & Wing Approaches
    b.push({ x: 0, y: 0.02, z: -10.8, sx: 14.0, sy: 0.04, sz: 0.6, mat: 'sandstone' });
    b.push({ x: -7.5, y: 0.02, z: 5.0, sx: 5.0, sy: 0.04, sz: 0.45, mat: 'roadCobble' });
    b.push({ x: -7.5, y: 0.02, z: -6.3, sx: 5.0, sy: 0.04, sz: 0.45, mat: 'roadCobble' });
    b.push({ x: 7.5, y: 0.02, z: -6.3, sx: 5.0, sy: 0.04, sz: 0.45, mat: 'roadCobble' });
    b.push({ x: 7.5, y: 0.02, z: 5.2, sx: 5.0, sy: 0.04, sz: 0.45, mat: 'woodTimber' });

    // North Focal Headwall Backdrop (Monumental Museum Masthead Wall)
    b.push({ x: 0, y: 3.5, z: -13.2, sx: 35.0, sy: 7.0, sz: 0.8, mat: 'graphiteBasalt' });
    for (const wx of [-9, -3.5, 3.5, 9]) {
      b.push({ x: wx, y: 3.6, z: -12.7, sx: 1.6, sy: 3.2, sz: 0.2, mat: 'windowWarm' });
    }
    b.push({ x: 0, y: 4.3, z: -12.6, sx: 3.8, sy: 1.2, sz: 0.25, mat: 'sandstone' });

    // West & East Perimeter Cloister Walls
    b.push({ x: -17.3, y: 3.5, z: 0, sx: 0.8, sy: 7.0, sz: 27.2, mat: 'slateStone' });
    b.push({ x: 17.3, y: 3.5, z: 0, sx: 0.8, sy: 7.0, sz: 27.2, mat: 'slateStone' });

    // South Portal Wall with Open Central Archway (z = +13.2)
    b.push({ x: -10.0, y: 3.5, z: 13.2, sx: 15.0, sy: 7.0, sz: 0.8, mat: 'graphiteBasalt' });
    b.push({ x: 10.0, y: 3.5, z: 13.2, sx: 15.0, sy: 7.0, sz: 0.8, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 5.7, z: 13.2, sx: 5.0, sy: 2.6, sz: 0.8, mat: 'sandstone' });

    // 6 Monumental Interior Colonnade Pillars Framing Central Nave Cleanly Between Wings
    for (const [px, pz] of [
      [-5.8, 10.2],
      [5.8, 10.2],
      [-5.8, -0.6],
      [5.8, -0.6],
      [-5.8, -11.2],
      [5.8, -11.2],
    ]) {
      b.push({ x: px, y: 0.45, z: pz, sx: 1.35, sy: 0.9, sz: 1.35, mat: 'graphiteBasalt' });
      b.push({ x: px, y: 3.4, z: pz, sx: 0.95, sy: 5.2, sz: 0.95, mat: 'sandstone' });
      b.push({ x: px, y: 6.25, z: pz, sx: 1.35, sy: 0.5, sz: 1.35, mat: 'graphiteBasalt' });
      b.push({ x: px, y: 4.9, z: pz, sx: 1.05, sy: 0.18, sz: 1.05, mat: 'lanternEmissive' });
    }

    // Coffered Brutalist Ceiling Vault Ribs (Dark Graphite)
    for (const cz of [-9.5, -3.5, 2.5, 8.5]) {
      b.push({ x: 0, y: 6.75, z: cz, sx: 34.4, sy: 0.5, sz: 0.75, mat: 'graphiteBasalt' });
    }
    for (const cx of [-11.5, 0, 11.5]) {
      b.push({ x: cx, y: 6.75, z: 0, sx: 0.75, sy: 0.5, sz: 26.4, mat: 'slateStone' });
    }

    return b;
  }, []);

  return (
    <group name="personal-archive-interior">
      <ArchiveInteraction />

      {/* Midnight Dusk Museum Atmosphere */}
      <color attach="background" args={['#0d141d']} />
      <fog attach="fog" args={['#0d141d', 18, 44]} />

      <ambientLight intensity={0.42} color="#e6dac6" />
      <hemisphereLight args={['#f0e4d0', '#111922', 0.45]} />
      <directionalLight
        position={[7, 13, 8]}
        intensity={1.15}
        color="#ffedd4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Base Floor Plane (Matte Midnight Slate Terrazzo) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial color="#131c26" roughness={0.86} metalness={0.08} />
      </mesh>
      <gridHelper args={[34, 34, '#273747', '#1a2735']} position={[0, 0.005, 0]} />

      {/* Museum Roof Slab (Encloses Sky for Focused Gallery Mood) */}
      <mesh position={[0, 7.1, 0]}>
        <boxGeometry args={[35.5, 0.4, 27.5]} />
        <meshStandardMaterial color="#0d141d" roughness={0.95} />
      </mesh>

      <VoxelBatch blocks={architectureBlocks} castShadow receiveShadow />

      {/* South Portal Return Threshold Strip */}
      <mesh position={[0, 0.02, 11.7]}>
        <boxGeometry args={[4.4, 0.03, 1.5]} />
        <meshStandardMaterial
          color="#16212e"
          emissive="#E88745"
          emissiveIntensity={archiveExitNearby ? 1.1 : 0.28}
        />
      </mesh>
      <mesh
        position={[0, 4.3, 12.7]}
        material={archiveExitNearby ? mats.lanternEmissive : mats.roadAccent}
      >
        <boxGeometry args={[4.4, 0.22, 0.16]} />
      </mesh>

      {/* Narrative Entrance Crest Plaque */}
      {showLabels && (
        <Html position={[0, 4.35, -12.35]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#E88745]/80 bg-[#101821]/94 px-4 py-2 text-center font-mono text-[#D9C9A9] shadow-lg">
            <p className="text-[9px] tracking-[0.24em] text-[#E88745] uppercase">
              Personal Archive // The Person Behind the Systems
            </p>
            <p className="mt-0.5 text-[8px] tracking-widest text-[#9bb0c7] uppercase whitespace-nowrap">
              Where I Started · What I Explored · What I Built · How I Grew · Who I Am
            </p>
          </div>
        </Html>
      )}

      {/* Five Cohesive Exhibition Zones */}
      <EducationHall nearbyExhibitId={nearbyExhibitId} showLabels={showLabels} />
      <LeadershipWing nearbyExhibitId={nearbyExhibitId} showLabels={showLabels} />
      <EngineeringTimeline
        nearbyExhibitId={nearbyExhibitId}
        nearbyStageId={nearbyTimelineStageId}
        showLabels={showLabels}
      />
      <MilestoneGallery nearbyExhibitId={nearbyExhibitId} showLabels={showLabels} />
      <BeyondTheCode nearbyExhibitId={nearbyExhibitId} showLabels={showLabels} />
    </group>
  );
}
