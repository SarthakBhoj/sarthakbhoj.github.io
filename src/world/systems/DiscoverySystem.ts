import type { LocationId } from '../data/locations';

export interface WorldProgressData {
  discoveredLocations: LocationId[];
  lastVisitedLocation: LocationId;
}

const STORAGE_KEY = 'sarthak_os_world_progress_v1';

const DEFAULT_PROGRESS: WorldProgressData = {
  discoveredLocations: ['central-hub'],
  lastVisitedLocation: 'central-hub',
};

export function loadWorldProgress(): WorldProgressData {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<WorldProgressData>;
    const list = Array.isArray(parsed.discoveredLocations)
      ? parsed.discoveredLocations
      : ['central-hub'];
    const unique = Array.from(
      new Set<LocationId>(['central-hub', ...(list as LocationId[])])
    );
    return {
      discoveredLocations: unique,
      lastVisitedLocation: parsed.lastVisitedLocation ?? 'central-hub',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveWorldProgress(data: WorldProgressData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
