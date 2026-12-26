import { useEffect } from 'react';
import { Activity, X } from 'lucide-react';
import { useQualityStore } from '../systems/useQualityStore';

/**
 * Developer-only diagnostic performance HUD (hidden by default; toggle with F3 or Settings).
 * Reads throttled renderer.info metrics without adding per-frame React overhead when closed.
 */
export function DevPerfOverlay() {
  const show = useQualityStore((s) => s.showPerfOverlay);
  const togglePerfOverlay = useQualityStore((s) => s.togglePerfOverlay);
  const qualitySetting = useQualityStore((s) => s.qualitySetting);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const lightingPreset = useQualityStore((s) => s.lightingPreset);
  const perf = useQualityStore((s) => s.perf);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        e.preventDefault();
        togglePerfOverlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePerfOverlay]);

  if (!show) return null;

  return (
    <aside
      aria-label="Developer Performance Telemetry"
      className="fixed bottom-16 left-4 z-40 w-68 border border-[#E88745]/75 bg-[#0c131b]/94 p-3 font-mono text-[10px] text-[#D9C9A9] shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-xs"
    >
      <div className="flex items-center justify-between border-b border-[#273747] pb-1.5">
        <span className="inline-flex items-center gap-1.5 font-bold text-[#E88745] uppercase">
          <Activity className="h-3 w-3" /> Dev Telemetry [F3]
        </span>
        <button
          type="button"
          aria-label="Close Performance Telemetry"
          onClick={togglePerfOverlay}
          className="text-[#8d9baa] hover:text-[#f3ebdb]"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        <div className="flex justify-between">
          <dt className="text-[#78889a]">FPS</dt>
          <dd className="font-bold text-[#5cd0c3]">{perf.fps}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Frame</dt>
          <dd>{perf.frameTimeMs} ms</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Draws</dt>
          <dd>{perf.drawCalls}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Tris</dt>
          <dd>{perf.triangles.toLocaleString()}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Geoms</dt>
          <dd>{perf.geometries}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Texs</dt>
          <dd>{perf.textures}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Active</dt>
          <dd>{perf.activeChunks} chunks</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#78889a]">Cache/Q</dt>
          <dd>
            {perf.readyChunks} / {perf.loadingChunks}
          </dd>
        </div>
      </dl>

      <div className="mt-2 border-t border-[#273747] pt-1.5 text-[9px] text-[#9bb0c7]">
        <p className="truncate">Region: {perf.playerRegionLabel}</p>
        <p className="uppercase">
          Tier: <strong className="text-[#E88745]">{effectiveTier}</strong> ({qualitySetting}) ·{' '}
          {lightingPreset === 'clear-night' ? 'Clear' : 'Atmos'}
        </p>
      </div>
    </aside>
  );
}
