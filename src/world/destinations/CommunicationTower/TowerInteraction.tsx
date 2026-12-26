import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useWorldStore } from '../../systems/useWorldStore';
import { TOWER_STATIONS, type TowerStationId } from './TowerCollisions';

export function TowerInteraction() {
  const { camera } = useThree();
  const lastStation = useRef<TowerStationId | null>(null);
  const lastExit = useRef<boolean | null>(null);

  useFrame(() => {
    const state = useWorldStore.getState();
    if (state.sceneArea !== 'tower' || state.viewMode !== 'world') {
      return;
    }

    if (state.towerConsoleState !== 'exploring' || state.quickAccessStation) {
      if (lastStation.current !== null) {
        lastStation.current = null;
        state.setNearbyTowerStation(null);
      }
      if (lastExit.current !== false) {
        lastExit.current = false;
        state.setTowerExitNearby(false);
      }
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    let closestStation: TowerStationId | null = null;
    let closestDist = Infinity;

    for (const s of TOWER_STATIONS) {
      const dist = Math.hypot(px - s.position[0], pz - s.position[2]);
      if (dist <= s.interactionRadius && dist < closestDist) {
        closestDist = dist;
        closestStation = s.id;
      }
    }

    if (lastStation.current !== closestStation) {
      lastStation.current = closestStation;
      state.setNearbyTowerStation(closestStation);
    }

    const nearExit = pz > 10.3 && Math.abs(px) < 2.6;
    if (lastExit.current !== nearExit) {
      lastExit.current = nearExit;
      state.setTowerExitNearby(nearExit);
    }
  });

  return null;
}
