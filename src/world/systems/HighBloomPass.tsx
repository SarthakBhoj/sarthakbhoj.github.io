import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { QUALITY_TIER_PARAMS, useQualityStore } from './useQualityStore';

/**
 * Restrained selective post-processing glare on High quality + Atmospheric Night only.
 * Bloom threshold = 0.94 ensures warm orange lanterns/signs softly shimmer while dark terrain stays sharp.
 * Safely disposes EffectComposer & render targets when deactivated or unmounted.
 */
export function HighBloomPass() {
  const { gl, scene, camera, size } = useThree();
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const lightingPreset = useQualityStore((s) => s.lightingPreset);

  const enabled =
    QUALITY_TIER_PARAMS[effectiveTier].bloomEnabled &&
    lightingPreset === 'atmospheric-night';

  const composer = useMemo(() => {
    if (!enabled) return null;
    const comp = new EffectComposer(gl);
    comp.setPixelRatio(gl.getPixelRatio());
    comp.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.24, // restrained cinematic glare strength
      0.32, // tight radius
      0.94  // threshold > ground/wall luminance so only warm emissive markers bloom
    );
    const outputPass = new OutputPass();

    comp.addPass(renderPass);
    comp.addPass(bloomPass);
    comp.addPass(outputPass);
    return comp;
  }, [enabled, gl, scene, camera]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!composer) return;
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, gl, size.width, size.height, effectiveTier]);

  useEffect(() => {
    return () => {
      composer?.dispose();
    };
  }, [composer]);

  useFrame(() => {
    if (composer) {
      composer.render();
    }
  }, enabled ? 1 : 0);

  return null;
}
