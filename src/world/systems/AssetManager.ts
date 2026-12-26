import type { LocationId } from '../data/locations';

/**
 * Separated from DiscoverySystem so future milestones can lazy-load
 * detailed interior scenes or GLTF assets per destination on demand.
 */
export interface DestinationAssetEntry {
  locationId: LocationId;
  stage: 'exterior-procedural' | 'interior-planned';
  preload: () => Promise<void>;
}

const REGISTRY: Record<LocationId, DestinationAssetEntry> = {
  'central-hub': {
    locationId: 'central-hub',
    stage: 'exterior-procedural',
    preload: async () => {},
  },
  'project-hangar': {
    locationId: 'project-hangar',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'backend-core': {
    locationId: 'backend-core',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'dsa-workstation': {
    locationId: 'dsa-workstation',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'system-design-lab': {
    locationId: 'system-design-lab',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'arcade-sector': {
    locationId: 'arcade-sector',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'personal-archive': {
    locationId: 'personal-archive',
    stage: 'interior-planned',
    preload: async () => {},
  },
  'communication-tower': {
    locationId: 'communication-tower',
    stage: 'interior-planned',
    preload: async () => {},
  },
};

export function getDestinationAssetMeta(id: LocationId): DestinationAssetEntry {
  return REGISTRY[id];
}

export async function ensureDestinationAssets(id: LocationId): Promise<void> {
  await REGISTRY[id].preload();
}
