import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { QUALITY_TIER_PARAMS, useQualityStore } from '../systems/useQualityStore';
import { VoxelBatch, type VoxelBoxSpec } from '../voxel/VoxelBatch';

export type LodLevel = 'near' | 'medium' | 'far';

interface LandmarkLODProps {
  position: [number, number, number];
  rotationY?: number;
  silhouetteWidth: number;
  silhouetteHeight: number;
  silhouetteDepth: number;
  accentColor?: string;
  children: ReactNode;
}

const LOD_HYSTERESIS = 4.0;

/**
 * 3-Tier Hysteresis-Stabilized Landmark Level of Detail:
 * - Near (< nearDist): Renders full detailed landmark (children + nearby animations/lights)
 * - Medium (nearDist..medDist): Crisp mid-detail simplified voxel block silhouette, zero point lights/shadows
 * - Far (> medDist): Minimal horizon beacon monument keeping distant skyline clearly recognizable at ~24 tris
 */
export function LandmarkLOD({
  position,
  rotationY = 0,
  silhouetteWidth,
  silhouetteHeight,
  silhouetteDepth,
  children,
}: LandmarkLODProps) {
  const { camera } = useThree();
  const [tier, setTier] = useState<LodLevel>('near');
  const tierRef = useRef<LodLevel>('near');
  const accum = useRef(0);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current < 0.14) return;
    accum.current = 0;

    const quality = QUALITY_TIER_PARAMS[useQualityStore.getState().effectiveTier];
    const dist = Math.hypot(
      camera.position.x - position[0],
      camera.position.z - position[2]
    );

    const cur = tierRef.current;
    let next: LodLevel = cur;

    if (cur === 'near') {
      if (dist > quality.lodNearDist + LOD_HYSTERESIS) next = 'medium';
    } else if (cur === 'medium') {
      if (dist < quality.lodNearDist - LOD_HYSTERESIS) next = 'near';
      else if (dist > quality.lodMediumDist + LOD_HYSTERESIS) next = 'far';
    } else {
      if (dist < quality.lodMediumDist - LOD_HYSTERESIS) next = 'medium';
    }

    if (next !== cur) {
      tierRef.current = next;
      setTier(next);
    }
  });

  const mediumBlocks = useMemo<VoxelBoxSpec[]>(
    () => [
      {
        x: 0,
        y: silhouetteHeight * 0.45,
        z: 0,
        sx: silhouetteWidth * 0.9,
        sy: silhouetteHeight * 0.9,
        sz: silhouetteDepth * 0.9,
        mat: 'slateStone',
      },
      {
        x: 0,
        y: silhouetteHeight * 0.92,
        z: 0,
        sx: silhouetteWidth * 0.72,
        sy: 0.7,
        sz: silhouetteDepth * 0.72,
        mat: 'graphiteBasalt',
      },
      {
        x: 0,
        y: silhouetteHeight * 0.7,
        z: silhouetteDepth * 0.46,
        sx: silhouetteWidth * 0.65,
        sy: 0.5,
        sz: 0.25,
        mat: 'lanternEmissive',
      },
    ],
    [silhouetteWidth, silhouetteHeight, silhouetteDepth]
  );

  const farBlocks = useMemo<VoxelBoxSpec[]>(
    () => [
      {
        x: 0,
        y: silhouetteHeight * 0.48,
        z: 0,
        sx: silhouetteWidth * 0.85,
        sy: silhouetteHeight * 0.95,
        sz: silhouetteDepth * 0.85,
        mat: 'graphiteBasalt',
      },
      {
        x: 0,
        y: silhouetteHeight + 0.55,
        z: 0,
        sx: 1.0,
        sy: 0.8,
        sz: 1.0,
        mat: 'roadAccent',
      },
    ],
    [silhouetteWidth, silhouetteHeight, silhouetteDepth]
  );

  if (tier === 'near') {
    return <>{children}</>;
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <VoxelBatch
        blocks={tier === 'medium' ? mediumBlocks : farBlocks}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}
