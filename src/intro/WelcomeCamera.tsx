import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '../world/systems/useWorldStore';
import { WELCOME_STAGING } from './welcomeContent';

/**
 * Scripted welcome sequence camera controller.
 * Smoothly frames the initial Hub world reveal -> glides to the host greeting shot ->
 * stays steady while destinations highlight -> leaves camera ready for FirstPersonController handover.
 */
export function WelcomeCamera() {
  const { camera } = useThree();
  const welcomeStage = useWorldStore((s) => s.welcomeStage);
  const posRef = useRef(new THREE.Vector3(...WELCOME_STAGING.cameraRevealStart));
  const lookRef = useRef(new THREE.Vector3(...WELCOME_STAGING.cameraRevealLook));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isInitialReveal =
      welcomeStage === 'WORLD_LOADING' || welcomeStage === 'INTRO_WORLD_REVEAL';
    const isDestOverview = welcomeStage === 'DESTINATION_INTRODUCTION';

    const targetPos = new THREE.Vector3(
      ...(isInitialReveal
        ? WELCOME_STAGING.cameraRevealStart
        : isDestOverview
          ? ([0, 2.25, 14.9] as [number, number, number])
          : WELCOME_STAGING.cameraHostPos)
    );
    const targetLook = new THREE.Vector3(
      ...(isInitialReveal
        ? WELCOME_STAGING.cameraRevealLook
        : isDestOverview
          ? ([-0.2, 1.55, 4.0] as [number, number, number])
          : WELCOME_STAGING.cameraHostLook)
    );

    const lambda = isInitialReveal ? 3.2 : 2.6;
    const t = 1 - Math.exp(-lambda * dt);

    posRef.current.lerp(targetPos, t);
    lookRef.current.lerp(targetLook, t);

    camera.position.copy(posRef.current);
    camera.lookAt(lookRef.current);
  });

  return null;
}
