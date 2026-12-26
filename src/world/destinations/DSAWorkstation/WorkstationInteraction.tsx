import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import { useWorldStore } from '../../systems/useWorldStore';

export const WORKSTATION_CHAIR_POINT: [number, number, number] = [0, 0, -2.35];
export const WORKSTATION_CHAIR_RADIUS = 2.4;

export const WORKSTATION_EXIT_POINT: [number, number, number] = [0, 0, 5.2];
export const WORKSTATION_EXIT_RADIUS = 2.8;

/**
 * Decoupled proximity sensor inside the DSA Workstation laboratory.
 * Tracks chair seating proximity and south campus exit proximity.
 */
export function WorkstationInteraction() {
  const { camera } = useThree();
  const accum = useRef(0);

  useFrame((_, delta) => {
    accum.current += delta;
    if (accum.current < 0.08) return;
    accum.current = 0;

    const state = useWorldStore.getState();
    if (
      state.sceneArea !== 'workstation' ||
      state.travelPhase !== 'idle' ||
      state.seatedState !== 'standing'
    ) {
      if (state.nearWorkstationChair) state.setNearWorkstationChair(false);
      if (state.workstationExitNearby) state.setWorkstationExitNearby(false);
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    const dChair = Math.hypot(
      px - WORKSTATION_CHAIR_POINT[0],
      pz - WORKSTATION_CHAIR_POINT[2]
    );
    const nearChair = dChair <= WORKSTATION_CHAIR_RADIUS;
    if (nearChair !== state.nearWorkstationChair) {
      state.setNearWorkstationChair(nearChair);
    }

    const dExit = Math.hypot(
      px - WORKSTATION_EXIT_POINT[0],
      pz - WORKSTATION_EXIT_POINT[2]
    );
    const nearExit = !nearChair && dExit <= WORKSTATION_EXIT_RADIUS;
    if (nearExit !== state.workstationExitNearby) {
      state.setWorkstationExitNearby(nearExit);
    }
  });

  return null;
}
