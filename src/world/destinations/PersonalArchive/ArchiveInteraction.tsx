import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useWorldStore } from '../../systems/useWorldStore';
import {
  ARCHIVE_EXHIBITS,
  TIMELINE_STAGE_PADS,
} from './ArchiveCollisions';

/**
 * Proximity sensor inside Sector 06 — Personal Archive Museum.
 * Detects nearby wing exhibits, highlights timeline step pads along the central spine,
 * and monitors the south portal threshold back to campus.
 */
export function ArchiveInteraction() {
  const { camera } = useThree();
  const lastExhibit = useRef<string | null>(null);
  const lastStage = useRef<string | null>(null);
  const lastExit = useRef<boolean | null>(null);

  useFrame(() => {
    const state = useWorldStore.getState();
    if (state.sceneArea !== 'archive' || state.viewMode !== 'world') {
      return;
    }

    if (state.archiveExhibitState !== 'exploring') {
      if (lastExhibit.current !== null) {
        lastExhibit.current = null;
        state.setNearbyArchiveExhibit(null);
      }
      if (lastStage.current !== null) {
        lastStage.current = null;
        state.setNearbyTimelineStage(null);
      }
      if (lastExit.current !== false) {
        lastExit.current = false;
        state.setArchiveExitNearby(false);
      }
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    // 1. Check wing exhibits first (exact dedicated stations)
    let closestExhibit: string | null = null;
    let closestDist = Infinity;

    for (const ex of ARCHIVE_EXHIBITS) {
      if (ex.id === 'timeline-walkway') continue;
      const d = Math.hypot(px - ex.position[0], pz - ex.position[2]);
      if (d <= ex.interactionRadius && d < closestDist) {
        closestDist = d;
        closestExhibit = ex.id;
      }
    }

    // 2. Check central Engineering Timeline stage pads along central aisle
    let closestStage: string | null = null;
    let stageDist = Infinity;
    for (const pad of TIMELINE_STAGE_PADS) {
      const d = Math.hypot(px - pad.position[0], pz - pad.position[2]);
      if (d <= 2.35 && d < stageDist) {
        stageDist = d;
        closestStage = pad.stageId;
      }
    }

    // Central timeline monolith or walking beside any illuminated timeline pad activates timeline inspection
    if (!closestExhibit) {
      const monolithDist = Math.hypot(px - 0, pz - -1.6);
      if (closestStage || monolithDist <= 3.6) {
        closestExhibit = 'timeline-walkway';
      }
    }

    if (lastExhibit.current !== closestExhibit) {
      lastExhibit.current = closestExhibit;
      state.setNearbyArchiveExhibit(closestExhibit);
    }

    if (lastStage.current !== closestStage) {
      lastStage.current = closestStage;
      state.setNearbyTimelineStage(closestStage);
    }

    const nearExit = pz > 10.9 && Math.abs(px) < 2.6;
    if (lastExit.current !== nearExit) {
      lastExit.current = nearExit;
      state.setArchiveExitNearby(nearExit);
    }
  });

  return null;
}
