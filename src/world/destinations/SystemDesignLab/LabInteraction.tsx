import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useWorldStore } from '../../systems/useWorldStore';
import { LAB_CONCEPT_PLINTHS, type ConceptPlinthId } from './LabCollisions';

export function LabInteraction() {
  const { camera } = useThree();
  const lastNearConsole = useRef<boolean | null>(null);
  const lastNearPlinth = useRef<ConceptPlinthId | null>(null);
  const lastNearExit = useRef<boolean | null>(null);

  useFrame(() => {
    const state = useWorldStore.getState();
    if (state.sceneArea !== 'sysdesign' || state.viewMode !== 'world') {
      return;
    }

    if (state.labConsoleState !== 'exploring') {
      if (lastNearConsole.current !== false) {
        lastNearConsole.current = false;
        state.setNearLabConsole(false);
      }
      if (lastNearPlinth.current !== null) {
        lastNearPlinth.current = null;
        state.setNearbyConceptPlinth(null);
      }
      if (lastNearExit.current !== false) {
        lastNearExit.current = false;
        state.setLabExitNearby(false);
      }
      return;
    }

    const px = camera.position.x;
    const pz = camera.position.z;

    // 1. Primary Architecture Simulation Console at [0, 0, 0.5]
    const distConsole = Math.hypot(px, pz - 0.5);
    const isNearConsole = distConsole < 3.85;
    if (lastNearConsole.current !== isNearConsole) {
      lastNearConsole.current = isNearConsole;
      state.setNearLabConsole(isNearConsole);
    }

    // 2. Peripheral Concept Plinths (only when not standing directly at main console)
    let closestPlinth: ConceptPlinthId | null = null;
    if (!isNearConsole) {
      let bestDist = 2.85;
      for (const p of LAB_CONCEPT_PLINTHS) {
        const d = Math.hypot(px - p.position[0], pz - p.position[2]);
        if (d < bestDist) {
          bestDist = d;
          closestPlinth = p.id;
        }
      }
    }
    if (lastNearPlinth.current !== closestPlinth) {
      lastNearPlinth.current = closestPlinth;
      state.setNearbyConceptPlinth(closestPlinth);
    }

    // 3. South Exit Threshold at [0, 0, 9.6]
    const isNearExit = pz > 8.5 && Math.abs(px) < 2.2;
    if (lastNearExit.current !== isNearExit) {
      lastNearExit.current = isNearExit;
      state.setLabExitNearby(isNearExit);
    }
  });

  return null;
}
