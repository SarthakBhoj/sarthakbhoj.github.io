import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useWorldStore } from '../../systems/useWorldStore';
import { ARCADE_STATIONS, type ArcadeStationId } from './ArcadeCollisions';

export function ArcadeInteraction() {
  const { camera } = useThree();
  const lastStation = useRef<ArcadeStationId | null>(null);
  const lastExit = useRef<boolean | null>(null);

  useFrame(() => {
    const state = useWorldStore.getState();
    if (state.sceneArea !== 'arcade' || state.viewMode !== 'world') {
      return;
    }

    if (state.arcadeMachineState !== 'exploring') {
      if (lastStation.current !== null) {
        lastStation.current = null;
        state.setNearbyArcadeStation(null);
      }
      if (lastExit.current !== false) {
        lastExit.current = false;
        state.setArcadeExitNearby(false);
      }
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    let closestStation: ArcadeStationId | null = null;
    let closestDist = Infinity;

    for (const s of ARCADE_STATIONS) {
      const dist = Math.hypot(px - s.position[0], pz - s.position[2]);
      if (dist < s.interactionRadius && dist < closestDist) {
        closestDist = dist;
        closestStation = s.id;
      }
    }

    if (lastStation.current !== closestStation) {
      lastStation.current = closestStation;
      state.setNearbyArcadeStation(closestStation);
    }

    const nearExit = pz > 7.9 && Math.abs(px) < 2.2;
    if (lastExit.current !== nearExit) {
      lastExit.current = nearExit;
      state.setArcadeExitNearby(nearExit);
    }
  });

  return null;
}
