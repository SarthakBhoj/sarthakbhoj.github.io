import { Activity, Monitor, Moon, Sliders, Sun, X } from 'lucide-react';
import {
  QUALITY_TIER_PARAMS,
  useQualityStore,
  type LightingPreset,
  type QualityTierSetting,
} from '../systems/useQualityStore';

export function QualitySettingsModal() {
  const settingsOpen = useQualityStore((s) => s.settingsOpen);
  const setSettingsOpen = useQualityStore((s) => s.setSettingsOpen);
  const qualitySetting = useQualityStore((s) => s.qualitySetting);
  const effectiveTier = useQualityStore((s) => s.effectiveTier);
  const lightingPreset = useQualityStore((s) => s.lightingPreset);
  const brightness = useQualityStore((s) => s.brightness);
  const showPerfOverlay = useQualityStore((s) => s.showPerfOverlay);

  const setQualitySetting = useQualityStore((s) => s.setQualitySetting);
  const setLightingPreset = useQualityStore((s) => s.setLightingPreset);
  const setBrightness = useQualityStore((s) => s.setBrightness);
  const togglePerfOverlay = useQualityStore((s) => s.togglePerfOverlay);

  if (!settingsOpen) return null;

  const tiers: Array<{ id: QualityTierSetting; label: string; note: string }> = [
    { id: 'auto', label: 'Auto (Recommended)', note: 'Adaptive 6s hysteresis' },
    { id: 'low', label: 'Low', note: '1x DPR · Fast chunks' },
    { id: 'medium', label: 'Medium', note: 'Balanced shadows & LOD' },
    { id: 'high', label: 'High', note: '2K shadows · Subtle glare' },
  ];

  const presets: Array<{
    id: LightingPreset;
    label: string;
    desc: string;
    icon: typeof Moon;
  }> = [
    {
      id: 'atmospheric-night',
      label: 'Atmospheric Night (Default)',
      desc: 'Dark slate architecture with warm amber pools, depth fog & restrained bloom.',
      icon: Moon,
    },
    {
      id: 'clear-night',
      label: 'Clear Night (Accessibility)',
      desc: 'Brighter readable pathways, softer shadows, lower contrast & minimal glare.',
      icon: Sun,
    },
  ];

  const activeParams = QUALITY_TIER_PARAMS[effectiveTier];

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-[#090f16]/85 p-4 backdrop-blur-xs"
      role="dialog"
      aria-label="World Graphics and Lighting Settings"
      onKeyDown={(e) => {
        if (e.code === 'Escape') {
          e.stopPropagation();
          setSettingsOpen(false);
        }
      }}
    >
      <div className="w-full max-w-lg border border-[#E88745]/75 bg-[#101821] text-[#D9C9A9] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <header className="flex items-center justify-between border-b border-[#273747] bg-[#141f2b] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#E88745]" />
            <div>
              <p className="font-mono text-[9px] tracking-[0.2em] text-[#E88745] uppercase">
                Engine Calibration
              </p>
              <h2 className="font-display text-lg font-bold text-[#f3ebdb]">
                Display, Quality &amp; Lighting
              </h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close Settings"
            onClick={() => setSettingsOpen(false)}
            className="flex h-7 w-7 items-center justify-center border border-[#273747] text-[#D9C9A9] hover:border-[#E88745] hover:text-[#E88745]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="space-y-5 p-5">
          {/* Performance Quality Tier */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#E88745] uppercase">
                <Monitor className="h-3.5 w-3.5" /> Quality Tier
              </h3>
              <span className="font-mono text-[9px] text-[#9bb0c7] uppercase">
                Active: {effectiveTier} · Max DPR {activeParams.dprRange[1]}x
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {tiers.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setQualitySetting(t.id)}
                  className={`border px-3 py-2 text-left transition-colors ${
                    qualitySetting === t.id
                      ? 'border-[#E88745] bg-[#E88745]/14 text-[#f3ebdb]'
                      : 'border-[#273747] bg-[#141f2b] text-[#9bb0c7] hover:border-[#3e5872]'
                  }`}
                >
                  <span className="block font-mono text-[10px] font-bold uppercase">
                    {t.label}
                  </span>
                  <span className="mt-0.5 block text-[10px] opacity-80">{t.note}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Lighting Preset */}
          <section>
            <h3 className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#E88745] uppercase">
              Lighting Preset
            </h3>
            <div className="mt-2.5 grid gap-2">
              {presets.map((p) => {
                const Icon = p.icon;
                const active = lightingPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLightingPreset(p.id)}
                    className={`flex items-start gap-3 border p-3 text-left transition-colors ${
                      active
                        ? 'border-[#E88745] bg-[#16212e]'
                        : 'border-[#273747] bg-[#121c27] hover:border-[#3e5872]'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? 'text-[#E88745]' : 'text-[#8d9baa]'
                      }`}
                    />
                    <div>
                      <p className="font-mono text-[10px] font-bold text-[#f3ebdb] uppercase">
                        {p.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9bb0c7]">{p.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Brightness Calibration */}
          <section>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase">
              <label htmlFor="world-brightness" className="font-bold text-[#E88745]">
                World Brightness
              </label>
              <span className="text-[#f3ebdb]">{Math.round(brightness * 100)}%</span>
            </div>
            <input
              id="world-brightness"
              type="range"
              min={0.8}
              max={1.45}
              step={0.05}
              value={brightness}
              onChange={(e) => setBrightness(parseFloat(e.target.value))}
              className="mt-2 w-full accent-[#E88745]"
            />
          </section>

          {/* Developer Perf Telemetry Toggle */}
          <section className="flex items-center justify-between border-t border-[#273747] pt-3.5">
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <Activity className="h-3.5 w-3.5 text-[#E88745]" />
              <div>
                <p className="font-bold text-[#D9C9A9] uppercase">
                  Developer Performance HUD (F3)
                </p>
                <p className="text-[9px] text-[#78889a]">
                  FPS, draw calls, triangles &amp; streamed chunk states
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={togglePerfOverlay}
              className={`border px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                showPerfOverlay
                  ? 'border-[#E88745] bg-[#E88745] text-[#101821]'
                  : 'border-[#273747] bg-[#141f2b] text-[#9bb0c7]'
              }`}
            >
              {showPerfOverlay ? 'Shown' : 'Hidden'}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
