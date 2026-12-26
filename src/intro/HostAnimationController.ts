import * as THREE from 'three';
import type { SarthakRigRefs } from '../avatar/SarthakToonModel';
import type { WelcomeGestureCue } from './welcomeContent';

export interface HostAnimationInput {
  elapsedSec: number;
  beatElapsedSec: number;
  isWalking: boolean;
  walkCyclePhase: number; // driven strictly by distance walked -> 0 foot sliding!
  gesture: WelcomeGestureCue;
  pointYawRad?: number;
  fadeProgress: number; // 0 = visible, 1 = stepped aside / handed over
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Evaluates smooth damped keyframe poses on Sarthak's articulated toon hierarchy.
 * Synchronizes walking stride cleanly to linear displacement (no foot sliding),
 * and blends between wave, introduction, open-arms, landmark pointing, and handover nod.
 */
export function updateHostAnimation(
  rig: SarthakRigRefs,
  input: HostAnimationInput,
  dt: number
): void {
  const { elapsedSec, beatElapsedSec, isWalking, walkCyclePhase, gesture, pointYawRad = 0 } = input;
  const speed = 10;

  // Periodic natural eye blink (~every 3.5s)
  const blinkCycle = elapsedSec % 3.6;
  const blinkScaleY =
    blinkCycle > 3.44 && blinkCycle < 3.56
      ? Math.sin(((blinkCycle - 3.44) / 0.12) * Math.PI) * 1.15
      : 0.05;
  if (rig.eyelidL) rig.eyelidL.scale.y = blinkScaleY;
  if (rig.eyelidR) rig.eyelidR.scale.y = blinkScaleY;

  // Target joint angles
  let hipY = 0.86;
  let torsoRotX = 0;
  let torsoRotY = 0;
  let headRotX = 0;
  let headRotY = 0;

  let rArmX = 0.06;
  let rArmZ = 0.12;
  let rForeX = -0.2;
  let rForeZ = 0;

  let lArmX = 0.06;
  let lArmZ = -0.12;
  let lForeX = -0.2;

  let rThighX = 0;
  let rShinX = 0;
  let lThighX = 0;
  let lShinX = 0;

  if (isWalking) {
    // Walk stride synchronized mathematically to ground distance walked
    const s = Math.sin(walkCyclePhase);
    const c = Math.cos(walkCyclePhase);
    hipY = 0.86 + Math.abs(c) * 0.032;
    torsoRotX = 0.06;
    torsoRotY = -s * 0.07;
    headRotX = -0.03;

    rThighX = s * 0.48;
    rShinX = Math.max(0, -c) * 0.55;
    lThighX = -s * 0.48;
    lShinX = Math.max(0, c) * 0.55;

    rArmX = -s * 0.36;
    rForeX = -0.32;
    lArmX = s * 0.36;
    lForeX = -0.32;
  } else {
    // Restrained subtle idle breathing
    const breath = Math.sin(elapsedSec * 1.9);
    hipY = 0.86 + breath * 0.008;
    torsoRotX = breath * 0.015;
    headRotY = Math.sin(elapsedSec * 0.65) * 0.04;

    if (gesture === 'wave') {
      // Friendly Clash-style opening wave over first 2.0s of beat
      const waveActive = beatElapsedSec < 2.1;
      if (waveActive) {
        torsoRotZSafe(rig.torso, -0.04, speed, dt);
        headRotX = -0.06;
        headRotY = -0.08;
        rArmX = -0.35;
        rArmZ = 2.35; // raised hero wave
        rForeX = -0.15;
        rForeZ = Math.sin(beatElapsedSec * 9.0) * 0.38;
        lArmZ = -0.14;
      } else {
        torsoRotZSafe(rig.torso, 0, speed, dt);
      }
    } else if (gesture === 'introduce') {
      torsoRotZSafe(rig.torso, 0, speed, dt);
      // Warm nod + calm hand-to-chest presentation during greeting
      const cue = Math.sin(Math.min(Math.PI, beatElapsedSec * 1.6));
      headRotX = cue * 0.1;
      rArmX = -0.55 * cue;
      rArmZ = -0.22 * cue;
      rForeX = -0.95 * cue;
      lArmX = -0.18 * cue;
    } else if (gesture === 'open-arms') {
      torsoRotZSafe(rig.torso, 0, speed, dt);
      const span = Math.sin(Math.min(Math.PI, beatElapsedSec * 1.2));
      torsoRotY = 0.06 * span;
      rArmX = -0.42 * span;
      rArmZ = 0.55 * span;
      rForeX = -0.55 * span;
      lArmX = -0.42 * span;
      lArmZ = -0.55 * span;
      lForeX = -0.55 * span;
    } else if (gesture === 'point-west-landmarks' || gesture === 'point-remaining-landmarks') {
      torsoRotZSafe(rig.torso, 0, speed, dt);
      // Sweeping arm & head glance toward target landmark azimuth
      const pointEase = Math.sin(Math.min(Math.PI, beatElapsedSec * 0.72));
      const clampedYaw = THREE.MathUtils.clamp(pointYawRad * 0.35, -0.55, 0.55);
      torsoRotY = clampedYaw * pointEase;
      headRotY = clampedYaw * 0.85 * pointEase;
      if (pointYawRad > 0) {
        lArmX = -0.85 * pointEase;
        lArmZ = -0.48 * pointEase;
        lForeX = -0.18;
      } else {
        rArmX = -0.85 * pointEase;
        rArmZ = 0.48 * pointEase;
        rForeX = -0.18;
      }
    } else if (gesture === 'handover') {
      torsoRotZSafe(rig.torso, 0, speed, dt);
      // Friendly nod + open welcoming sweep toward world plaza
      const nod = Math.sin(Math.min(Math.PI * 2, beatElapsedSec * 2.2));
      headRotX = nod * 0.12;
      rArmX = -0.55;
      rArmZ = 0.48;
      rForeX = -0.4;
      lArmX = -0.35;
      lArmZ = -0.25;
    }
  }

  if (rig.hips) rig.hips.position.y = damp(rig.hips.position.y, hipY, speed, dt);
  if (rig.torso) {
    rig.torso.rotation.x = damp(rig.torso.rotation.x, torsoRotX, speed, dt);
    rig.torso.rotation.y = damp(rig.torso.rotation.y, torsoRotY, speed, dt);
  }
  if (rig.head) {
    rig.head.rotation.x = damp(rig.head.rotation.x, headRotX, speed, dt);
    rig.head.rotation.y = damp(rig.head.rotation.y, headRotY, speed, dt);
  }

  if (rig.rightUpperArm) {
    rig.rightUpperArm.rotation.x = damp(rig.rightUpperArm.rotation.x, rArmX, speed, dt);
    rig.rightUpperArm.rotation.z = damp(rig.rightUpperArm.rotation.z, rArmZ, speed, dt);
  }
  if (rig.rightForearm) {
    rig.rightForearm.rotation.x = damp(rig.rightForearm.rotation.x, rForeX, speed, dt);
    rig.rightForearm.rotation.z = damp(rig.rightForearm.rotation.z, rForeZ, speed, dt);
  }
  if (rig.leftUpperArm) {
    rig.leftUpperArm.rotation.x = damp(rig.leftUpperArm.rotation.x, lArmX, speed, dt);
    rig.leftUpperArm.rotation.z = damp(rig.leftUpperArm.rotation.z, lArmZ, speed, dt);
  }
  if (rig.leftForearm) {
    rig.leftForearm.rotation.x = damp(rig.leftForearm.rotation.x, lForeX, speed, dt);
  }

  if (rig.rightThigh) rig.rightThigh.rotation.x = damp(rig.rightThigh.rotation.x, rThighX, speed, dt);
  if (rig.rightShin) rig.rightShin.rotation.x = damp(rig.rightShin.rotation.x, rShinX, speed, dt);
  if (rig.leftThigh) rig.leftThigh.rotation.x = damp(rig.leftThigh.rotation.x, lThighX, speed, dt);
  if (rig.leftShin) rig.leftShin.rotation.x = damp(rig.leftShin.rotation.x, lShinX, speed, dt);
}

function torsoRotZSafe(
  torso: THREE.Group | null,
  target: number,
  lambda: number,
  dt: number
): void {
  if (!torso) return;
  torso.rotation.z = damp(torso.rotation.z, target, lambda, dt);
}
