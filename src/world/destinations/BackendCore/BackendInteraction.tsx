import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useWorldStore } from '../../systems/useWorldStore';
import { BACKEND_STATIONS, type BackendStationId } from './BackendCollisions';

export function BackendInteraction() {
  const { camera } = useThree();
  const lastStation = useRef<BackendStationId | null>(null);
  const lastExit = useRef<boolean | null>(null);

  useFrame(() => {
    const state = useWorldStore.getState();
    if (state.sceneArea !== 'backend' || state.viewMode !== 'world') {
      return;
    }

    if (state.backendConsoleState !== 'exploring') {
      if (lastStation.current !== null) {
        lastStation.current = null;
        state.setNearbyBackendStation(null);
      }
      if (lastExit.current !== false) {
        lastExit.current = false;
        state.setBackendExitNearby(false);
      }
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    let closestStation: BackendStationId | null = null;
    let closestDist = Infinity;

    for (const s of BACKEND_STATIONS) {
      const dist = Math.hypot(px - s.position[0], pz - s.position[2]);
      if (dist < s.interactionRadius && dist < closestDist) {
        closestDist = dist;
        closestStation = s.id;
      }
    }

    if (lastStation.current !== closestStation) {
      lastStation.current = closestStation;
      state.setNearbyBackendStation(closestStation);
    }

    const nearExit = pz > 9.4 && Math.abs(px) < 2.2;
    if (lastExit.current !== nearExit) {
      lastExit.current = nearExit;
      state.setBackendExitNearby(nearExit);
    }
  });

  return null;
}
