import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Compass,
  DoorOpen,
  FileText,
  GitBranch,
  Layers,
  Linkedin,
  Mail,
  Map as MapIcon,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { professionalLinks } from '../../data/profile';
import { HANGAR_PROJECTS } from '../data/hangarProjects';
import { LOCATIONS_BY_ID } from '../data/locations';
import { getTowerGroundHeightAt } from '../destinations/CommunicationTower/TowerCollisions';
import { useQualityStore } from '../systems/useQualityStore';
import { useWorldStore } from '../systems/useWorldStore';
import { useWindowStore } from '../../store/useWindowStore';
import { DiscoveryNotification } from './DiscoveryNotification';
import { InteractionPrompt } from './InteractionPrompt';

function getCardinalHeading(yawRad: number): string {
  const deg = (((-yawRad * 180) / Math.PI) % 360 + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(deg / 45) % 8;
  return `${dirs[idx]} ${String(Math.round(deg)).padStart(3, '0')}°`;
}

export function WorldHUD() {
  const prefersReducedMotion = useReducedMotion();
  const phase = useWorldStore((s) => s.phase);
  const sceneArea = useWorldStore((s) => s.sceneArea);
  const pointerLocked = useWorldStore((s) => s.pointerLocked);
  const currentLocationId = useWorldStore((s) => s.currentLocationId);
  const discoveredCount = useWorldStore((s) => s.discoveredLocations.length);
  const playerYaw = useWorldStore((s) => s.playerYaw);
  const mapOpen = useWorldStore((s) => s.mapOpen);
  const muted = useWorldStore((s) => s.muted);
  const directAccessMode = useWorldStore((s) => s.directAccessMode);
  const activeLocationPanel = useWorldStore((s) => s.activeLocationPanel);
  const activeExhibitId = useWorldStore((s) => s.activeExhibitId);
  const seatedState = useWorldStore((s) => s.seatedState);
  const labConsoleState = useWorldStore((s) => s.labConsoleState);
  const backendConsoleState = useWorldStore((s) => s.backendConsoleState);
  const arcadeMachineState = useWorldStore((s) => s.arcadeMachineState);
  const archiveExhibitState = useWorldStore((s) => s.archiveExhibitState);
  const nearbyTimelineStageId = useWorldStore((s) => s.nearbyTimelineStageId);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const quickAccessStation = useWorldStore((s) => s.quickAccessStation);
  const playerPosition = useWorldStore((s) => s.playerPosition);

  const toggleMap = useWorldStore((s) => s.toggleMap);
  const toggleMuted = useWorldStore((s) => s.toggleMuted);
  const toggleDirectAccess = useWorldStore((s) => s.toggleDirectAccess);
  const setViewMode = useWorldStore((s) => s.setViewMode);
  const openLocationPanel = useWorldStore((s) => s.openLocationPanel);
  const openExhibit = useWorldStore((s) => s.openExhibit);
  const exitHangar = useWorldStore((s) => s.exitHangar);
  const exitWorkstation = useWorldStore((s) => s.exitWorkstation);
  const sitAtWorkstation = useWorldStore((s) => s.sitAtWorkstation);
  const exitSysDesignLab = useWorldStore((s) => s.exitSysDesignLab);
  const activateLabConsole = useWorldStore((s) => s.activateLabConsole);
  const exitBackendCore = useWorldStore((s) => s.exitBackendCore);
  const activateBackendStation = useWorldStore((s) => s.activateBackendStation);
  const exitArcadeSector = useWorldStore((s) => s.exitArcadeSector);
  const activateArcadeStation = useWorldStore((s) => s.activateArcadeStation);
  const exitPersonalArchive = useWorldStore((s) => s.exitPersonalArchive);
  const activateArchiveExhibit = useWorldStore((s) => s.activateArchiveExhibit);
  const exitCommunicationTower = useWorldStore((s) => s.exitCommunicationTower);
  const activateTowerStation = useWorldStore((s) => s.activateTowerStation);
  const openQuickAccessStation = useWorldStore((s) => s.openQuickAccessStation);
  const replayWelcome = useWorldStore((s) => s.replayWelcome);
  const fastTravelTo = useWorldStore((s) => s.fastTravelTo);
  const open2DApp = useWindowStore((s) => s.openApp);
  const setSettingsOpen = useQualityStore((s) => s.setSettingsOpen);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const settingsOpen = useQualityStore((s) => s.settingsOpen);

  if (
    phase !== 'exploring' ||
    seatedState === 'seated' ||
    labConsoleState === 'active' ||
    backendConsoleState === 'active' ||
    arcadeMachineState === 'active' ||
    archiveExhibitState === 'active' ||
    towerConsoleState === 'active' ||
    Boolean(quickAccessStation) ||
    settingsOpen
  ) {
    return null;
  }

  const currentLoc = LOCATIONS_BY_ID[currentLocationId];
  const inspectedLoc = activeLocationPanel
    ? LOCATIONS_BY_ID[activeLocationPanel]
    : null;

  const openLinkedAtelier = () => {
    if (!inspectedLoc?.linkedAppId) return;
    openLocationPanel(null);
    setViewMode('atelier');
    open2DApp(inspectedLoc.linkedAppId);
  };

  return (
    <>
      {/* Top Left: Current District / Interior Badge (Dark Voxel Palette) */}
      <div className="pointer-events-none fixed top-4 left-4 z-30 flex items-center gap-2 border border-[#273747] bg-[#101821]/92 px-3 py-2 text-[#D9C9A9] shadow-[4px_4px_0px_rgba(0,0,0,0.4)]">
        <span className="bg-[#E88745] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#101821]">
          {sceneArea === 'hangar'
            ? '01'
            : sceneArea === 'backend'
              ? '02'
              : sceneArea === 'workstation'
                ? '03'
                : sceneArea === 'sysdesign'
                  ? '04'
                  : sceneArea === 'arcade'
                    ? '05'
                    : sceneArea === 'archive'
                      ? '06'
                      : sceneArea === 'tower'
                        ? '07'
                        : currentLoc.code}
        </span>
        <div>
          <p className="font-display text-xs font-bold leading-none text-[#f3ebdb] uppercase">
            {sceneArea === 'hangar'
              ? 'Project Hangar — Hall'
              : sceneArea === 'backend'
                ? 'Backend Core — Facility'
                : sceneArea === 'workstation'
                  ? 'DSA Workstation — Lab'
                  : sceneArea === 'sysdesign'
                    ? 'System Design — Lab'
                    : sceneArea === 'arcade'
                      ? 'Sarthak Arcade'
                      : sceneArea === 'archive'
                        ? 'The Personal Archive'
                        : sceneArea === 'tower'
                          ? 'Communication Tower'
                          : `${currentLoc.name} · ${currentLoc.districtName}`}
          </p>
          <p className="mt-1 flex items-center gap-2 font-mono text-[9px] text-[#9bb0c7] uppercase">
            <span className="inline-flex items-center gap-1">
              <Compass className="h-2.5 w-2.5 text-[#E88745]" />
              {getCardinalHeading(playerYaw)}
            </span>
            <span>·</span>
            <span>
              {sceneArea === 'hangar'
                ? '6 Exhibitions'
                : sceneArea === 'backend'
                  ? 'Spring Boot Reactor'
                  : sceneArea === 'workstation'
                    ? 'Java 21 Lab'
                    : sceneArea === 'sysdesign'
                      ? 'Architecture Console'
                      : sceneArea === 'arcade'
                        ? 'Debug · Play · Compete'
                        : sceneArea === 'archive'
                          ? nearbyTimelineStageId
                            ? `Timeline · ${nearbyTimelineStageId.replace(/^stage-/, '').replace(/-/g, ' ')}`
                            : '5 Exhibitions · Museum'
                          : sceneArea === 'tower'
                            ? 'Control Room & Overlook'
                            : `${discoveredCount}/8 Discovered`}
            </span>
          </p>
        </div>
      </div>

      {/* Top Right: Compact Studio Controls */}
      <div className="fixed top-4 right-4 z-30 flex flex-wrap justify-end gap-1.5">
        {sceneArea === 'hangar' && !activeExhibitId && (
          <button
            type="button"
            onClick={exitHangar}
            className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
          >
            <DoorOpen className="h-3.5 w-3.5" />
            <span>Exit Hangar</span>
          </button>
        )}

        {sceneArea === 'workstation' && seatedState === 'standing' && (
          <>
            <button
              type="button"
              onClick={() =>
                sitAtWorkstation({
                  position: [playerPosition[0], 1.68, playerPosition[2]],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c] sm:hidden"
            >
              <span>Sit at Desk</span>
            </button>
            <button
              type="button"
              onClick={exitWorkstation}
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Lab</span>
            </button>
          </>
        )}

        {sceneArea === 'sysdesign' && labConsoleState === 'exploring' && (
          <>
            <button
              type="button"
              onClick={() =>
                activateLabConsole({
                  position: [playerPosition[0], 1.68, playerPosition[2]],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c] sm:hidden"
            >
              <span>Open Console</span>
            </button>
            <button
              type="button"
              onClick={exitSysDesignLab}
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Lab</span>
            </button>
          </>
        )}

        {sceneArea === 'backend' && backendConsoleState === 'exploring' && (
          <>
            <button
              type="button"
              onClick={() =>
                activateBackendStation('reactor', {
                  position: [playerPosition[0], 1.68, playerPosition[2]],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c] sm:hidden"
            >
              <span>Open Reactor</span>
            </button>
            <button
              type="button"
              onClick={exitBackendCore}
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Facility</span>
            </button>
          </>
        )}

        {sceneArea === 'arcade' && arcadeMachineState === 'exploring' && (
          <>
            <button
              type="button"
              onClick={() =>
                activateArcadeStation('stacktrace', {
                  position: [playerPosition[0], 1.68, playerPosition[2]],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-2.5 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c] sm:hidden"
            >
              <span>Machines</span>
            </button>
            <button
              type="button"
              onClick={exitArcadeSector}
              className="inline-flex items-center gap-1.5 border border-[#d95427] bg-[#d95427] px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f6f3ed] uppercase transition-colors hover:bg-[#be441c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Arcade</span>
            </button>
          </>
        )}

        {sceneArea === 'archive' && archiveExhibitState === 'exploring' && (
          <>
            <button
              type="button"
              onClick={() =>
                activateArchiveExhibit('timeline-walkway', {
                  position: [playerPosition[0], 1.68, playerPosition[2]],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#16212e] px-2.5 py-2 font-mono text-[10px] font-medium tracking-wider text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
            >
              <span>Museum Index</span>
            </button>
            <button
              type="button"
              onClick={exitPersonalArchive}
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-3 py-2 font-mono text-[10px] font-bold tracking-wider text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Archive</span>
            </button>
          </>
        )}

        {sceneArea === 'tower' && towerConsoleState === 'exploring' && (
          <>
            <button
              type="button"
              onClick={() =>
                activateTowerStation('contact', {
                  position: [
                    playerPosition[0],
                    1.68 + getTowerGroundHeightAt(playerPosition[0], playerPosition[2]),
                    playerPosition[2],
                  ],
                  yaw: playerYaw,
                  pitch: 0,
                })
              }
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#16212e] px-2.5 py-2 font-mono text-[10px] font-medium tracking-wider text-[#E88745] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
            >
              <span>All Stations</span>
            </button>
            <button
              type="button"
              onClick={exitCommunicationTower}
              className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-3 py-2 font-mono text-[10px] font-bold tracking-wider text-[#101821] uppercase transition-colors hover:bg-[#f2985c]"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit Tower</span>
            </button>
          </>
        )}

        {/* Recruiter Global Quick Access: Resume, LinkedIn, GitHub, Contact */}
        <div className="hidden items-center border border-[#273747] bg-[#101821]/92 md:flex">
          <button
            type="button"
            onClick={() => openQuickAccessStation('resume')}
            className="inline-flex items-center gap-1 border-r border-[#273747] px-2.5 py-2 font-mono text-[10px] text-[#D9C9A9] uppercase hover:bg-[#1a2634] hover:text-[#E88745]"
          >
            <FileText className="h-3 w-3 text-[#E88745]" />
            <span>Resume</span>
          </button>
          <a
            href={professionalLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border-r border-[#273747] px-2.5 py-2 font-mono text-[10px] text-[#D9C9A9] uppercase hover:bg-[#1a2634] hover:text-[#E88745]"
          >
            <Linkedin className="h-3 w-3 text-[#E88745]" />
            <span>LinkedIn</span>
          </a>
          <a
            href={professionalLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border-r border-[#273747] px-2.5 py-2 font-mono text-[10px] text-[#D9C9A9] uppercase hover:bg-[#1a2634] hover:text-[#E88745]"
          >
            <GitBranch className="h-3 w-3 text-[#E88745]" />
            <span>GitHub</span>
          </a>
          <button
            type="button"
            onClick={() => openQuickAccessStation('contact')}
            className="inline-flex items-center gap-1 px-2.5 py-2 font-mono text-[10px] font-semibold text-[#E88745] uppercase hover:bg-[#E88745] hover:text-[#101821]"
          >
            <Mail className="h-3 w-3" />
            <span>Contact</span>
          </button>
        </div>

        <button
          type="button"
          onClick={toggleMap}
          className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#101821]/95 px-3 py-2 font-mono text-[10px] font-medium tracking-wider text-[#f3ebdb] uppercase transition-colors hover:bg-[#E88745] hover:text-[#101821]"
        >
          <MapIcon className="h-3.5 w-3.5" />
          <span>[M] Map</span>
        </button>

        <button
          type="button"
          onClick={toggleDirectAccess}
          title="Recruiter-friendly direct fast travel override"
          className={`hidden border px-2.5 py-2 font-mono text-[10px] uppercase transition-colors sm:inline-flex ${
            directAccessMode
              ? 'border-[#E88745] bg-[#E88745] text-[#101821] font-bold'
              : 'border-[#273747] bg-[#101821]/92 text-[#D9C9A9] hover:border-[#E88745]'
          }`}
        >
          {directAccessMode ? 'Direct Access: ON' : 'Direct Access'}
        </button>

        <button
          type="button"
          onClick={replayWelcome}
          title="Replay Welcome Host Sequence"
          aria-label="Replay Welcome Host Sequence"
          className="hidden h-8 items-center gap-1 border border-[#273747] bg-[#101821]/92 px-2.5 font-mono text-[10px] text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745] sm:inline-flex"
        >
          <RotateCcw className="h-3 w-3 text-[#E88745]" />
          <span className="hidden 2xl:inline">Replay Welcome</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setSettingsOpen(true);
          }}
          title={`Graphics & Lighting Settings (${effectiveTier.toUpperCase()})`}
          aria-label="Graphics & Lighting Settings"
          className="inline-flex h-8 items-center gap-1 border border-[#273747] bg-[#101821]/92 px-2.5 font-mono text-[10px] text-[#D9C9A9] uppercase hover:border-[#E88745] hover:text-[#E88745]"
        >
          <Sliders className="h-3.5 w-3.5 text-[#E88745]" />
          <span className="hidden xl:inline">{effectiveTier}</span>
        </button>

        <button
          type="button"
          onClick={toggleMuted}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-8 w-8 items-center justify-center border border-[#273747] bg-[#101821]/92 text-[#D9C9A9] hover:border-[#E88745]"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setViewMode('atelier')}
          className="inline-flex items-center gap-1.5 border border-[#273747] bg-[#101821]/92 px-2.5 py-2 font-mono text-[10px] font-medium text-[#D9C9A9] uppercase hover:border-[#E88745]"
        >
          <Layers className="h-3.5 w-3.5 text-[#E88745]" />
          <span className="hidden sm:inline">2D OS</span>
        </button>
      </div>

      {/* Subtle Hangar Mobile / Quick Exhibit Index Bar (accessible on touch devices) */}
      {sceneArea === 'hangar' && !activeExhibitId && !mapOpen && (
        <div className="fixed top-18 left-4 z-20 flex flex-wrap gap-1 sm:hidden">
          {HANGAR_PROJECTS.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => openExhibit(proj.id)}
              className="border border-[#161719] bg-[#f6f3ed]/92 px-2 py-1 font-mono text-[9px] font-semibold text-[#161719] uppercase"
            >
              {proj.number} {proj.name}
            </button>
          ))}
        </div>
      )}

      {/* Subtle Center Reticle when Pointer-Locked */}
      {pointerLocked && !mapOpen && !activeLocationPanel && !activeExhibitId && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 left-1/2 z-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d95427] ring-2 ring-[#f6f3ed]/75"
        />
      )}

      {/* Hint Strip when unlocked */}
      {!pointerLocked && !mapOpen && !activeLocationPanel && !activeExhibitId && (
        <div className="pointer-events-none fixed bottom-4 left-4 z-20 hidden border border-[#273747] bg-[#101821]/92 px-3 py-1.5 font-mono text-[10px] text-[#D9C9A9] uppercase sm:block">
          Click scene to look around · WASD move · Shift sprint · E interact · M atlas
        </div>
      )}

      <InteractionPrompt />
      <DiscoveryNotification />

      {/* Campus Location Inspector Panel (for Sectors 00, 06, 07) */}
      <AnimatePresence>
        {inspectedLoc && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-label={inspectedLoc.name}
            className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-lg border border-[#E88745]/70 bg-[#101821] p-5 text-[#D9C9A9] shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:bottom-8"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#273747] pb-3">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E88745] uppercase">
                  Sector {inspectedLoc.code} · {inspectedLoc.districtName}
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#f3ebdb]">
                  {inspectedLoc.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close location panel"
                onClick={() => openLocationPanel(null)}
                className="flex h-7 w-7 items-center justify-center border border-[#3a4f66] text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#D9C9A9]">
              {inspectedLoc.shortDesc}
            </p>
            <p className="mt-2 border-l-2 border-[#E88745] bg-[#16212e] px-3 py-2 font-mono text-[11px] leading-relaxed text-[#a6bad0]">
              {inspectedLoc.milestoneNote}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {inspectedLoc.linkedAppId && (
                <button
                  type="button"
                  onClick={openLinkedAtelier}
                  className="inline-flex items-center gap-1.5 border border-[#E88745] bg-[#E88745] px-4 py-2 font-mono text-[11px] font-bold text-[#101821] uppercase hover:bg-[#f2985c]"
                >
                  <span>Open in 2D Atelier</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}

              {!inspectedLoc.isSpawnHub && (
                <button
                  type="button"
                  onClick={() => fastTravelTo('central-hub', true)}
                  className="border border-[#3a4f66] bg-[#16212e] px-3.5 py-2 font-mono text-[11px] text-[#D9C9A9] uppercase hover:border-[#E88745]"
                >
                  Return to Hub
                </button>
              )}

              <button
                type="button"
                onClick={() => openLocationPanel(null)}
                className="border border-[#273747] px-3.5 py-2 font-mono text-[11px] text-[#8ba1b8] uppercase hover:text-[#D9C9A9]"
              >
                Resume Walking
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
