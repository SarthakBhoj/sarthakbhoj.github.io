import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LOCATIONS_BY_ID } from '../world/data/locations';
import { useWorldStore } from '../world/systems/useWorldStore';
import { SarthakToonModel, type SarthakRigRefs } from '../avatar/SarthakToonModel';
import { updateHostAnimation } from './HostAnimationController';
import { WELCOME_DIALOGUE_BEATS, WELCOME_STAGING } from './welcomeContent';

/**
 * Landmark sky-beacons + rings rendered briefly while the Welcome Host mentions
 * each world destination, keeping the camera focused smoothly on the welcome moment.
 */
function DestinationHighlightBeacons() {
  const highlightedIds = useWorldStore((s) => s.welcomeHighlightedLocations);
  if (highlightedIds.length === 0) return null;

  return (
    <group name="welcome-landmark-highlights">
      {highlightedIds.map((id) => {
        const loc = LOCATIONS_BY_ID[id];
        if (!loc) return null;
        const [lx, ly, lz] = loc.position;
        return (
          <group key={id} position={[lx, ly, lz]}>
            {/* Vertical warm sky beam guiding eye directly to landmark */}
            <mesh position={[0, 14, 0]}>
              <cylinderGeometry args={[0.25, 0.85, 28, 12, 1, true]} />
              <meshBasicMaterial
                color="#E88745"
                transparent
                opacity={0.28}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Subtle world-space beacon callout */}
            <Html
              position={[0, id === 'communication-tower' ? 23 : 11.5, 0]}
              center
              distanceFactor={42}
              style={{ pointerEvents: 'none' }}
            >
              <div className="border border-[#E88745] bg-[#101821]/92 px-2.5 py-1 font-mono text-[10px] font-bold text-[#E88745] uppercase shadow-[0_6px_18px_rgba(0,0,0,0.6)] whitespace-nowrap">
                {loc.code} · {loc.name}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Scripted introductory Welcome Host character. Mounted strictly during the welcome
 * cinematic phase—unmounts cleanly on exploration handover with zero follower/NPC behavior.
 */
export function HostCharacter() {
  const welcomeStage = useWorldStore((s) => s.welcomeStage);
  const welcomeBeatIndex = useWorldStore((s) => s.welcomeBeatIndex);
  const groupRef = useRef<THREE.Group>(null);
  const rigRef = useRef<SarthakRigRefs>(null);

  const posRef = useRef(new THREE.Vector3(...WELCOME_STAGING.hostEntryStart));
  const yawRef = useRef(Math.PI / 2); // starts facing East walking into frame
  const walkCycleRef = useRef(0);
  const elapsedRef = useRef(0);
  const beatElapsedRef = useRef(0);
  const lastBeatIdxRef = useRef(-1);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    if (welcomeBeatIndex !== lastBeatIdxRef.current) {
      lastBeatIdxRef.current = welcomeBeatIndex;
      beatElapsedRef.current = 0;
    } else {
      beatElapsedRef.current += dt;
    }

    const hostGroup = groupRef.current;
    const rig = rigRef.current;
    if (!hostGroup || !rig) return;

    const targetStand = new THREE.Vector3(...WELCOME_STAGING.hostStandPos);
    const isEntering = welcomeStage === 'HOST_ENTRANCE';
    const isRevealing = welcomeStage === 'INTRO_WORLD_REVEAL' || welcomeStage === 'WORLD_LOADING';

    // Hide slightly off-frame during establishing World Reveal
    if (isRevealing) {
      posRef.current.set(...WELCOME_STAGING.hostEntryStart);
      yawRef.current = Math.PI / 2;
      hostGroup.position.copy(posRef.current);
      hostGroup.rotation.y = yawRef.current;
      return;
    }

    let isWalking = false;

    if (isEntering) {
      const toTarget = new THREE.Vector3().subVectors(targetStand, posRef.current);
      const distRemaining = toTarget.length();
      if (distRemaining > 0.06) {
        isWalking = true;
        const stepSpeed = 2.65;
        const step = Math.min(distRemaining, stepSpeed * dt);
        toTarget.normalize();
        posRef.current.addScaledVector(toTarget, step);
        // Match stride cycle strictly to distance covered -> 0 foot sliding
        walkCycleRef.current += step * 3.6;
        // Look in walking direction while entering
        const moveYaw = Math.atan2(toTarget.x, toTarget.z);
        yawRef.current = THREE.MathUtils.lerp(yawRef.current, moveYaw, 1 - Math.exp(-10 * dt));
      } else {
        // Reached mark -> turn cleanly toward viewer camera
        posRef.current.copy(targetStand);
        yawRef.current = THREE.MathUtils.lerp(
          yawRef.current,
          WELCOME_STAGING.hostFaceCamYaw,
          1 - Math.exp(-8 * dt)
        );
      }
    } else {
      posRef.current.copy(targetStand);
      yawRef.current = THREE.MathUtils.lerp(
        yawRef.current,
        WELCOME_STAGING.hostFaceCamYaw,
        1 - Math.exp(-8 * dt)
      );
    }

    hostGroup.position.copy(posRef.current);
    hostGroup.rotation.y = yawRef.current;

    const beat = WELCOME_DIALOGUE_BEATS[welcomeBeatIndex] ?? WELCOME_DIALOGUE_BEATS[0];
    const gesture = isEntering ? 'wave' : beat.gesture;

    updateHostAnimation(
      rig,
      {
        elapsedSec: elapsedRef.current,
        beatElapsedSec: isEntering ? 99 : beatElapsedRef.current,
        isWalking,
        walkCyclePhase: walkCycleRef.current,
        gesture,
        pointYawRad: beat.pointYawRad,
        fadeProgress: 0,
      },
      dt
    );
  });

  return (
    <>
      <group
        ref={groupRef}
        position={WELCOME_STAGING.hostEntryStart}
        rotation={[0, Math.PI / 2, 0]}
        name="welcome-host-character"
      >
        <SarthakToonModel ref={rigRef} />
        {/* Warm key fill localized strictly on welcome stage host */}
        <pointLight position={[1.2, 2.3, 1.8]} intensity={1.9} distance={7} color="#ffe3c2" />
      </group>

      <DestinationHighlightBeacons />
    </>
  );
}
