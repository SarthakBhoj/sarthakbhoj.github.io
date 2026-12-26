import { create } from 'zustand';
import {
  LOCATIONS_BY_ID,
  PLAYER_EYE_HEIGHT,
  type LocationId,
} from '../data/locations';
import type { HangarProjectId } from '../data/hangarProjects';
import type { ConceptPlinthId } from '../destinations/SystemDesignLab/LabCollisions';
import type { BackendStationId } from '../destinations/BackendCore/BackendCollisions';
import type { ArcadeStationId } from '../destinations/ArcadeSector/ArcadeCollisions';
import type { TowerStationId } from '../destinations/CommunicationTower/TowerCollisions';
import { loadWorldProgress, saveWorldProgress } from './DiscoverySystem';
import { ensureDestinationAssets } from './AssetManager';
import { worldAudio } from './AudioEngine';
import { useStreamingStore } from '../streaming/useStreamingStore';

export interface TravelRequest {
  id: number;
  targetId:
    | LocationId
    | 'hangar-interior'
    | 'workstation-interior'
    | 'sysdesign-interior'
    | 'backend-interior'
    | 'arcade-interior'
    | 'archive-interior'
    | 'tower-interior';
  position: [number, number, number];
  yaw: number;
}

export interface DiscoveryToast {
  id: number;
  locationId: LocationId;
  code: string;
  name: string;
  subtitle: string;
}

export type SeatedState = 'standing' | 'sitting' | 'seated' | 'leaving';
export type LabConsoleState = 'exploring' | 'entering' | 'active' | 'exiting';
export type BackendConsoleState = 'exploring' | 'entering' | 'active' | 'exiting';
export type ArcadeMachineState = 'exploring' | 'entering' | 'active' | 'exiting';
export type ArchiveExhibitState = 'exploring' | 'entering' | 'active' | 'exiting';
export type TowerConsoleState = 'exploring' | 'entering' | 'active' | 'exiting';
export type WelcomeStage =
  | 'IDLE'
  | 'WORLD_LOADING'
  | 'INTRO_WORLD_REVEAL'
  | 'HOST_ENTRANCE'
  | 'HOST_GREETING'
  | 'DESTINATION_INTRODUCTION'
  | 'CONTROL_HANDOVER'
  | 'FIRST_PERSON_EXPLORATION';

const WELCOME_STORAGE_KEY = 'sarthak_os_welcome_seen_v1';

function loadWelcomeCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(WELCOME_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveWelcomeCompleted(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WELCOME_STORAGE_KEY, '1');
  } catch {
    // ignore storage quota
  }
}

const initialWelcomeDone = loadWelcomeCompleted();

export interface SavedStandPose {
  position: [number, number, number];
  yaw: number;
  pitch: number;
}

const initialProgress = loadWorldProgress();

interface WorldStore {
  viewMode: 'world' | 'atelier';
  sceneArea: 'campus' | 'hangar' | 'workstation' | 'sysdesign' | 'backend' | 'arcade' | 'archive' | 'tower';
  phase: 'intro' | 'welcome' | 'exploring';
  hasCompletedWelcome: boolean;
  welcomeStage: WelcomeStage;
  welcomeBeatIndex: number;
  welcomeHighlightedLocations: LocationId[];
  pointerLocked: boolean;
  mapOpen: boolean;
  activeLocationPanel: LocationId | null;
  activeExhibitId: HangarProjectId | null;
  nearbyExhibitId: HangarProjectId | null;
  hangarExitNearby: boolean;

  nearWorkstationChair: boolean;
  workstationExitNearby: boolean;
  seatedState: SeatedState;
  savedStandPose: SavedStandPose | null;

  nearLabConsole: boolean;
  nearbyConceptPlinth: ConceptPlinthId | null;
  labExitNearby: boolean;
  labConsoleState: LabConsoleState;
  savedLabPose: SavedStandPose | null;
  requestedConceptId: string | null;

  nearbyBackendStation: BackendStationId | null;
  backendExitNearby: boolean;
  backendConsoleState: BackendConsoleState;
  activeBackendStationId: BackendStationId | null;
  savedBackendPose: SavedStandPose | null;

  nearbyArcadeStation: ArcadeStationId | null;
  arcadeExitNearby: boolean;
  arcadeMachineState: ArcadeMachineState;
  activeArcadeStationId: ArcadeStationId | null;
  savedArcadePose: SavedStandPose | null;

  nearbyArchiveExhibitId: string | null;
  nearbyTimelineStageId: string | null;
  archiveExitNearby: boolean;
  archiveExhibitState: ArchiveExhibitState;
  activeArchiveExhibitId: string | null;
  activeTimelineStageId: string | null;
  savedArchivePose: SavedStandPose | null;

  nearbyTowerStationId: TowerStationId | null;
  towerExitNearby: boolean;
  towerConsoleState: TowerConsoleState;
  activeTowerStationId: TowerStationId | null;
  savedTowerPose: SavedStandPose | null;
  hasSeenTowerArrival: boolean;
  showTowerArrivalBanner: boolean;
  quickAccessStation: TowerStationId | null;

  directAccessMode: boolean;
  muted: boolean;

  currentLocationId: LocationId;
  nearbyLocationId: LocationId | null;
  discoveredLocations: LocationId[];
  lastVisitedLocation: LocationId;

  playerPosition: [number, number, number];
  playerYaw: number;

  travelPhase: 'idle' | 'fading-out' | 'fading-in';
  travelTargetName: string | null;
  travelRequest: TravelRequest | null;

  discoveryToast: DiscoveryToast | null;

  setViewMode: (mode: 'world' | 'atelier') => void;
  enterWorld: (skipIntro?: boolean) => void;
  setWelcomeStage: (stage: WelcomeStage) => void;
  setWelcomeBeatIndex: (idx: number) => void;
  setWelcomeHighlightedLocations: (ids: LocationId[]) => void;
  advanceWelcomeBeat: () => void;
  completeWelcomeHandover: () => void;
  skipWelcomeIntro: () => void;
  replayWelcome: () => void;
  setPointerLocked: (locked: boolean) => void;
  setMapOpen: (open: boolean) => void;
  toggleMap: () => void;
  openLocationPanel: (id: LocationId | null) => void;
  openExhibit: (id: HangarProjectId | null) => void;
  setNearbyExhibit: (id: HangarProjectId | null) => void;
  setHangarExitNearby: (near: boolean) => void;
  enterHangar: () => void;
  exitHangar: () => void;

  setNearWorkstationChair: (near: boolean) => void;
  setWorkstationExitNearby: (near: boolean) => void;
  enterWorkstation: () => void;
  exitWorkstation: () => void;
  sitAtWorkstation: (pose: SavedStandPose) => void;
  completeSitting: () => void;
  leaveWorkstation: () => void;
  completeLeaving: () => void;

  setNearLabConsole: (near: boolean) => void;
  setNearbyConceptPlinth: (id: ConceptPlinthId | null) => void;
  setLabExitNearby: (near: boolean) => void;
  enterSysDesignLab: () => void;
  exitSysDesignLab: () => void;
  activateLabConsole: (pose: SavedStandPose, conceptId?: string | null) => void;
  completeEnteringLab: () => void;
  exitLabConsole: () => void;
  completeExitingLab: () => void;

  setNearbyBackendStation: (id: BackendStationId | null) => void;
  setBackendExitNearby: (near: boolean) => void;
  enterBackendCore: () => void;
  exitBackendCore: () => void;
  activateBackendStation: (stationId: BackendStationId, pose: SavedStandPose) => void;
  completeEnteringBackend: () => void;
  exitBackendConsole: () => void;
  completeExitingBackend: () => void;

  setNearbyArcadeStation: (id: ArcadeStationId | null) => void;
  setArcadeExitNearby: (near: boolean) => void;
  enterArcadeSector: () => void;
  exitArcadeSector: () => void;
  activateArcadeStation: (stationId: ArcadeStationId, pose: SavedStandPose) => void;
  completeEnteringArcade: () => void;
  exitArcadeMachine: () => void;
  completeExitingArcade: () => void;

  setNearbyArchiveExhibit: (id: string | null) => void;
  setNearbyTimelineStage: (id: string | null) => void;
  setArchiveExitNearby: (near: boolean) => void;
  enterPersonalArchive: () => void;
  exitPersonalArchive: () => void;
  activateArchiveExhibit: (exhibitId: string, pose: SavedStandPose, stageId?: string | null) => void;
  completeEnteringArchive: () => void;
  exitArchiveExhibit: () => void;
  completeExitingArchive: () => void;
  jumpFromArchive: (id: LocationId) => void;

  setNearbyTowerStation: (id: TowerStationId | null) => void;
  setTowerExitNearby: (near: boolean) => void;
  enterCommunicationTower: () => void;
  exitCommunicationTower: () => void;
  activateTowerStation: (stationId: TowerStationId, pose: SavedStandPose) => void;
  completeEnteringTower: () => void;
  exitTowerConsole: () => void;
  completeExitingTower: () => void;
  dismissTowerArrival: () => void;
  openQuickAccessStation: (stationId: TowerStationId | null) => void;
  jumpFromTower: (id: LocationId) => void;

  toggleDirectAccess: () => void;
  toggleMuted: () => void;
  setPlayerTransform: (pos: [number, number, number], yaw: number) => void;
  setNearbyLocation: (id: LocationId | null) => void;
  setCurrentLocation: (id: LocationId) => void;
  discoverLocation: (id: LocationId) => void;
  dismissDiscoveryToast: () => void;
  fastTravelTo: (id: LocationId, forceDirect?: boolean) => void;
  clearTravelRequest: () => void;
}

let toastSeq = 1;
let travelSeq = 1;

export const useWorldStore = create<WorldStore>((set, get) => ({
  viewMode: 'world',
  sceneArea: 'campus',
  phase: initialWelcomeDone ? 'intro' : 'welcome',
  hasCompletedWelcome: initialWelcomeDone,
  welcomeStage: initialWelcomeDone ? 'IDLE' : 'INTRO_WORLD_REVEAL',
  welcomeBeatIndex: 0,
  welcomeHighlightedLocations: [],
  pointerLocked: false,
  mapOpen: false,
  activeLocationPanel: null,
  activeExhibitId: null,
  nearbyExhibitId: null,
  hangarExitNearby: false,

  nearWorkstationChair: false,
  workstationExitNearby: false,
  seatedState: 'standing',
  savedStandPose: null,

  nearLabConsole: false,
  nearbyConceptPlinth: null,
  labExitNearby: false,
  labConsoleState: 'exploring',
  savedLabPose: null,
  requestedConceptId: null,

  nearbyBackendStation: null,
  backendExitNearby: false,
  backendConsoleState: 'exploring',
  activeBackendStationId: null,
  savedBackendPose: null,

  nearbyArcadeStation: null,
  arcadeExitNearby: false,
  arcadeMachineState: 'exploring',
  activeArcadeStationId: null,
  savedArcadePose: null,

  nearbyArchiveExhibitId: null,
  nearbyTimelineStageId: null,
  archiveExitNearby: false,
  archiveExhibitState: 'exploring',
  activeArchiveExhibitId: null,
  activeTimelineStageId: null,
  savedArchivePose: null,

  nearbyTowerStationId: null,
  towerExitNearby: false,
  towerConsoleState: 'exploring',
  activeTowerStationId: null,
  savedTowerPose: null,
  hasSeenTowerArrival: false,
  showTowerArrivalBanner: false,
  quickAccessStation: null,

  directAccessMode: false,
  muted: false,

  currentLocationId: 'central-hub',
  nearbyLocationId: null,
  discoveredLocations: initialProgress.discoveredLocations,
  lastVisitedLocation: initialProgress.lastVisitedLocation,

  playerPosition: [0, PLAYER_EYE_HEIGHT, 11.5],
  playerYaw: 0,

  travelPhase: 'idle',
  travelTargetName: null,
  travelRequest: null,

  discoveryToast: null,

  setViewMode: (mode) => {
    if (mode === 'atelier' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({
      viewMode: mode,
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      seatedState: get().seatedState === 'seated' ? 'standing' : get().seatedState,
      labConsoleState:
        get().labConsoleState === 'active' ? 'exploring' : get().labConsoleState,
      backendConsoleState:
        get().backendConsoleState === 'active' ? 'exploring' : get().backendConsoleState,
      arcadeMachineState:
        get().arcadeMachineState === 'active' ? 'exploring' : get().arcadeMachineState,
      archiveExhibitState:
        get().archiveExhibitState === 'active' ? 'exploring' : get().archiveExhibitState,
      towerConsoleState:
        get().towerConsoleState === 'active' ? 'exploring' : get().towerConsoleState,
      quickAccessStation: null,
    });
  },

  enterWorld: (skipIntro = false) => {
    worldAudio.unlock();
    worldAudio.playInteract();
    if (!get().hasCompletedWelcome && !skipIntro) {
      set({
        phase: 'welcome',
        welcomeStage: 'INTRO_WORLD_REVEAL',
        welcomeBeatIndex: 0,
        welcomeHighlightedLocations: [],
      });
      return;
    }
    set({
      phase: 'exploring',
      welcomeStage: 'FIRST_PERSON_EXPLORATION',
      welcomeHighlightedLocations: [],
    });
  },

  setWelcomeStage: (welcomeStage) => set({ welcomeStage }),

  setWelcomeBeatIndex: (welcomeBeatIndex) => set({ welcomeBeatIndex }),

  setWelcomeHighlightedLocations: (welcomeHighlightedLocations) =>
    set({ welcomeHighlightedLocations }),

  advanceWelcomeBeat: () => {
    const next = get().welcomeBeatIndex + 1;
    if (next <= 2) {
      set({ welcomeBeatIndex: next, welcomeStage: 'HOST_GREETING' });
    } else if (next <= 4) {
      set({ welcomeBeatIndex: next, welcomeStage: 'DESTINATION_INTRODUCTION' });
    } else {
      set({ welcomeBeatIndex: 5, welcomeStage: 'CONTROL_HANDOVER' });
    }
  },

  completeWelcomeHandover: () => {
    saveWelcomeCompleted();
    worldAudio.unlock();
    worldAudio.playInteract();
    const hub = LOCATIONS_BY_ID['central-hub'];
    const reqId = travelSeq++;
    set({
      hasCompletedWelcome: true,
      phase: 'exploring',
      welcomeStage: 'FIRST_PERSON_EXPLORATION',
      welcomeHighlightedLocations: [],
      sceneArea: 'campus',
      currentLocationId: 'central-hub',
      travelRequest: {
        id: reqId,
        targetId: 'central-hub',
        position: hub.spawnPoint,
        yaw: hub.spawnYaw,
      },
      playerPosition: hub.spawnPoint,
      playerYaw: hub.spawnYaw,
    });
  },

  skipWelcomeIntro: () => {
    get().completeWelcomeHandover();
  },

  replayWelcome: () => {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    useStreamingStore
      .getState()
      .prepareRegionForPoint(
        0,
        11.5,
        typeof performance !== 'undefined' ? performance.now() : Date.now()
      );
    set({
      viewMode: 'world',
      sceneArea: 'campus',
      phase: 'welcome',
      welcomeStage: 'INTRO_WORLD_REVEAL',
      welcomeBeatIndex: 0,
      welcomeHighlightedLocations: [],
      currentLocationId: 'central-hub',
      nearbyLocationId: null,
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      seatedState: 'standing',
      savedStandPose: null,
      labConsoleState: 'exploring',
      savedLabPose: null,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      savedArchivePose: null,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
    });
  },

  setPointerLocked: (locked) => set({ pointerLocked: locked }),

  setMapOpen: (open) => {
    if (
      get().seatedState !== 'standing' ||
      get().labConsoleState !== 'exploring' ||
      get().backendConsoleState !== 'exploring' ||
      get().arcadeMachineState !== 'exploring' ||
      get().archiveExhibitState !== 'exploring' ||
      get().towerConsoleState !== 'exploring' ||
      Boolean(get().quickAccessStation)
    ) {
      return;
    }
    if (open && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({
      mapOpen: open,
      activeLocationPanel: open ? null : get().activeLocationPanel,
      activeExhibitId: open ? null : get().activeExhibitId,
    });
  },

  toggleMap: () => {
    if (
      get().seatedState !== 'standing' ||
      get().labConsoleState !== 'exploring' ||
      get().backendConsoleState !== 'exploring' ||
      get().arcadeMachineState !== 'exploring' ||
      get().archiveExhibitState !== 'exploring' ||
      get().towerConsoleState !== 'exploring' ||
      Boolean(get().quickAccessStation)
    ) {
      return;
    }
    const next = !get().mapOpen;
    if (next && document.pointerLockElement) {
      document.exitPointerLock();
    }
    set({
      mapOpen: next,
      activeLocationPanel: next ? null : get().activeLocationPanel,
      activeExhibitId: next ? null : get().activeExhibitId,
    });
  },

  openLocationPanel: (id) => {
    if (id === 'project-hangar') {
      get().enterHangar();
      return;
    }
    if (id === 'backend-core') {
      get().enterBackendCore();
      return;
    }
    if (id === 'dsa-workstation') {
      get().enterWorkstation();
      return;
    }
    if (id === 'system-design-lab') {
      get().enterSysDesignLab();
      return;
    }
    if (id === 'arcade-sector') {
      get().enterArcadeSector();
      return;
    }
    if (id === 'personal-archive') {
      get().enterPersonalArchive();
      return;
    }
    if (id === 'communication-tower') {
      get().enterCommunicationTower();
      return;
    }
    if (id && document.pointerLockElement) {
      document.exitPointerLock();
    }
    if (id) {
      worldAudio.playInteract();
      get().discoverLocation(id);
    }
    set({ activeLocationPanel: id, mapOpen: false });
  },

  openExhibit: (id) => {
    if (id && document.pointerLockElement) {
      document.exitPointerLock();
    }
    if (id) {
      worldAudio.unlock();
      worldAudio.playInteract();
    }
    set({ activeExhibitId: id, mapOpen: false });
  },

  setNearbyExhibit: (id) => set({ nearbyExhibitId: id }),

  setHangarExitNearby: (near) => set({ hangarExitNearby: near }),

  enterHangar: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'hangar') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('project-hangar');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearWorkstationChair: false,
      workstationExitNearby: false,
      seatedState: 'standing',
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: '01 — PROJECT HANGAR EXHIBITION',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 19.5];
      set({
        sceneArea: 'hangar',
        currentLocationId: 'project-hangar',
        nearbyExhibitId: null,
        hangarExitNearby: false,
        travelRequest: {
          id: reqId,
          targetId: 'hangar-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitHangar: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'hangar') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const hangarLoc = LOCATIONS_BY_ID['project-hangar'];

    set({
      mapOpen: false,
      activeExhibitId: null,
      nearbyExhibitId: null,
      hangarExitNearby: false,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'project-hangar',
        travelRequest: {
          id: reqId,
          targetId: 'project-hangar',
          position: hangarLoc.spawnPoint,
          yaw: hangarLoc.spawnYaw,
        },
        playerPosition: hangarLoc.spawnPoint,
        playerYaw: hangarLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  setNearWorkstationChair: (near) => set({ nearWorkstationChair: near }),

  setWorkstationExitNearby: (near) => set({ workstationExitNearby: near }),

  enterWorkstation: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'workstation') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('dsa-workstation');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearWorkstationChair: false,
      workstationExitNearby: false,
      seatedState: 'standing',
      savedStandPose: null,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      labExitNearby: false,
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: '03 — DSA WORKSTATION LAB',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 4.3];
      set({
        sceneArea: 'workstation',
        currentLocationId: 'dsa-workstation',
        travelRequest: {
          id: reqId,
          targetId: 'workstation-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitWorkstation: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'workstation') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const wsLoc = LOCATIONS_BY_ID['dsa-workstation'];

    set({
      mapOpen: false,
      nearWorkstationChair: false,
      workstationExitNearby: false,
      seatedState: 'standing',
      savedStandPose: null,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      labExitNearby: false,
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'dsa-workstation',
        travelRequest: {
          id: reqId,
          targetId: 'dsa-workstation',
          position: wsLoc.spawnPoint,
          yaw: wsLoc.spawnYaw,
        },
        playerPosition: wsLoc.spawnPoint,
        playerYaw: wsLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  sitAtWorkstation: (pose) => {
    const state = get();
    if (state.seatedState !== 'standing') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      seatedState: 'sitting',
      savedStandPose: pose,
      nearWorkstationChair: false,
      mapOpen: false,
    });
  },

  completeSitting: () => {
    if (get().seatedState !== 'sitting') return;
    set({ seatedState: 'seated' });
  },

  leaveWorkstation: () => {
    const state = get();
    if (state.seatedState !== 'seated') return;
    worldAudio.playInteract();
    set({ seatedState: 'leaving' });
  },

  completeLeaving: () => {
    if (get().seatedState !== 'leaving') return;
    set({ seatedState: 'standing', savedStandPose: null });
  },

  setNearLabConsole: (near) => set({ nearLabConsole: near }),

  setNearbyConceptPlinth: (id) => set({ nearbyConceptPlinth: id }),

  setLabExitNearby: (near) => set({ labExitNearby: near }),

  enterSysDesignLab: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'sysdesign') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('system-design-lab');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      labExitNearby: false,
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: '04 — SYSTEM DESIGN LAB',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 7.4];
      set({
        sceneArea: 'sysdesign',
        currentLocationId: 'system-design-lab',
        travelRequest: {
          id: reqId,
          targetId: 'sysdesign-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitSysDesignLab: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'sysdesign') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const labLoc = LOCATIONS_BY_ID['system-design-lab'];

    set({
      mapOpen: false,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      labExitNearby: false,
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'system-design-lab',
        travelRequest: {
          id: reqId,
          targetId: 'system-design-lab',
          position: labLoc.spawnPoint,
          yaw: labLoc.spawnYaw,
        },
        playerPosition: labLoc.spawnPoint,
        playerYaw: labLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  activateLabConsole: (pose, conceptId = null) => {
    const state = get();
    if (state.labConsoleState !== 'exploring') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      labConsoleState: 'entering',
      savedLabPose: pose,
      requestedConceptId: conceptId,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      mapOpen: false,
    });
  },

  completeEnteringLab: () => {
    if (get().labConsoleState !== 'entering') return;
    set({ labConsoleState: 'active' });
  },

  exitLabConsole: () => {
    const state = get();
    if (state.labConsoleState !== 'active') return;
    worldAudio.playInteract();
    set({ labConsoleState: 'exiting' });
  },

  completeExitingLab: () => {
    if (get().labConsoleState !== 'exiting') return;
    set({
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
    });
  },

  setNearbyBackendStation: (id) => set({ nearbyBackendStation: id }),

  setBackendExitNearby: (near) => set({ backendExitNearby: near }),

  enterBackendCore: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'backend') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('backend-core');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: '02 — BACKEND CORE // SPRING BOOT REACTOR',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 8.6];
      set({
        sceneArea: 'backend',
        currentLocationId: 'backend-core',
        travelRequest: {
          id: reqId,
          targetId: 'backend-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitBackendCore: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'backend') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const beLoc = LOCATIONS_BY_ID['backend-core'];

    set({
      mapOpen: false,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'backend-core',
        travelRequest: {
          id: reqId,
          targetId: 'backend-core',
          position: beLoc.spawnPoint,
          yaw: beLoc.spawnYaw,
        },
        playerPosition: beLoc.spawnPoint,
        playerYaw: beLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  activateBackendStation: (stationId, pose) => {
    const state = get();
    if (state.backendConsoleState !== 'exploring') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      backendConsoleState: 'entering',
      activeBackendStationId: stationId,
      savedBackendPose: pose,
      nearbyBackendStation: null,
      mapOpen: false,
    });
  },

  completeEnteringBackend: () => {
    if (get().backendConsoleState !== 'entering') return;
    set({ backendConsoleState: 'active' });
  },

  exitBackendConsole: () => {
    const state = get();
    if (state.backendConsoleState !== 'active') return;
    worldAudio.playInteract();
    set({ backendConsoleState: 'exiting' });
  },

  completeExitingBackend: () => {
    if (get().backendConsoleState !== 'exiting') return;
    set({
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
    });
  },

  setNearbyArcadeStation: (id) => set({ nearbyArcadeStation: id }),

  setArcadeExitNearby: (near) => set({ arcadeExitNearby: near }),

  enterArcadeSector: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'arcade') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('arcade-sector');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: '05 — SARTHAK ARCADE // DEBUG · PLAY · COMPETE',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 6.8];
      set({
        sceneArea: 'arcade',
        currentLocationId: 'arcade-sector',
        travelRequest: {
          id: reqId,
          targetId: 'arcade-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitArcadeSector: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'arcade') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const arcLoc = LOCATIONS_BY_ID['arcade-sector'];

    set({
      mapOpen: false,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'arcade-sector',
        travelRequest: {
          id: reqId,
          targetId: 'arcade-sector',
          position: arcLoc.spawnPoint,
          yaw: arcLoc.spawnYaw,
        },
        playerPosition: arcLoc.spawnPoint,
        playerYaw: arcLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  activateArcadeStation: (stationId, pose) => {
    const state = get();
    if (state.arcadeMachineState !== 'exploring') return;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      arcadeMachineState: 'entering',
      activeArcadeStationId: stationId,
      savedArcadePose: pose,
      nearbyArcadeStation: null,
      mapOpen: false,
    });
  },

  completeEnteringArcade: () => {
    if (get().arcadeMachineState !== 'entering') return;
    set({ arcadeMachineState: 'active' });
  },

  exitArcadeMachine: () => {
    const state = get();
    if (state.arcadeMachineState !== 'active') return;
    worldAudio.playInteract();
    set({ arcadeMachineState: 'exiting' });
  },

  completeExitingArcade: () => {
    if (get().arcadeMachineState !== 'exiting') return;
    set({
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
    });
  },

  setNearbyArchiveExhibit: (id) => set({ nearbyArchiveExhibitId: id }),

  setNearbyTimelineStage: (id) => set({ nearbyTimelineStageId: id }),

  setArchiveExitNearby: (near) => set({ archiveExitNearby: near }),

  enterPersonalArchive: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'archive') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('personal-archive');

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearbyArchiveExhibitId: null,
      nearbyTimelineStageId: null,
      archiveExitNearby: false,
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      activeTimelineStageId: null,
      savedArchivePose: null,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
      travelPhase: 'fading-out',
      travelTargetName: '06 — THE PERSONAL ARCHIVE // MUSEUM',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 10.6];
      set({
        sceneArea: 'archive',
        currentLocationId: 'personal-archive',
        travelRequest: {
          id: reqId,
          targetId: 'archive-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitPersonalArchive: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'archive') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const archLoc = LOCATIONS_BY_ID['personal-archive'];

    set({
      mapOpen: false,
      nearbyArchiveExhibitId: null,
      nearbyTimelineStageId: null,
      archiveExitNearby: false,
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      activeTimelineStageId: null,
      savedArchivePose: null,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO ENGINEERING CAMPUS',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'personal-archive',
        travelRequest: {
          id: reqId,
          targetId: 'personal-archive',
          position: archLoc.spawnPoint,
          yaw: archLoc.spawnYaw,
        },
        playerPosition: archLoc.spawnPoint,
        playerYaw: archLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  activateArchiveExhibit: (exhibitId, pose, stageId = null) => {
    const state = get();
    if (state.archiveExhibitState !== 'exploring') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      archiveExhibitState: 'entering',
      activeArchiveExhibitId: exhibitId,
      activeTimelineStageId: stageId,
      savedArchivePose: pose,
      nearbyArchiveExhibitId: null,
      mapOpen: false,
    });
  },

  completeEnteringArchive: () => {
    if (get().archiveExhibitState !== 'entering') return;
    set({ archiveExhibitState: 'active' });
  },

  exitArchiveExhibit: () => {
    const state = get();
    if (state.archiveExhibitState !== 'active') return;
    worldAudio.playInteract();
    set({ archiveExhibitState: 'exiting' });
  },

  completeExitingArchive: () => {
    if (get().archiveExhibitState !== 'exiting') return;
    set({
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      activeTimelineStageId: null,
      savedArchivePose: null,
    });
  },

  jumpFromArchive: (id) => {
    const state = get();
    if (state.travelPhase !== 'idle') return;
    set({
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      activeTimelineStageId: null,
      savedArchivePose: null,
      nearbyArchiveExhibitId: null,
      nearbyTimelineStageId: null,
      archiveExitNearby: false,
    });
    if (id === 'project-hangar') {
      get().enterHangar();
    } else if (id === 'backend-core') {
      get().enterBackendCore();
    } else if (id === 'dsa-workstation') {
      get().enterWorkstation();
    } else if (id === 'system-design-lab') {
      get().enterSysDesignLab();
    } else if (id === 'arcade-sector') {
      get().enterArcadeSector();
    } else if (id === 'communication-tower') {
      get().enterCommunicationTower();
    } else {
      get().fastTravelTo(id, true);
    }
  },

  setNearbyTowerStation: (id) => set({ nearbyTowerStationId: id }),

  setTowerExitNearby: (near) => set({ towerExitNearby: near }),

  enterCommunicationTower: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea === 'tower') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playTravel();
    state.discoverLocation('communication-tower');

    const firstArrival = !state.hasSeenTowerArrival;

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyLocationId: null,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      quickAccessStation: null,
      hasSeenTowerArrival: true,
      showTowerArrivalBanner: firstArrival,
      travelPhase: 'fading-out',
      travelTargetName: '07 — COMMUNICATION TOWER // CONTROL & OVERLOOK',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const spawn: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 9.6];
      set({
        sceneArea: 'tower',
        currentLocationId: 'communication-tower',
        travelRequest: {
          id: reqId,
          targetId: 'tower-interior',
          position: spawn,
          yaw: 0,
        },
        playerPosition: spawn,
        playerYaw: 0,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  exitCommunicationTower: () => {
    const state = get();
    if (state.travelPhase !== 'idle' || state.sceneArea !== 'tower') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.playTravel();
    const towerLoc = LOCATIONS_BY_ID['communication-tower'];

    set({
      mapOpen: false,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
      travelPhase: 'fading-out',
      travelTargetName: 'RETURNING TO COMMUNICATION RIDGE',
    });

    window.setTimeout(() => {
      const reqId = travelSeq++;
      set({
        sceneArea: 'campus',
        currentLocationId: 'communication-tower',
        travelRequest: {
          id: reqId,
          targetId: 'communication-tower',
          position: towerLoc.spawnPoint,
          yaw: towerLoc.spawnYaw,
        },
        playerPosition: towerLoc.spawnPoint,
        playerYaw: towerLoc.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 340);
    }, 260);
  },

  activateTowerStation: (stationId, pose) => {
    const state = get();
    if (state.towerConsoleState !== 'exploring') return;
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    worldAudio.unlock();
    worldAudio.playInteract();
    set({
      towerConsoleState: 'entering',
      activeTowerStationId: stationId,
      savedTowerPose: pose,
      nearbyTowerStationId: null,
      showTowerArrivalBanner: false,
      mapOpen: false,
    });
  },

  completeEnteringTower: () => {
    if (get().towerConsoleState !== 'entering') return;
    set({ towerConsoleState: 'active' });
  },

  exitTowerConsole: () => {
    const state = get();
    if (state.towerConsoleState !== 'active') return;
    worldAudio.playInteract();
    set({ towerConsoleState: 'exiting' });
  },

  completeExitingTower: () => {
    if (get().towerConsoleState !== 'exiting') return;
    set({
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
    });
  },

  dismissTowerArrival: () => set({ showTowerArrivalBanner: false }),

  openQuickAccessStation: (stationId) => {
    if (stationId && typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    if (stationId) {
      worldAudio.unlock();
      worldAudio.playInteract();
    }
    set({
      quickAccessStation: stationId,
      mapOpen: false,
      activeLocationPanel: null,
    });
  },

  jumpFromTower: (id) => {
    const state = get();
    if (state.travelPhase !== 'idle') return;
    set({
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
    });
    if (id === 'project-hangar') {
      get().enterHangar();
    } else if (id === 'backend-core') {
      get().enterBackendCore();
    } else if (id === 'dsa-workstation') {
      get().enterWorkstation();
    } else if (id === 'system-design-lab') {
      get().enterSysDesignLab();
    } else if (id === 'arcade-sector') {
      get().enterArcadeSector();
    } else if (id === 'personal-archive') {
      get().enterPersonalArchive();
    } else {
      get().fastTravelTo(id, true);
    }
  },

  toggleDirectAccess: () =>
    set((s) => ({ directAccessMode: !s.directAccessMode })),

  toggleMuted: () => {
    const next = !get().muted;
    worldAudio.setMuted(next);
    set({ muted: next });
  },

  setPlayerTransform: (pos, yaw) =>
    set({ playerPosition: pos, playerYaw: yaw }),

  setNearbyLocation: (id) => set({ nearbyLocationId: id }),

  setCurrentLocation: (id) => {
    if (get().currentLocationId === id) return;
    set({ currentLocationId: id, lastVisitedLocation: id });
    saveWorldProgress({
      discoveredLocations: get().discoveredLocations,
      lastVisitedLocation: id,
    });
  },

  discoverLocation: (id) => {
    const state = get();
    if (state.discoveredLocations.includes(id)) return;
    const loc = LOCATIONS_BY_ID[id];
    const updated = [...state.discoveredLocations, id];
    saveWorldProgress({
      discoveredLocations: updated,
      lastVisitedLocation: id,
    });
    worldAudio.playDiscover();
    const tid = toastSeq++;
    set({
      discoveredLocations: updated,
      lastVisitedLocation: id,
      discoveryToast: {
        id: tid,
        locationId: id,
        code: loc.code,
        name: loc.name,
        subtitle: 'Fast travel unlocked',
      },
    });
    window.setTimeout(() => {
      if (get().discoveryToast?.id === tid) {
        set({ discoveryToast: null });
      }
    }, 3800);
  },

  dismissDiscoveryToast: () => set({ discoveryToast: null }),

  fastTravelTo: (id, forceDirect = false) => {
    const state = get();
    if (
      state.travelPhase !== 'idle' ||
      state.seatedState !== 'standing' ||
      state.labConsoleState !== 'exploring' ||
      state.backendConsoleState !== 'exploring' ||
      state.arcadeMachineState !== 'exploring' ||
      state.archiveExhibitState !== 'exploring' ||
      state.towerConsoleState !== 'exploring' ||
      Boolean(state.quickAccessStation)
    ) {
      return;
    }
    const isAllowed =
      forceDirect ||
      state.directAccessMode ||
      id === 'central-hub' ||
      state.discoveredLocations.includes(id);
    if (!isAllowed) return;

    const target = LOCATIONS_BY_ID[id];
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }

    worldAudio.unlock();
    worldAudio.playTravel();

    set({
      mapOpen: false,
      activeLocationPanel: null,
      activeExhibitId: null,
      nearbyExhibitId: null,
      hangarExitNearby: false,
      nearWorkstationChair: false,
      workstationExitNearby: false,
      seatedState: 'standing',
      savedStandPose: null,
      nearLabConsole: false,
      nearbyConceptPlinth: null,
      labExitNearby: false,
      labConsoleState: 'exploring',
      savedLabPose: null,
      requestedConceptId: null,
      nearbyBackendStation: null,
      backendExitNearby: false,
      backendConsoleState: 'exploring',
      activeBackendStationId: null,
      savedBackendPose: null,
      nearbyArcadeStation: null,
      arcadeExitNearby: false,
      arcadeMachineState: 'exploring',
      activeArcadeStationId: null,
      savedArcadePose: null,
      nearbyArchiveExhibitId: null,
      nearbyTimelineStageId: null,
      archiveExitNearby: false,
      archiveExhibitState: 'exploring',
      activeArchiveExhibitId: null,
      activeTimelineStageId: null,
      savedArchivePose: null,
      nearbyTowerStationId: null,
      towerExitNearby: false,
      towerConsoleState: 'exploring',
      activeTowerStationId: null,
      savedTowerPose: null,
      showTowerArrivalBanner: false,
      quickAccessStation: null,
      travelPhase: 'fading-out',
      travelTargetName: `${target.code} — ${target.name}`,
    });

    void ensureDestinationAssets(id);
    useStreamingStore
      .getState()
      .prepareRegionForPoint(
        target.spawnPoint[0],
        target.spawnPoint[2],
        typeof performance !== 'undefined' ? performance.now() : Date.now()
      );

    window.setTimeout(() => {
      const reqId = travelSeq++;
      const current = get();
      if (!current.discoveredLocations.includes(id)) {
        const nextDisc = [...current.discoveredLocations, id];
        saveWorldProgress({
          discoveredLocations: nextDisc,
          lastVisitedLocation: id,
        });
        set({ discoveredLocations: nextDisc });
      } else {
        saveWorldProgress({
          discoveredLocations: current.discoveredLocations,
          lastVisitedLocation: id,
        });
      }

      set({
        sceneArea: 'campus',
        travelRequest: {
          id: reqId,
          targetId: id,
          position: target.spawnPoint,
          yaw: target.spawnYaw,
        },
        currentLocationId: id,
        lastVisitedLocation: id,
        playerPosition: target.spawnPoint,
        playerYaw: target.spawnYaw,
        travelPhase: 'fading-in',
      });

      window.setTimeout(() => {
        set({ travelPhase: 'idle', travelTargetName: null });
      }, 360);
    }, 280);
  },

  clearTravelRequest: () => set({ travelRequest: null }),
}));
