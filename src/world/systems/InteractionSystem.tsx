import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { WORLD_LOCATIONS, type LocationId } from '../data/locations';
import { useWorldStore } from './useWorldStore';

/**
 * Decoupled campus proximity & discovery sensor.
 * Suspends cleanly while inside the Project Hangar exhibition hall.
 */
export function InteractionSystem() {
  const { camera } = useThree();
  const accum = useRef(0);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current < 0.1) return;
    accum.current = 0;

    const state = useWorldStore.getState();
    if (
      state.sceneArea !== 'campus' ||
      state.phase !== 'exploring' ||
      state.travelPhase !== 'idle'
    ) {
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    let closestInteractId: LocationId | null = null;
    let closestInteractDist = Infinity;
    let closestZoneId: LocationId = 'central-hub';
    let closestZoneDist = Infinity;

    for (const loc of WORLD_LOCATIONS) {
      const ix = loc.interactionPoint[0];
      const iz = loc.interactionPoint[2];
      const iDist = Math.hypot(px - ix, pz - iz);

      if (iDist <= loc.interactionRadius && iDist < closestInteractDist) {
        closestInteractDist = iDist;
        closestInteractId = loc.id;
      }

      const cx = loc.position[0];
      const cz = loc.position[2];
      const cDist = Math.hypot(px - cx, pz - cz);
      if (cDist < closestZoneDist) {
        closestZoneDist = cDist;
        closestZoneId = loc.id;
      }

      if (!loc.isSpawnHub && (iDist <= loc.interactionRadius + 2.2 || cDist <= 13.5)) {
        state.discoverLocation(loc.id);
      }
    }

    if (closestInteractId !== state.nearbyLocationId) {
      state.setNearbyLocation(closestInteractId);
    }

    const zoneDistThreshold = closestZoneId === 'central-hub' ? 14 : 16;
    if (closestZoneDist <= zoneDistThreshold && closestZoneId !== state.currentLocationId) {
      state.setCurrentLocation(closestZoneId);
    }
  });

  return null;
}
