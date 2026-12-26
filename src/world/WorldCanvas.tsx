import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldScene } from './WorldScene';
import { QUALITY_TIER_PARAMS, useQualityStore } from './systems/useQualityStore';
import { useWorldStore } from './systems/useWorldStore';
import { WebGLFallback } from './ui/WebGLFallback';

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function WorldCanvas() {
  const [supported, setSupported] = useState(() => canUseWebGL());
  const phase = useWorldStore((s) => s.phase);
  const mapOpen = useWorldStore((s) => s.mapOpen);
  const activeLocationPanel = useWorldStore((s) => s.activeLocationPanel);
  const activeExhibitId = useWorldStore((s) => s.activeExhibitId);
  const seatedState = useWorldStore((s) => s.seatedState);
  const labConsoleState = useWorldStore((s) => s.labConsoleState);
  const backendConsoleState = useWorldStore((s) => s.backendConsoleState);
  const arcadeMachineState = useWorldStore((s) => s.arcadeMachineState);
  const archiveExhibitState = useWorldStore((s) => s.archiveExhibitState);
  const towerConsoleState = useWorldStore((s) => s.towerConsoleState);
  const quickAccessStation = useWorldStore((s) => s.quickAccessStation);

  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const settingsOpen = useQualityStore((s) => s.settingsOpen);
  const qualityParams = QUALITY_TIER_PARAMS[effectiveTier];
  const hasCompletedWelcome = useWorldStore((s) => s.hasCompletedWelcome);

  if (!supported) {
    return <WebGLFallback />;
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      phase !== 'exploring' ||
      mapOpen ||
      settingsOpen ||
      activeLocationPanel ||
      activeExhibitId ||
      seatedState !== 'standing' ||
      labConsoleState !== 'exploring' ||
      backendConsoleState !== 'exploring' ||
      arcadeMachineState !== 'exploring' ||
      archiveExhibitState !== 'exploring' ||
      towerConsoleState !== 'exploring' ||
      Boolean(quickAccessStation)
    ) {
      return;
    }
    const canvas = e.currentTarget.querySelector('canvas');
    if (canvas && document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
    }
  };

  return (
    <div
      onClick={handleCanvasClick}
      className="fixed inset-0 cursor-crosshair bg-[#111a24]"
    >
      <Suspense fallback={null}>
        <Canvas
          shadows={qualityParams.shadowsEnabled}
          dpr={qualityParams.dprRange}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
          }}
          camera={{
            fov: 62,
            near: 0.15,
            far: 200,
            position: hasCompletedWelcome ? [0, 1.68, 11.5] : [0, 4.6, 17.5],
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => {
              setSupported(false);
            });
          }}
        >
          <WorldScene />
        </Canvas>
      </Suspense>
    </div>
  );
}
