import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { VoxelBatch, type VoxelBoxSpec } from '../../voxel/VoxelBatch';
import { getVoxelMaterials } from '../../voxel/VoxelTextures';
import { TIMELINE_STAGE_PADS } from './ArchiveCollisions';

interface EngineeringTimelineProps {
  nearbyExhibitId: string | null;
  nearbyStageId: string | null;
  showLabels: boolean;
}

/**
 * EXHIBITION 03 — ENGINEERING TIMELINE (Central Narrative Spine)
 * Illuminated South->North progression runway with 8 stepped voxel markers
 * plus a central Chronology Obelisk at z = -1.6.
 */
export function EngineeringTimeline({
  nearbyExhibitId,
  nearbyStageId,
  showLabels,
}: EngineeringTimelineProps) {
  const mats = useMemo(() => getVoxelMaterials(), []);

  const staticBlocks = useMemo<VoxelBoxSpec[]>(() => {
    const b: VoxelBoxSpec[] = [];

    // Continuous dark sandstone floor axis runner (z = +8.5 down to z = -9.5)
    b.push({ x: 0, y: 0.04, z: -0.5, sx: 1.6, sy: 0.08, sz: 18.6, mat: 'graphiteBasalt' });
    b.push({ x: 0, y: 0.09, z: -0.5, sx: 0.28, sy: 0.04, sz: 17.8, mat: 'roadAccent' });

    // Central Chronology Anchor Obelisk at [0, 0, -1.6]
    b.push({ x: 0, y: 0.55, z: -1.6, sx: 1.65, sy: 1.1, sz: 1.65, mat: 'slateStone' });
    b.push({ x: 0, y: 1.45, z: -1.6, sx: 1.05, sy: 0.7, sz: 1.05, mat: 'sandstone' });
    b.push({ x: 0, y: 2.35, z: -1.6, sx: 0.55, sy: 1.1, sz: 0.55, mat: 'lanternEmissive' });
    b.push({ x: 0, y: 3.1, z: -1.6, sx: 0.85, sy: 0.22, sz: 0.85, mat: 'graphiteBasalt' });

    // Base plinths for each of the 8 stage pylons + lateral connectors back to spine
    TIMELINE_STAGE_PADS.forEach((pad, idx) => {
      const [px, , pz] = pad.position;
      const sideSign = Math.sign(px);
      const pylonH = 0.75 + idx * 0.1;

      // Inlaid floor link from spine x=0 out to x=px
      b.push({ x: sideSign * 1.05, y: 0.06, z: pz, sx: 1.9, sy: 0.06, sz: 0.35, mat: 'roadCobble' });
      // Stepped voxel marker block
      b.push({ x: px, y: pylonH / 2, z: pz, sx: 0.9, sy: pylonH, sz: 0.9, mat: 'slateStone' });
    });

    return b;
  }, []);

  const isTimelineFocused = nearbyExhibitId === 'timeline-walkway';

  return (
    <group name="exhibition-engineering-timeline">
      <VoxelBatch blocks={staticBlocks} castShadow receiveShadow />

      <pointLight position={[0, 4.2, -1.6]} intensity={2.2} distance={14} color="#E88745" />

      {/* Dynamic illuminated stage caps (brighten individually as visitor walks beside a step) */}
      {TIMELINE_STAGE_PADS.map((pad, idx) => {
        const [px, , pz] = pad.position;
        const pylonH = 0.75 + idx * 0.1;
        const active = nearbyStageId === pad.stageId || (isTimelineFocused && !nearbyStageId && idx === 4);

        return (
          <group key={pad.stageId}>
            <mesh
              position={[px, pylonH + 0.18, pz]}
              material={active ? mats.lanternEmissive : mats.windowWarm}
              castShadow
            >
              <boxGeometry args={[0.56, 0.32, 0.56]} />
            </mesh>
            <mesh
              position={[px, 0.03, pz]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={active ? mats.lanternEmissive : mats.roadAccent}
            >
              <ringGeometry args={[0.72, 0.88, 20]} />
            </mesh>
            {showLabels && (
              <Html
                position={[px, pylonH + 0.75, pz]}
                center
                distanceFactor={12}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`border px-1.5 py-0.5 font-mono text-[8px] whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#E88745] bg-[#E88745] font-bold text-[#101821]'
                      : 'border-[#273747] bg-[#101821]/88 text-[#D9C9A9]'
                  }`}
                >
                  {pad.stepNumber} · {pad.title}
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {showLabels && (
        <Html position={[0, 3.85, -1.6]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
          <div className="border border-[#E88745]/80 bg-[#101821]/92 px-3 py-1 text-center font-mono text-[9px] text-[#D9C9A9] shadow-md">
            <span className="block text-[8px] font-bold text-[#E88745] uppercase">
              03 · Chronological Axis
            </span>
            <span className="font-semibold whitespace-nowrap">
              8 Engineering Progression Stages
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
