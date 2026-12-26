import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HANGAR_PROJECTS_BY_ID } from '../data/hangarProjects';
import { LOCATIONS_BY_ID, PLAYER_EYE_HEIGHT } from '../data/locations';
import { LAB_CONCEPT_PLINTHS } from '../destinations/SystemDesignLab/LabCollisions';
import { BACKEND_STATIONS_BY_ID } from '../destinations/BackendCore/BackendCollisions';
import { ARCADE_STATIONS_BY_ID } from '../destinations/ArcadeSector/ArcadeCollisions';
import { ARCHIVE_EXHIBITS_BY_ID } from '../destinations/PersonalArchive/ArchiveCollisions';
import {
  TOWER_STATIONS_BY_ID,
  getTowerGroundHeightAt,
} from '../destinations/CommunicationTower/TowerCollisions';
import { TIMELINE_ENTRIES } from '../../data/personalArchive';
import { useQualityStore } from '../systems/useQualityStore';
import { useWorldStore } from '../systems/useWorldStore';

export function InteractionPrompt() {
  const prefersReducedMotion = useReducedMotion();
  const sceneArea = useWorldStore((s) => s.sceneArea);
  const nearbyId = useWorldStore((s) => s.nearbyLocationId);
  const nearbyExhibitId = useWorldStore((s) => s.nearbyExhibitId);
  const hangarExitNearby = useWorldStore((s) => s.hangarExitNearby);
  const nearChair = useWorldStore((s) => s.nearWorkstationChair);
  const workstationExitNearby = useWorldStore((s) => s.workstationExitNearby);
  const seatedState = useWorldStore((s) => s.seatedState);
  const nearLabConsole = useWorldStore((s) => s.nearLabConsole);
  const nearbyConceptPlinth = useWorldStore((s) => s.nearbyConceptPlinth);
  const labExitNearby = useWorldStore((s) => s.labExitNearby);
  const labConsoleState = useWorldStore((s) => s.labConsoleState);
  const nearbyBackendStation = useWorldStore((s) => s.nearbyBackendStation);
  const backendExitNearby = useWorldStore((s) => s.backendExitNearby);
  const backendConsoleState = useWorldStore((s) => s.backendConsoleState);
  const nearbyArcadeStation = useWorldStore((s) => s.nearbyArcadeStation);
  const arcadeExitNearby = useWorldStore((s) => s.arcadeExitNearby);
  const arcadeMachineState = useWorldStore((s) => s.arcadeMachineState);
  const nearbyArchiveExhibitId = useWorldStore((s) => s.nearbyArchiveExhibitId);
  const nearbyTimelineStageId = useWorldStore((s) => s.nearbyTimelineStageId);
  const archiveExitNearby = useWorldStore((s) => s.archiveExitNearby);
  const archiveExhibitState = useWorldStore((s) => s.archiveExhibitState);
  const nearbyTowerStationId = useWorldStore((s) => s.nearbyTowerStationId);
  const towerExitNearby = useWorldStore((s) => s.towerExitNearby);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const quickAccessStation = useWorldStore((s) => s.quickAccessStation);
  const settingsOpen = useQualityStore((s) => s.settingsOpen);
  const playerPosition = useWorldStore((s) => s.playerPosition);
  const playerYaw = useWorldStore((s) => s.playerYaw);

  const mapOpen = useWorldStore((s) => s.mapOpen);
  const activePanel = useWorldStore((s) => s.activeLocationPanel);
  const activeExhibitId = useWorldStore((s) => s.activeExhibitId);
  const travelPhase = useWorldStore((s) => s.travelPhase);

  const openLocationPanel = useWorldStore((s) => s.openLocationPanel);
  const openExhibit = useWorldStore((s) => s.openExhibit);
  const exitHangar = useWorldStore((s) => s.exitHangar);
  const sitAtWorkstation = useWorldStore((s) => s.sitAtWorkstation);
  const exitWorkstation = useWorldStore((s) => s.exitWorkstation);
  const activateLabConsole = useWorldStore((s) => s.activateLabConsole);
  const exitSysDesignLab = useWorldStore((s) => s.exitSysDesignLab);
  const activateBackendStation = useWorldStore((s) => s.activateBackendStation);
  const exitBackendCore = useWorldStore((s) => s.exitBackendCore);
  const activateArcadeStation = useWorldStore((s) => s.activateArcadeStation);
  const exitArcadeSector = useWorldStore((s) => s.exitArcadeSector);
  const activateArchiveExhibit = useWorldStore((s) => s.activateArchiveExhibit);
  const exitPersonalArchive = useWorldStore((s) => s.exitPersonalArchive);
  const activateTowerStation = useWorldStore((s) => s.activateTowerStation);
  const exitCommunicationTower = useWorldStore((s) => s.exitCommunicationTower);

  const blocked =
    mapOpen ||
    Boolean(activePanel) ||
    Boolean(activeExhibitId) ||
    seatedState !== 'standing' ||
    labConsoleState !== 'exploring' ||
    backendConsoleState !== 'exploring' ||
    arcadeMachineState !== 'exploring' ||
    archiveExhibitState !== 'exploring' ||
    towerConsoleState !== 'exploring' ||
    Boolean(quickAccessStation) ||
    settingsOpen ||
    travelPhase !== 'idle';

  let promptKey: string | null = null;
  let kicker = '';
  let title = '';
  let subtitle: string | null = null;
  let actionLabel = 'Enter Location';
  let onClick: () => void = () => {};

  if (!blocked) {
    if (sceneArea === 'hangar') {
      if (nearbyExhibitId) {
        const proj = HANGAR_PROJECTS_BY_ID[nearbyExhibitId];
        promptKey = `exhibit-${proj.id}`;
        kicker = `PROJECT ${proj.number} — ${proj.name}`;
        title = proj.tagline;
        subtitle = proj.category;
        actionLabel = 'Inspect Project';
        onClick = () => openExhibit(proj.id);
      } else if (hangarExitNearby) {
        promptKey = 'hangar-exit';
        kicker = 'SOUTH THRESHOLD';
        title = 'EXIT PROJECT HANGAR';
        subtitle = 'Return to Sector 01 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitHangar();
      }
    } else if (sceneArea === 'workstation') {
      if (nearChair) {
        promptKey = 'ws-chair';
        kicker = 'PROGRAMMING WORKSTATION';
        title = 'Take a seat and solve a challenge.';
        subtitle = 'Two Sum · Java 21 Sandbox';
        actionLabel = 'Sit at Workstation';
        onClick = () =>
          sitAtWorkstation({
            position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
            yaw: playerYaw,
            pitch: 0,
          });
      } else if (workstationExitNearby) {
        promptKey = 'ws-exit';
        kicker = 'SOUTH DOORWAY';
        title = 'EXIT WORKSTATION LAB';
        subtitle = 'Return to Sector 03 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitWorkstation();
      }
    } else if (sceneArea === 'sysdesign') {
      if (nearLabConsole) {
        promptKey = 'lab-console';
        kicker = 'SYSTEM DESIGN LAB // ARCHITECTURE CONSOLE';
        title = 'Design a system. Connect components. Trace requests.';
        subtitle = 'Interactive Distributed Architecture Simulator';
        actionLabel = 'Activate Console';
        onClick = () =>
          activateLabConsole({
            position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
            yaw: playerYaw,
            pitch: 0,
          });
      } else if (nearbyConceptPlinth) {
        const meta = LAB_CONCEPT_PLINTHS.find((p) => p.id === nearbyConceptPlinth);
        if (meta) {
          promptKey = `lab-plinth-${meta.id}`;
          kicker = `CONCEPT MODULE ${meta.code}`;
          title = meta.title;
          subtitle = meta.subtitle;
          actionLabel = 'Inspect Concept in Console';
          onClick = () =>
            activateLabConsole(
              {
                position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
                yaw: playerYaw,
                pitch: 0,
              },
              meta.defaultConceptId
            );
        }
      } else if (labExitNearby) {
        promptKey = 'lab-exit';
        kicker = 'SOUTH THRESHOLD';
        title = 'EXIT SYSTEM DESIGN LAB';
        subtitle = 'Return to Sector 04 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitSysDesignLab();
      }
    } else if (sceneArea === 'backend') {
      if (nearbyBackendStation) {
        const station = BACKEND_STATIONS_BY_ID[nearbyBackendStation];
        promptKey = `backend-${station.id}`;
        kicker = `BACKEND CORE // ${station.code}`;
        title = station.title;
        subtitle = station.subtitle;
        actionLabel = station.actionLabel;
        onClick = () =>
          activateBackendStation(station.id, {
            position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
            yaw: playerYaw,
            pitch: 0,
          });
      } else if (backendExitNearby) {
        promptKey = 'backend-exit';
        kicker = 'SOUTH THRESHOLD';
        title = 'EXIT BACKEND CORE';
        subtitle = 'Return to Sector 02 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitBackendCore();
      }
    } else if (sceneArea === 'arcade') {
      if (nearbyArcadeStation) {
        const station = ARCADE_STATIONS_BY_ID[nearbyArcadeStation];
        promptKey = `arcade-${station.id}`;
        kicker = `SARTHAK ARCADE // ${station.code}`;
        title = station.title;
        subtitle = station.tagline;
        actionLabel = station.actionLabel;
        onClick = () =>
          activateArcadeStation(station.id, {
            position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
            yaw: playerYaw,
            pitch: 0,
          });
      } else if (arcadeExitNearby) {
        promptKey = 'arcade-exit';
        kicker = 'SOUTH PORTAL';
        title = 'EXIT SARTHAK ARCADE';
        subtitle = 'Return to Sector 05 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitArcadeSector();
      }
    } else if (sceneArea === 'archive') {
      if (nearbyArchiveExhibitId) {
        const exhibit = ARCHIVE_EXHIBITS_BY_ID[nearbyArchiveExhibitId];
        const stage =
          nearbyTimelineStageId &&
          nearbyArchiveExhibitId === 'timeline-walkway'
            ? TIMELINE_ENTRIES.find((t) => t.id === nearbyTimelineStageId)
            : null;
        if (exhibit) {
          promptKey = stage ? `archive-${stage.id}` : `archive-${exhibit.id}`;
          kicker = stage
            ? `EXHIBIT 03 · TIMELINE STAGE ${stage.stepNumber}`
            : exhibit.kicker;
          title = stage ? stage.title : exhibit.title;
          subtitle = stage ? stage.context : exhibit.subtitle;
          actionLabel = 'Explore Exhibit';
          onClick = () =>
            activateArchiveExhibit(
              exhibit.id,
              {
                position: [playerPosition[0], PLAYER_EYE_HEIGHT, playerPosition[2]],
                yaw: playerYaw,
                pitch: 0,
              },
              stage?.id ?? null
            );
        }
      } else if (archiveExitNearby) {
        promptKey = 'archive-exit';
        kicker = 'SOUTH COLONNADE PORTAL';
        title = 'EXIT PERSONAL ARCHIVE';
        subtitle = 'Return to Sector 06 exterior';
        actionLabel = 'Exit to Campus';
        onClick = () => exitPersonalArchive();
      }
    } else if (sceneArea === 'tower') {
      if (nearbyTowerStationId) {
        const station = TOWER_STATIONS_BY_ID[nearbyTowerStationId];
        promptKey = `tower-${station.id}`;
        kicker = `COMMUNICATION TOWER // ${station.code}`;
        title = station.title;
        subtitle = station.subtitle;
        actionLabel = station.actionLabel;
        onClick = () =>
          activateTowerStation(station.id, {
            position: [
              playerPosition[0],
              PLAYER_EYE_HEIGHT +
                getTowerGroundHeightAt(playerPosition[0], playerPosition[2]),
              playerPosition[2],
            ],
            yaw: playerYaw,
            pitch: 0,
          });
      } else if (towerExitNearby) {
        promptKey = 'tower-exit';
        kicker = 'SOUTH CITADEL PORTAL';
        title = 'EXIT COMMUNICATION TOWER';
        subtitle = 'Return to Sector 07 ridge';
        actionLabel = 'Exit to Campus';
        onClick = () => exitCommunicationTower();
      }
    } else if (nearbyId) {
      const loc = LOCATIONS_BY_ID[nearbyId];
      promptKey = `campus-${loc.id}`;
      kicker = loc.category;
      title = loc.name;
      subtitle =
        loc.id === 'project-hangar'
          ? 'Six interactive engineering exhibits'
          : loc.id === 'backend-core'
            ? 'Spring Boot Reactor & 6 interactive backend modules'
            : loc.id === 'dsa-workstation'
              ? 'Interactive Java coding workstation'
              : loc.id === 'system-design-lab'
                ? 'Architecture simulation console & packet tracer'
                : loc.id === 'arcade-sector'
                  ? 'Playable Stacktrace & Packet Run arcade cabinets'
                  : loc.id === 'personal-archive'
                    ? 'Education, Leadership, Timeline, Milestones & Beyond the Code'
                    : loc.id === 'communication-tower'
                      ? 'Resume, GitHub, LinkedIn, LeetCode, Direct Contact & Overlook'
                      : null;
      actionLabel =
        loc.id === 'project-hangar'
          ? 'Enter Exhibition Hall'
          : loc.id === 'backend-core'
            ? 'Enter Backend Core'
            : loc.id === 'dsa-workstation'
              ? 'Enter Workstation Lab'
              : loc.id === 'system-design-lab'
                ? 'Enter System Design Lab'
                : loc.id === 'arcade-sector'
                  ? 'Enter Arcade Sector'
                  : loc.id === 'personal-archive'
                    ? 'Enter Personal Archive'
                    : loc.id === 'communication-tower'
                      ? 'Enter Communication Tower'
                      : 'Enter Location';
      onClick = () => openLocationPanel(loc.id);
    }
  }

  return (
    <AnimatePresence>
      {promptKey && (
        <motion.button
          key={promptKey}
          type="button"
          onClick={onClick}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.14 }}
          className="fixed bottom-12 left-1/2 z-30 flex w-[min(420px,calc(100vw-32px))] -translate-x-1/2 flex-col items-center border border-[#161719] bg-[#151618]/94 px-5 py-3 text-center text-[#f6f3ed] shadow-[0_14px_34px_rgba(0,0,0,0.3)] transition-colors hover:border-[#d95427]"
        >
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#d95427] uppercase">
            {kicker}
          </span>
          <span className="font-display mt-1 text-sm font-semibold leading-snug sm:text-base">
            {title}
          </span>
          {subtitle && (
            <span className="mt-0.5 font-mono text-[9px] tracking-wider text-[#f6f3ed]/55 uppercase">
              {subtitle}
            </span>
          )}
          <span className="mt-2.5 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#f6f3ed]/90 uppercase">
            <kbd className="border border-[#d95427] bg-[#d95427] px-1.5 py-0.5 text-[9px] font-semibold text-[#f6f3ed]">
              E
            </kbd>
            <span>{actionLabel}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
