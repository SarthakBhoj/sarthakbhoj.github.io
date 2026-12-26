import { lazy, Suspense } from 'react';
import { AtelierPortals } from './components/desktop/AtelierPortals';
import { DesktopHero } from './components/desktop/DesktopHero';
import { Dock } from './components/desktop/Dock';
import { MenuBar } from './components/desktop/MenuBar';
import { ToastStack } from './components/desktop/ToastStack';
import { Wallpaper } from './components/desktop/Wallpaper';
import { WindowManager } from './components/window/WindowManager';
import { useWindowStore } from './store/useWindowStore';
import { HolographicProjectModal } from './world/hangar/ui/HolographicProjectModal';
import { useWorldStore } from './world/systems/useWorldStore';
import { WorldCanvas } from './world/WorldCanvas';
import { TravelTransition } from './world/ui/TravelTransition';
import { WorldHUD } from './world/ui/WorldHUD';
import { WorldIntro } from './world/ui/WorldIntro';
import { WorldMap } from './world/ui/WorldMap';

// Lazy-loaded so CodeMirror Java editor only loads when the player sits at the desk
const CodeWorkspace = lazy(() =>
  import('./components/CodeWorkspace/CodeWorkspace').then((m) => ({
    default: m.CodeWorkspace,
  }))
);

// Lazy-loaded so @xyflow/react Architecture Simulator only loads when console opens
const SimulatorApp = lazy(() =>
  import('./components/ArchitectureSimulator/SimulatorApp').then((m) => ({
    default: m.SimulatorApp,
  }))
);

// Lazy-loaded Backend Core workbench
const BackendCoreApp = lazy(() =>
  import('./components/BackendCore/BackendCoreApp').then((m) => ({
    default: m.BackendCoreApp,
  }))
);

// Lazy-loaded Arcade Sector cabinet & scoreboard overlay
const ArcadeCabinetApp = lazy(() =>
  import('./components/ArcadeCabinet/ArcadeCabinetApp').then((m) => ({
    default: m.ArcadeCabinetApp,
  }))
);

// Lazy-loaded Personal Archive exhibition panel
const ExhibitPanel = lazy(() =>
  import('./components/PersonalArchive/ExhibitPanel').then((m) => ({
    default: m.ExhibitPanel,
  }))
);

// Lazy-loaded Communication Tower console + Recruiter Quick Access panel
const CommunicationTowerApp = lazy(() =>
  import('./components/CommunicationTower/CommunicationTowerApp').then((m) => ({
    default: m.CommunicationTowerApp,
  }))
);

import { TowerArrivalBanner } from './components/CommunicationTower/TowerArrivalBanner';
import { DevPerfOverlay } from './world/ui/DevPerfOverlay';
import { QualitySettingsModal } from './world/ui/QualitySettingsModal';

const WelcomeDialogue = lazy(() =>
  import('./intro/WelcomeDialogue').then((m) => ({
    default: m.WelcomeDialogue,
  }))
);

export function App() {
  const viewMode = useWorldStore((s) => s.viewMode);
  const seatedState = useWorldStore((s) => s.seatedState);
  const leaveWorkstation = useWorldStore((s) => s.leaveWorkstation);
  const labConsoleState = useWorldStore((s) => s.labConsoleState);
  const requestedConceptId = useWorldStore((s) => s.requestedConceptId);
  const exitLabConsole = useWorldStore((s) => s.exitLabConsole);
  const backendConsoleState = useWorldStore((s) => s.backendConsoleState);
  const activeBackendStationId = useWorldStore((s) => s.activeBackendStationId);
  const exitBackendConsole = useWorldStore((s) => s.exitBackendConsole);
  const arcadeMachineState = useWorldStore((s) => s.arcadeMachineState);
  const activeArcadeStationId = useWorldStore((s) => s.activeArcadeStationId);
  const exitArcadeMachine = useWorldStore((s) => s.exitArcadeMachine);
  const archiveExhibitState = useWorldStore((s) => s.archiveExhibitState);
  const activeArchiveExhibitId = useWorldStore((s) => s.activeArchiveExhibitId);
  const activeTimelineStageId = useWorldStore((s) => s.activeTimelineStageId);
  const exitArchiveExhibit = useWorldStore((s) => s.exitArchiveExhibit);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const activeTowerStationId = useWorldStore((s) => s.activeTowerStationId);
  const exitTowerConsole = useWorldStore((s) => s.exitTowerConsole);
  const quickAccessStation = useWorldStore((s) => s.quickAccessStation);
  const openQuickAccessStation = useWorldStore((s) => s.openQuickAccessStation);
  const phase = useWorldStore((s) => s.phase);
  const setSelectedDesktopIcon = useWindowStore((s) => s.setSelectedDesktopIcon);
  const setLauncherOpen = useWindowStore((s) => s.setLauncherOpen);

  if (viewMode === 'world') {
    return (
      <div className="relative h-dvh w-screen overflow-hidden bg-[#101821] text-[#D9C9A9]">
        <WorldCanvas />
        <WorldHUD />
        <HolographicProjectModal />
        {seatedState === 'seated' && (
          <Suspense fallback={null}>
            <CodeWorkspace onLeaveWorkstation={leaveWorkstation} />
          </Suspense>
        )}
        {labConsoleState === 'active' && (
          <Suspense fallback={null}>
            <SimulatorApp
              initialConceptId={requestedConceptId}
              onExitConsole={exitLabConsole}
            />
          </Suspense>
        )}
        {backendConsoleState === 'active' && activeBackendStationId && (
          <Suspense fallback={null}>
            <BackendCoreApp
              initialStationId={activeBackendStationId}
              onExitConsole={exitBackendConsole}
            />
          </Suspense>
        )}
        {arcadeMachineState === 'active' && activeArcadeStationId && (
          <Suspense fallback={null}>
            <ArcadeCabinetApp
              initialStationId={activeArcadeStationId}
              onExitArcadeMachine={exitArcadeMachine}
            />
          </Suspense>
        )}
        {archiveExhibitState === 'active' && activeArchiveExhibitId && (
          <Suspense fallback={null}>
            <ExhibitPanel
              initialExhibitId={activeArchiveExhibitId}
              initialTimelineStageId={activeTimelineStageId}
              onCloseExhibit={exitArchiveExhibit}
            />
          </Suspense>
        )}
        <WorldMap />
        <TravelTransition />
        <TowerArrivalBanner />
        <WorldIntro />
        {phase === 'welcome' && (
          <Suspense fallback={null}>
            <WelcomeDialogue />
          </Suspense>
        )}
        <DevPerfOverlay />
        <QualitySettingsModal />
        {towerConsoleState === 'active' && activeTowerStationId && (
          <Suspense fallback={null}>
            <CommunicationTowerApp
              mode="tower-console"
              initialStationId={activeTowerStationId}
              onClose={exitTowerConsole}
            />
          </Suspense>
        )}
        {quickAccessStation && (
          <Suspense fallback={null}>
            <CommunicationTowerApp
              mode="recruiter-quick-access"
              initialStationId={quickAccessStation}
              onClose={() => openQuickAccessStation(null)}
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => {
        setSelectedDesktopIcon(null);
        setLauncherOpen(false);
      }}
      className="relative h-dvh w-screen overflow-hidden bg-[#ece8e0] text-[#161719]"
    >
      <Wallpaper />
      <MenuBar />
      <DesktopHero />
      <AtelierPortals />
      <WindowManager />
      <Dock />
      <ToastStack />
    </div>
  );
}

export default App;
