import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LOCATIONS_BY_ID } from '../data/locations';
import { useWorldStore } from './useWorldStore';
import { QUALITY_TIER_PARAMS, useQualityStore } from './useQualityStore';
import { useStreamingStore } from '../streaming/useStreamingStore';

/**
 * Lightweight frame-time, renderer.info & adaptive quality monitor running
 * cleanly inside the R3F render loop. Updates React HUD state at most ~3x/sec
 * and enforces a 6s cooldown between Auto-Quality tier switches.
 */
export function PerformanceMonitor() {
  const { gl, camera } = useThree();
  const emaFrameMs = useRef(16.6);
  const sampleTimer = useRef(0);
  const streamTimer = useRef(0);
  const lastLocationPos = useRef<[number, number]>([NaN, NaN]);

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl]);

  // Calibrate tone-mapping exposure cleanly from preset + user brightness
  const lightingPreset = useQualityStore((s) => s.lightingPreset);
  const brightness = useQualityStore((s) => s.brightness);

  useEffect(() => {
    const baseExposure = lightingPreset === 'clear-night' ? 1.24 : 1.05;
    gl.toneMappingExposure = baseExposure * brightness;
  }, [gl, lightingPreset, brightness]);

  useFrame((state, delta) => {
    const clampedDt = Math.min(delta, 0.25);
    const frameMs = clampedDt * 1000;
    emaFrameMs.current = emaFrameMs.current * 0.9 + frameMs * 0.1;

    const worldState = useWorldStore.getState();

    // Update spatial region chunk streaming around camera on campus
    streamTimer.current += clampedDt;
    if (worldState.sceneArea === 'campus' && streamTimer.current >= 0.16) {
      streamTimer.current = 0;
      const px = camera.position.x;
      const pz = camera.position.z;
      const moved =
        Math.hypot(px - lastLocationPos.current[0], pz - lastLocationPos.current[1]) > 0.8;

      const stream = useStreamingStore.getState();
      if (moved || stream.activeIds.length === 0) {
        lastLocationPos.current = [px, pz];
        stream.updateStreamingAround(
          px,
          pz,
          worldState.playerYaw,
          performance.now(),
          stream.activeIds.length === 0 ? 6 : 2
        );
      }
    }

    // Throttled metrics & Auto-Quality scaling (~3 Hz -> zero per-frame React re-renders)
    sampleTimer.current += clampedDt;
    if (sampleTimer.current < 0.35) return;
    sampleTimer.current = 0;

    const qStore = useQualityStore.getState();
    const avgMs = emaFrameMs.current;
    const nowMs = performance.now();

    if (qStore.qualitySetting === 'auto') {
      if (avgMs > 28 && qStore.effectiveTier === 'high') {
        qStore.setEffectiveTierFromAuto('medium', nowMs);
      } else if (avgMs > 34 && qStore.effectiveTier === 'medium') {
        qStore.setEffectiveTierFromAuto('low', nowMs);
      } else if (avgMs < 18 && qStore.effectiveTier === 'low') {
        qStore.setEffectiveTierFromAuto('medium', nowMs);
      } else if (avgMs < 17.5 && qStore.effectiveTier === 'medium') {
        qStore.setEffectiveTierFromAuto('high', nowMs);
      }
    }

    if (qStore.showPerfOverlay) {
      const sStore = useStreamingStore.getState();
      const loc = LOCATIONS_BY_ID[worldState.currentLocationId];
      qStore.updatePerf({
        fps: Math.min(240, Math.round(1000 / Math.max(4, avgMs))),
        frameTimeMs: Number(avgMs.toFixed(1)),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        activeChunks: sStore.activeIds.length,
        loadingChunks: sStore.loadingIds.length,
        readyChunks: sStore.readyIds.length,
        playerRegionLabel: `${loc.code} ${loc.districtName} (${worldState.sceneArea})`,
      });
    }

    // Suppress unused state warning
    void state;
  });

  // Expose quality params sync on initial mount cleanly
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  useEffect(() => {
    const params = QUALITY_TIER_PARAMS[effectiveTier];
    const ratio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    gl.setPixelRatio(Math.max(params.dprRange[0], Math.min(params.dprRange[1], ratio)));
  }, [gl, effectiveTier]);

  return null;
}
