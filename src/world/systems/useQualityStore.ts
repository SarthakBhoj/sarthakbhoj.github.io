import { create } from 'zustand';

export type QualityTierSetting = 'auto' | 'low' | 'medium' | 'high';
export type ResolvedQualityTier = 'low' | 'medium' | 'high';
export type LightingPreset = 'atmospheric-night' | 'clear-night';

interface PersistedGraphicsPrefs {
  qualitySetting: QualityTierSetting;
  lightingPreset: LightingPreset;
  brightness: number;
}

const STORAGE_KEY = 'sarthak_os_graphics_v1';

function loadPrefs(): PersistedGraphicsPrefs {
  if (typeof window === 'undefined') {
    return {
      qualitySetting: 'auto',
      lightingPreset: 'atmospheric-night',
      brightness: 1.08,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        qualitySetting: 'auto',
        lightingPreset: 'atmospheric-night',
        brightness: 1.08,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedGraphicsPrefs>;
    return {
      qualitySetting:
        parsed.qualitySetting === 'low' ||
        parsed.qualitySetting === 'medium' ||
        parsed.qualitySetting === 'high' ||
        parsed.qualitySetting === 'auto'
          ? parsed.qualitySetting
          : 'auto',
      lightingPreset:
        parsed.lightingPreset === 'clear-night'
          ? 'clear-night'
          : 'atmospheric-night',
      brightness:
        typeof parsed.brightness === 'number'
          ? Math.max(0.8, Math.min(1.5, parsed.brightness))
          : 1.08,
    };
  } catch {
    return {
      qualitySetting: 'auto',
      lightingPreset: 'atmospheric-night',
      brightness: 1.08,
    };
  }
}

function savePrefs(prefs: PersistedGraphicsPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota
  }
}

export interface QualityPresetParams {
  dprRange: [number, number];
  shadowsEnabled: boolean;
  shadowMapSize: number;
  ring0ActiveRadius: number;
  ring1PreloadRadius: number;
  chunkUnloadRadius: number;
  lodNearDist: number;
  lodMediumDist: number;
  starCount: number;
  bloomEnabled: boolean;
}

export const QUALITY_TIER_PARAMS: Record<ResolvedQualityTier, QualityPresetParams> = {
  low: {
    dprRange: [1, 1],
    shadowsEnabled: false,
    shadowMapSize: 512,
    ring0ActiveRadius: 26,
    ring1PreloadRadius: 44,
    chunkUnloadRadius: 58,
    lodNearDist: 28,
    lodMediumDist: 52,
    starCount: 160,
    bloomEnabled: false,
  },
  medium: {
    dprRange: [1, 1.35],
    shadowsEnabled: true,
    shadowMapSize: 1024,
    ring0ActiveRadius: 36,
    ring1PreloadRadius: 58,
    chunkUnloadRadius: 76,
    lodNearDist: 38,
    lodMediumDist: 68,
    starCount: 280,
    bloomEnabled: false,
  },
  high: {
    dprRange: [1, 1.75],
    shadowsEnabled: true,
    shadowMapSize: 2048,
    ring0ActiveRadius: 52,
    ring1PreloadRadius: 78,
    chunkUnloadRadius: 102,
    lodNearDist: 48,
    lodMediumDist: 86,
    starCount: 420,
    bloomEnabled: true,
  },
};

export interface PerfSnapshot {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  activeChunks: number;
  loadingChunks: number;
  readyChunks: number;
  playerRegionLabel: string;
}

const initialPrefs = loadPrefs();

interface QualityStore {
  qualitySetting: QualityTierSetting;
  effectiveTier: ResolvedQualityTier;
  lightingPreset: LightingPreset;
  brightness: number;
  showPerfOverlay: boolean;
  settingsOpen: boolean;
  lastTierSwitchAt: number;
  perf: PerfSnapshot;

  setQualitySetting: (setting: QualityTierSetting) => void;
  setEffectiveTierFromAuto: (tier: ResolvedQualityTier, nowMs: number) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  setBrightness: (val: number) => void;
  togglePerfOverlay: () => void;
  setShowPerfOverlay: (show: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  updatePerf: (partial: Partial<PerfSnapshot>) => void;
}

const AUTO_COOLDOWN_MS = 6000;

export const useQualityStore = create<QualityStore>((set, get) => ({
  qualitySetting: initialPrefs.qualitySetting,
  effectiveTier:
    initialPrefs.qualitySetting === 'auto' ? 'medium' : initialPrefs.qualitySetting,
  lightingPreset: initialPrefs.lightingPreset,
  brightness: initialPrefs.brightness,
  showPerfOverlay: false,
  settingsOpen: false,
  lastTierSwitchAt: 0,
  perf: {
    fps: 60,
    frameTimeMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    activeChunks: 0,
    loadingChunks: 0,
    readyChunks: 0,
    playerRegionLabel: '00 Central Hub',
  },

  setQualitySetting: (qualitySetting) => {
    const state = get();
    savePrefs({
      qualitySetting,
      lightingPreset: state.lightingPreset,
      brightness: state.brightness,
    });
    set({
      qualitySetting,
      effectiveTier:
        qualitySetting === 'auto' ? state.effectiveTier : qualitySetting,
    });
  },

  setEffectiveTierFromAuto: (tier, nowMs) => {
    const state = get();
    if (state.qualitySetting !== 'auto') return;
    if (state.effectiveTier === tier) return;
    if (nowMs - state.lastTierSwitchAt < AUTO_COOLDOWN_MS) return;
    set({ effectiveTier: tier, lastTierSwitchAt: nowMs });
  },

  setLightingPreset: (lightingPreset) => {
    const state = get();
    savePrefs({
      qualitySetting: state.qualitySetting,
      lightingPreset,
      brightness: state.brightness,
    });
    set({ lightingPreset });
  },

  setBrightness: (val) => {
    const brightness = Math.max(0.8, Math.min(1.5, Number(val.toFixed(2))));
    const state = get();
    savePrefs({
      qualitySetting: state.qualitySetting,
      lightingPreset: state.lightingPreset,
      brightness,
    });
    set({ brightness });
  },

  togglePerfOverlay: () => set((s) => ({ showPerfOverlay: !s.showPerfOverlay })),
  setShowPerfOverlay: (show) => set({ showPerfOverlay: show }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  updatePerf: (partial) => set((s) => ({ perf: { ...s.perf, ...partial } })),
}));
