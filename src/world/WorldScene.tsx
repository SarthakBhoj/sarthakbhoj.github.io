import { lazy, Suspense } from 'react';
import { CentralHub } from './CentralHub';
import { Environment } from './Environment';
import { FirstPersonController } from './controls/FirstPersonController';
import { LOCATIONS_BY_ID } from './data/locations';
import { ArcadeSector } from './destinations/ArcadeSector';
import { BackendCore } from './destinations/BackendCore';
import { CommunicationTower } from './destinations/CommunicationTower';
import { DSAWorkstation } from './destinations/DSAWorkstation';
import { PersonalArchive } from './destinations/PersonalArchive';
import { ProjectHangar } from './destinations/ProjectHangar';
import { SystemDesignLab } from './destinations/SystemDesignLab';
import { LandmarkLOD } from './lod/LandmarkLOD';
import { HighBloomPass } from './systems/HighBloomPass';
import { InteractionSystem } from './systems/InteractionSystem';
import { PerformanceMonitor } from './systems/PerformanceMonitor';
import { useWorldStore } from './systems/useWorldStore';

const ProjectHangarHall = lazy(() =>
  import('./hangar/ProjectHangarHall').then((m) => ({
    default: m.ProjectHangarHall,
  }))
);

const DSAWorkstationScene = lazy(() =>
  import('./destinations/DSAWorkstation/DSAWorkstationScene').then((m) => ({
    default: m.DSAWorkstationScene,
  }))
);

const SystemDesignLabScene = lazy(() =>
  import('./destinations/SystemDesignLab/SystemDesignLabScene').then((m) => ({
    default: m.SystemDesignLabScene,
  }))
);

const BackendCoreScene = lazy(() =>
  import('./destinations/BackendCore/BackendCoreScene').then((m) => ({
    default: m.BackendCoreScene,
  }))
);

const ArcadeSectorScene = lazy(() =>
  import('./destinations/ArcadeSector/ArcadeSectorScene').then((m) => ({
    default: m.ArcadeSectorScene,
  }))
);

const PersonalArchiveScene = lazy(() =>
  import('./destinations/PersonalArchive/PersonalArchiveScene').then((m) => ({
    default: m.PersonalArchiveScene,
  }))
);

const CommunicationTowerScene = lazy(() =>
  import('./destinations/CommunicationTower/CommunicationTowerScene').then((m) => ({
    default: m.CommunicationTowerScene,
  }))
);

const WelcomeSceneSequence = lazy(() =>
  import('../intro/WelcomeSequence').then((m) => ({
    default: m.WelcomeSceneSequence,
  }))
);

function facingToCenter(pos: [number, number, number]): number {
  return Math.atan2(-pos[0], -pos[2]);
}

export function WorldScene() {
  const sceneArea = useWorldStore((s) => s.sceneArea);
  const phase = useWorldStore((s) => s.phase);

  const hangarPos = LOCATIONS_BY_ID['project-hangar'].position;
  const backendPos = LOCATIONS_BY_ID['backend-core'].position;
  const dsaPos = LOCATIONS_BY_ID['dsa-workstation'].position;
  const labPos = LOCATIONS_BY_ID['system-design-lab'].position;
  const arcadePos = LOCATIONS_BY_ID['arcade-sector'].position;
  const archivePos = LOCATIONS_BY_ID['personal-archive'].position;
  const towerPos = LOCATIONS_BY_ID['communication-tower'].position;

  return (
    <>
      <PerformanceMonitor />

      {sceneArea === 'campus' && (
        <>
          <Environment />
          <CentralHub />

          <LandmarkLOD
            position={hangarPos}
            rotationY={facingToCenter(hangarPos)}
            silhouetteWidth={13}
            silhouetteHeight={9.5}
            silhouetteDepth={11}
          >
            <ProjectHangar />
          </LandmarkLOD>

          <LandmarkLOD
            position={backendPos}
            rotationY={facingToCenter(backendPos)}
            silhouetteWidth={13}
            silhouetteHeight={12}
            silhouetteDepth={11}
          >
            <BackendCore />
          </LandmarkLOD>

          <LandmarkLOD
            position={dsaPos}
            rotationY={facingToCenter(dsaPos)}
            silhouetteWidth={11}
            silhouetteHeight={8.5}
            silhouetteDepth={10}
          >
            <DSAWorkstation />
          </LandmarkLOD>

          <LandmarkLOD
            position={labPos}
            rotationY={facingToCenter(labPos)}
            silhouetteWidth={13}
            silhouetteHeight={9.5}
            silhouetteDepth={12}
          >
            <SystemDesignLab />
          </LandmarkLOD>

          <LandmarkLOD
            position={arcadePos}
            rotationY={facingToCenter(arcadePos)}
            silhouetteWidth={12}
            silhouetteHeight={8}
            silhouetteDepth={10.5}
          >
            <ArcadeSector />
          </LandmarkLOD>

          <LandmarkLOD
            position={archivePos}
            rotationY={facingToCenter(archivePos)}
            silhouetteWidth={12}
            silhouetteHeight={8.2}
            silhouetteDepth={10.6}
          >
            <PersonalArchive />
          </LandmarkLOD>

          <LandmarkLOD
            position={towerPos}
            rotationY={0}
            silhouetteWidth={7.5}
            silhouetteHeight={28}
            silhouetteDepth={7.5}
          >
            <CommunicationTower />
          </LandmarkLOD>

          <InteractionSystem />

          {phase === 'welcome' && (
            <Suspense fallback={null}>
              <WelcomeSceneSequence />
            </Suspense>
          )}
        </>
      )}

      {sceneArea === 'hangar' && (
        <Suspense fallback={null}>
          <ProjectHangarHall />
        </Suspense>
      )}

      {sceneArea === 'workstation' && (
        <Suspense fallback={null}>
          <DSAWorkstationScene />
        </Suspense>
      )}

      {sceneArea === 'sysdesign' && (
        <Suspense fallback={null}>
          <SystemDesignLabScene />
        </Suspense>
      )}

      {sceneArea === 'backend' && (
        <Suspense fallback={null}>
          <BackendCoreScene />
        </Suspense>
      )}

      {sceneArea === 'arcade' && (
        <Suspense fallback={null}>
          <ArcadeSectorScene />
        </Suspense>
      )}

      {sceneArea === 'archive' && (
        <Suspense fallback={null}>
          <PersonalArchiveScene />
        </Suspense>
      )}

      {sceneArea === 'tower' && (
        <Suspense fallback={null}>
          <CommunicationTowerScene />
        </Suspense>
      )}

      <FirstPersonController />
      <HighBloomPass />
    </>
  );
}
