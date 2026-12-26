import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLAYER_EYE_HEIGHT } from '../data/locations';
import { resolveWorkstationMovement } from '../destinations/DSAWorkstation/WorkstationCollisions';
import {
  LAB_CONCEPT_PLINTHS,
  resolveLabMovement,
} from '../destinations/SystemDesignLab/LabCollisions';
import {
  BACKEND_STATIONS_BY_ID,
  resolveBackendMovement,
} from '../destinations/BackendCore/BackendCollisions';
import {
  ARCADE_STATIONS_BY_ID,
  resolveArcadeMovement,
} from '../destinations/ArcadeSector/ArcadeCollisions';
import {
  ARCHIVE_EXHIBITS_BY_ID,
  resolveArchiveMovement,
} from '../destinations/PersonalArchive/ArchiveCollisions';
import {
  TOWER_STATIONS_BY_ID,
  getTowerGroundHeightAt,
  resolveTowerMovement,
} from '../destinations/CommunicationTower/TowerCollisions';
import { getGroundHeightAt } from '../voxel/VoxelWorldData';
import { resolveHangarMovement } from '../hangar/HangarCollisions';
import { resolveWorldMovement } from './CollisionWorld';
import { useQualityStore } from '../systems/useQualityStore';
import { useWorldStore } from '../systems/useWorldStore';

const WALK_SPEED = 7.2;
const SPRINT_SPEED = 12.6;
const MOUSE_SENSITIVITY = 0.0022;

const SEATED_POS = new THREE.Vector3(0, 1.38, -2.55);
const SEATED_YAW = 0;
const SEATED_PITCH = -0.05;

const LAB_CONSOLE_POS = new THREE.Vector3(0, 2.15, 3.15);
const LAB_CONSOLE_YAW = 0;
const LAB_CONSOLE_PITCH = -0.38;

function shortestAngleLerp(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function FirstPersonController() {
  const { camera, gl } = useThree();

  const keys = useRef<Set<string>>(new Set());
  const yaw = useRef(0);
  const pitch = useRef(0);
  const walkPhase = useRef(0);
  const uiSyncTimer = useRef(0);
  const lastTravelId = useRef<number | null>(null);

  const seatProgress = useRef(0);
  const seatStartPos = useRef(new THREE.Vector3());
  const seatStartYaw = useRef(0);
  const seatStartPitch = useRef(0);
  const prevSeatedState = useRef<string>('standing');
  const prevLabState = useRef<string>('exploring');
  const prevBackendState = useRef<string>('exploring');
  const prevArcadeState = useRef<string>('exploring');
  const prevArchiveState = useRef<string>('exploring');
  const prevTowerState = useRef<string>('exploring');

  const reducedMotion = useRef(false);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    reducedMotion.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const init = useWorldStore.getState();
    camera.position.set(
      init.playerPosition[0],
      init.playerPosition[1],
      init.playerPosition[2]
    );
    yaw.current = init.playerYaw;
    pitch.current = 0;
    euler.current.set(0, yaw.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);
  }, [camera]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      useWorldStore.getState().setPointerLocked(locked);
    };

    const onMouseMove = (e: MouseEvent) => {
      const state = useWorldStore.getState();
      if (document.pointerLockElement !== dom) return;
      if (
        state.phase !== 'exploring' ||
        state.mapOpen ||
        useQualityStore.getState().settingsOpen ||
        state.activeLocationPanel ||
        state.activeExhibitId ||
        state.seatedState !== 'standing' ||
        state.labConsoleState !== 'exploring' ||
        state.backendConsoleState !== 'exploring' ||
        state.arcadeMachineState !== 'exploring' ||
        state.archiveExhibitState !== 'exploring' ||
        state.towerConsoleState !== 'exploring' ||
        Boolean(state.quickAccessStation) ||
        state.travelPhase !== 'idle'
      ) {
        return;
      }

      yaw.current -= e.movementX * MOUSE_SENSITIVITY;
      pitch.current = Math.max(
        -Math.PI / 2.6,
        Math.min(Math.PI / 2.6, pitch.current - e.movementY * MOUSE_SENSITIVITY)
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const state = useWorldStore.getState();

      if (state.viewMode !== 'world') return;

      // Isolate keyboard inputs completely while seated / coding inside CodeWorkspace
      if (state.seatedState !== 'standing') {
        if (code === 'Escape' && state.seatedState === 'seated') {
          const activeEl = document.activeElement;
          const insideEditor = Boolean(activeEl?.closest('.cm-editor'));
          if (!insideEditor) {
            state.leaveWorkstation();
          }
        }
        return;
      }

      // Isolate keyboard inputs completely while inside System Design Console
      if (state.labConsoleState !== 'exploring') {
        if (code === 'Escape' && state.labConsoleState === 'active') {
          const activeEl = document.activeElement;
          const tag = activeEl?.tagName.toLowerCase();
          if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
            state.exitLabConsole();
          }
        }
        return;
      }

      // Isolate keyboard inputs completely while inside Backend Core Console
      if (state.backendConsoleState !== 'exploring') {
        if (code === 'Escape' && state.backendConsoleState === 'active') {
          const activeEl = document.activeElement;
          const tag = activeEl?.tagName.toLowerCase();
          if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
            state.exitBackendConsole();
          }
        }
        return;
      }

      // Isolate keyboard inputs completely while playing or viewing inside Arcade Cabinet
      if (state.arcadeMachineState !== 'exploring') {
        return;
      }

      // Isolate keyboard inputs completely while inspecting Personal Archive Exhibit
      if (state.archiveExhibitState !== 'exploring') {
        return;
      }

      // Isolate keyboard inputs completely while inspecting Settings Modal
      if (useQualityStore.getState().settingsOpen) {
        if (code === 'Escape') {
          useQualityStore.getState().setSettingsOpen(false);
        }
        return;
      }

      // Isolate keyboard inputs completely while inspecting Communication Tower Console
      if (state.towerConsoleState !== 'exploring' || state.quickAccessStation) {
        return;
      }

      if (code === 'KeyM' && state.phase === 'exploring' && !state.activeExhibitId) {
        e.preventDefault();
        state.toggleMap();
        return;
      }

      if (code === 'Escape') {
        if (state.activeExhibitId) {
          state.openExhibit(null);
        } else if (state.mapOpen) {
          state.setMapOpen(false);
        } else if (state.activeLocationPanel) {
          state.openLocationPanel(null);
        }
        return;
      }

      if (
        code === 'KeyE' &&
        state.phase === 'exploring' &&
        !state.mapOpen &&
        !state.activeLocationPanel &&
        !state.activeExhibitId &&
        state.travelPhase === 'idle' &&
        !e.repeat
      ) {
        if (state.sceneArea === 'hangar') {
          if (state.nearbyExhibitId) {
            e.preventDefault();
            state.openExhibit(state.nearbyExhibitId);
            return;
          }
          if (state.hangarExitNearby) {
            e.preventDefault();
            state.exitHangar();
            return;
          }
        } else if (state.sceneArea === 'workstation') {
          if (state.nearWorkstationChair) {
            e.preventDefault();
            state.sitAtWorkstation({
              position: [
                camera.position.x,
                PLAYER_EYE_HEIGHT,
                camera.position.z,
              ],
              yaw: yaw.current,
              pitch: pitch.current,
            });
            return;
          }
          if (state.workstationExitNearby) {
            e.preventDefault();
            state.exitWorkstation();
            return;
          }
        } else if (state.sceneArea === 'sysdesign') {
          if (state.nearLabConsole) {
            e.preventDefault();
            state.activateLabConsole({
              position: [
                camera.position.x,
                PLAYER_EYE_HEIGHT,
                camera.position.z,
              ],
              yaw: yaw.current,
              pitch: pitch.current,
            });
            return;
          }
          if (state.nearbyConceptPlinth) {
            e.preventDefault();
            const meta = LAB_CONCEPT_PLINTHS.find(
              (p) => p.id === state.nearbyConceptPlinth
            );
            state.activateLabConsole(
              {
                position: [
                  camera.position.x,
                  PLAYER_EYE_HEIGHT,
                  camera.position.z,
                ],
                yaw: yaw.current,
                pitch: pitch.current,
              },
              meta?.defaultConceptId ?? 'load-balancing'
            );
            return;
          }
          if (state.labExitNearby) {
            e.preventDefault();
            state.exitSysDesignLab();
            return;
          }
        } else if (state.sceneArea === 'backend') {
          if (state.nearbyBackendStation) {
            e.preventDefault();
            state.activateBackendStation(state.nearbyBackendStation, {
              position: [
                camera.position.x,
                PLAYER_EYE_HEIGHT,
                camera.position.z,
              ],
              yaw: yaw.current,
              pitch: pitch.current,
            });
            return;
          }
          if (state.backendExitNearby) {
            e.preventDefault();
            state.exitBackendCore();
            return;
          }
        } else if (state.sceneArea === 'arcade') {
          if (state.nearbyArcadeStation) {
            e.preventDefault();
            state.activateArcadeStation(state.nearbyArcadeStation, {
              position: [
                camera.position.x,
                PLAYER_EYE_HEIGHT,
                camera.position.z,
              ],
              yaw: yaw.current,
              pitch: pitch.current,
            });
            return;
          }
          if (state.arcadeExitNearby) {
            e.preventDefault();
            state.exitArcadeSector();
            return;
          }
        } else if (state.sceneArea === 'archive') {
          if (state.nearbyArchiveExhibitId) {
            e.preventDefault();
            state.activateArchiveExhibit(
              state.nearbyArchiveExhibitId,
              {
                position: [
                  camera.position.x,
                  PLAYER_EYE_HEIGHT,
                  camera.position.z,
                ],
                yaw: yaw.current,
                pitch: pitch.current,
              },
              state.nearbyTimelineStageId
            );
            return;
          }
          if (state.archiveExitNearby) {
            e.preventDefault();
            state.exitPersonalArchive();
            return;
          }
        } else if (state.sceneArea === 'tower') {
          if (state.nearbyTowerStationId) {
            e.preventDefault();
            const deckGround = getTowerGroundHeightAt(camera.position.x, camera.position.z);
            state.activateTowerStation(state.nearbyTowerStationId, {
              position: [
                camera.position.x,
                PLAYER_EYE_HEIGHT + deckGround,
                camera.position.z,
              ],
              yaw: yaw.current,
              pitch: pitch.current,
            });
            return;
          }
          if (state.towerExitNearby) {
            e.preventDefault();
            state.exitCommunicationTower();
            return;
          }
        } else if (state.nearbyLocationId) {
          e.preventDefault();
          state.openLocationPanel(state.nearbyLocationId);
          return;
        }
      }

      keys.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.delete(e.code);
    };

    const onBlur = () => {
      keys.current.clear();
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [gl, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useWorldStore.getState();

    // Detect sitting / leaving animation start
    if (state.seatedState !== prevSeatedState.current) {
      if (state.seatedState === 'sitting' || state.seatedState === 'leaving') {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevSeatedState.current = state.seatedState;
    }

    // Handle smooth seated transitions
    if (state.seatedState === 'sitting') {
      const duration = reducedMotion.current ? 0.05 : 0.6;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      camera.position.lerpVectors(seatStartPos.current, SEATED_POS, t);
      yaw.current = shortestAngleLerp(seatStartYaw.current, SEATED_YAW, t);
      pitch.current = THREE.MathUtils.lerp(seatStartPitch.current, SEATED_PITCH, t);
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeSitting();
      }
      return;
    }

    if (state.seatedState === 'leaving' && state.savedStandPose) {
      const duration = reducedMotion.current ? 0.05 : 0.55;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedStandPose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedStandPose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedStandPose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeLeaving();
      }
      return;
    }

    if (state.seatedState === 'seated') {
      keys.current.clear();
      return;
    }

    // Detect System Design Console transition start
    if (state.labConsoleState !== prevLabState.current) {
      if (
        state.labConsoleState === 'entering' ||
        state.labConsoleState === 'exiting'
      ) {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevLabState.current = state.labConsoleState;
    }

    if (state.labConsoleState === 'entering') {
      const duration = reducedMotion.current ? 0.05 : 0.6;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      camera.position.lerpVectors(seatStartPos.current, LAB_CONSOLE_POS, t);
      yaw.current = shortestAngleLerp(seatStartYaw.current, LAB_CONSOLE_YAW, t);
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        LAB_CONSOLE_PITCH,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeEnteringLab();
      }
      return;
    }

    if (state.labConsoleState === 'exiting' && state.savedLabPose) {
      const duration = reducedMotion.current ? 0.05 : 0.55;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedLabPose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedLabPose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedLabPose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeExitingLab();
      }
      return;
    }

    if (state.labConsoleState === 'active') {
      keys.current.clear();
      return;
    }

    // Detect Backend Core station transition start
    if (state.backendConsoleState !== prevBackendState.current) {
      if (
        state.backendConsoleState === 'entering' ||
        state.backendConsoleState === 'exiting'
      ) {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevBackendState.current = state.backendConsoleState;
    }

    if (
      state.backendConsoleState === 'entering' &&
      state.activeBackendStationId
    ) {
      const station = BACKEND_STATIONS_BY_ID[state.activeBackendStationId];
      const duration = reducedMotion.current ? 0.05 : 0.6;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...station.cameraPos);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        station.cameraYaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        station.cameraPitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeEnteringBackend();
      }
      return;
    }

    if (state.backendConsoleState === 'exiting' && state.savedBackendPose) {
      const duration = reducedMotion.current ? 0.05 : 0.55;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedBackendPose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedBackendPose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedBackendPose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeExitingBackend();
      }
      return;
    }

    if (state.backendConsoleState === 'active') {
      keys.current.clear();
      return;
    }

    // Detect Arcade Cabinet transition start
    if (state.arcadeMachineState !== prevArcadeState.current) {
      if (
        state.arcadeMachineState === 'entering' ||
        state.arcadeMachineState === 'exiting'
      ) {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevArcadeState.current = state.arcadeMachineState;
    }

    if (
      state.arcadeMachineState === 'entering' &&
      state.activeArcadeStationId
    ) {
      const station = ARCADE_STATIONS_BY_ID[state.activeArcadeStationId];
      const duration = reducedMotion.current ? 0.05 : 0.55;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...station.cameraPos);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        station.cameraYaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        station.cameraPitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeEnteringArcade();
      }
      return;
    }

    if (state.arcadeMachineState === 'exiting' && state.savedArcadePose) {
      const duration = reducedMotion.current ? 0.05 : 0.5;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedArcadePose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedArcadePose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedArcadePose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeExitingArcade();
      }
      return;
    }

    if (state.arcadeMachineState === 'active') {
      keys.current.clear();
      return;
    }

    // Detect Personal Archive Exhibit transition start
    if (state.archiveExhibitState !== prevArchiveState.current) {
      if (
        state.archiveExhibitState === 'entering' ||
        state.archiveExhibitState === 'exiting'
      ) {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevArchiveState.current = state.archiveExhibitState;
    }

    if (
      state.archiveExhibitState === 'entering' &&
      state.activeArchiveExhibitId
    ) {
      const exhibit = ARCHIVE_EXHIBITS_BY_ID[state.activeArchiveExhibitId];
      if (exhibit) {
        const duration = reducedMotion.current ? 0.05 : 0.55;
        seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
        const t =
          seatProgress.current *
          seatProgress.current *
          (3 - 2 * seatProgress.current);
        const targetPos = new THREE.Vector3(...exhibit.cameraPos);
        camera.position.lerpVectors(seatStartPos.current, targetPos, t);
        yaw.current = shortestAngleLerp(
          seatStartYaw.current,
          exhibit.cameraYaw,
          t
        );
        pitch.current = THREE.MathUtils.lerp(
          seatStartPitch.current,
          exhibit.cameraPitch,
          t
        );
        euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
        camera.quaternion.setFromEuler(euler.current);

        if (seatProgress.current >= 1) {
          state.completeEnteringArchive();
        }
        return;
      }
    }

    if (state.archiveExhibitState === 'exiting' && state.savedArchivePose) {
      const duration = reducedMotion.current ? 0.05 : 0.5;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedArchivePose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedArchivePose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedArchivePose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeExitingArchive();
      }
      return;
    }

    if (state.archiveExhibitState === 'active') {
      keys.current.clear();
      return;
    }

    // Detect Communication Tower station transition start
    if (state.towerConsoleState !== prevTowerState.current) {
      if (
        state.towerConsoleState === 'entering' ||
        state.towerConsoleState === 'exiting'
      ) {
        seatProgress.current = 0;
        seatStartPos.current.copy(camera.position);
        seatStartYaw.current = yaw.current;
        seatStartPitch.current = pitch.current;
        keys.current.clear();
      }
      prevTowerState.current = state.towerConsoleState;
    }

    if (
      state.towerConsoleState === 'entering' &&
      state.activeTowerStationId
    ) {
      const station = TOWER_STATIONS_BY_ID[state.activeTowerStationId];
      if (station) {
        const duration = reducedMotion.current ? 0.05 : 0.55;
        seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
        const t =
          seatProgress.current *
          seatProgress.current *
          (3 - 2 * seatProgress.current);
        const targetPos = new THREE.Vector3(...station.cameraPos);
        camera.position.lerpVectors(seatStartPos.current, targetPos, t);
        yaw.current = shortestAngleLerp(
          seatStartYaw.current,
          station.cameraYaw,
          t
        );
        pitch.current = THREE.MathUtils.lerp(
          seatStartPitch.current,
          station.cameraPitch,
          t
        );
        euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
        camera.quaternion.setFromEuler(euler.current);

        if (seatProgress.current >= 1) {
          state.completeEnteringTower();
        }
        return;
      }
    }

    if (state.towerConsoleState === 'exiting' && state.savedTowerPose) {
      const duration = reducedMotion.current ? 0.05 : 0.5;
      seatProgress.current = Math.min(1, seatProgress.current + dt / duration);
      const t =
        seatProgress.current *
        seatProgress.current *
        (3 - 2 * seatProgress.current);
      const targetPos = new THREE.Vector3(...state.savedTowerPose.position);
      camera.position.lerpVectors(seatStartPos.current, targetPos, t);
      yaw.current = shortestAngleLerp(
        seatStartYaw.current,
        state.savedTowerPose.yaw,
        t
      );
      pitch.current = THREE.MathUtils.lerp(
        seatStartPitch.current,
        state.savedTowerPose.pitch,
        t
      );
      euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);

      if (seatProgress.current >= 1) {
        state.completeExitingTower();
      }
      return;
    }

    if (state.towerConsoleState === 'active' || state.quickAccessStation) {
      keys.current.clear();
      return;
    }

    // While scripted Welcome Host intro runs, let WelcomeCamera frame camera undisturbed
    if (state.phase === 'welcome') {
      keys.current.clear();
      return;
    }

    // Handle Campus <-> Interior or Fast Travel transitions
    if (
      state.travelRequest &&
      state.travelRequest.id !== lastTravelId.current
    ) {
      lastTravelId.current = state.travelRequest.id;
      camera.position.set(
        state.travelRequest.position[0],
        state.travelRequest.position[1],
        state.travelRequest.position[2]
      );
      yaw.current = state.travelRequest.yaw;
      pitch.current = 0;
      keys.current.clear();
      state.clearTravelRequest();
    }

    euler.current.set(pitch.current, yaw.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);

    const blocked =
      state.phase !== 'exploring' ||
      state.mapOpen ||
      useQualityStore.getState().settingsOpen ||
      Boolean(state.activeLocationPanel) ||
      Boolean(state.activeExhibitId) ||
      state.travelPhase !== 'idle';

    if (blocked) {
      keys.current.clear();
      return;
    }

    let inputZ = 0;
    let inputX = 0;
    if (keys.current.has('KeyW') || keys.current.has('ArrowUp')) inputZ += 1;
    if (keys.current.has('KeyS') || keys.current.has('ArrowDown')) inputZ -= 1;
    if (keys.current.has('KeyD') || keys.current.has('ArrowRight')) inputX += 1;
    if (keys.current.has('KeyA') || keys.current.has('ArrowLeft')) inputX -= 1;

    const moving = inputZ !== 0 || inputX !== 0;

    if (moving) {
      forwardVec.current.set(0, 0, -1).applyEuler(new THREE.Euler(0, yaw.current, 0));
      rightVec.current.set(1, 0, 0).applyEuler(new THREE.Euler(0, yaw.current, 0));

      moveVec.current
        .set(0, 0, 0)
        .addScaledVector(forwardVec.current, inputZ)
        .addScaledVector(rightVec.current, inputX)
        .normalize();

      const sprinting =
        keys.current.has('ShiftLeft') || keys.current.has('ShiftRight');
      const speed = sprinting ? SPRINT_SPEED : WALK_SPEED;

      const targetX = camera.position.x + moveVec.current.x * speed * dt;
      const targetZ = camera.position.z + moveVec.current.z * speed * dt;

      const [nextX, nextZ] =
        state.sceneArea === 'hangar'
          ? resolveHangarMovement(camera.position.x, camera.position.z, targetX, targetZ)
          : state.sceneArea === 'workstation'
            ? resolveWorkstationMovement(camera.position.x, camera.position.z, targetX, targetZ)
            : state.sceneArea === 'sysdesign'
              ? resolveLabMovement(camera.position.x, camera.position.z, targetX, targetZ)
              : state.sceneArea === 'backend'
                ? resolveBackendMovement(camera.position.x, camera.position.z, targetX, targetZ)
                : state.sceneArea === 'arcade'
                  ? resolveArcadeMovement(camera.position.x, camera.position.z, targetX, targetZ)
                  : state.sceneArea === 'archive'
                    ? resolveArchiveMovement(camera.position.x, camera.position.z, targetX, targetZ)
                    : state.sceneArea === 'tower'
                      ? resolveTowerMovement(camera.position.x, camera.position.z, targetX, targetZ)
                      : resolveWorldMovement(camera.position.x, camera.position.z, targetX, targetZ);

      camera.position.x = nextX;
      camera.position.z = nextZ;

      const baseGroundY =
        state.sceneArea === 'campus'
          ? getGroundHeightAt(nextX, nextZ)
          : state.sceneArea === 'tower'
            ? getTowerGroundHeightAt(nextX, nextZ)
            : 0;

      if (!reducedMotion.current) {
        walkPhase.current += dt * (sprinting ? 11 : 7.5);
        const bob = Math.sin(walkPhase.current) * 0.045;
        camera.position.y = THREE.MathUtils.lerp(
          camera.position.y,
          baseGroundY + PLAYER_EYE_HEIGHT + bob,
          Math.min(1, dt * 14)
        );
      } else {
        camera.position.y = baseGroundY + PLAYER_EYE_HEIGHT;
      }
    } else {
      const baseGroundY =
        state.sceneArea === 'campus'
          ? getGroundHeightAt(camera.position.x, camera.position.z)
          : state.sceneArea === 'tower'
            ? getTowerGroundHeightAt(camera.position.x, camera.position.z)
            : 0;
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        baseGroundY + PLAYER_EYE_HEIGHT,
        dt * 10
      );
    }

    uiSyncTimer.current += dt;
    if (uiSyncTimer.current >= 0.08) {
      uiSyncTimer.current = 0;
      state.setPlayerTransform(
        [camera.position.x, camera.position.y, camera.position.z],
        yaw.current
      );
    }
  });

  return null;
}
