import type { AppId } from '../../types/os';

export type LocationId =
  | 'central-hub'
  | 'project-hangar'
  | 'backend-core'
  | 'dsa-workstation'
  | 'system-design-lab'
  | 'arcade-sector'
  | 'personal-archive'
  | 'communication-tower';

export interface WorldLocation {
  id: LocationId;
  code: string;
  name: string;
  districtName: string;
  category: string;
  shortDesc: string;
  milestoneNote: string;
  position: [number, number, number];
  interactionPoint: [number, number, number];
  interactionRadius: number;
  spawnPoint: [number, number, number];
  spawnYaw: number; // radians; 0 faces -Z (North)
  linkedAppId?: AppId;
  accent?: boolean;
  isSpawnHub?: boolean;
}

export const WORLD_RADIUS = 62;
export const PLAYER_EYE_HEIGHT = 1.68;

/**
 * Single source of truth for all eight Dark Voxel World districts & landmarks.
 * Organically arranged across varied elevations and waterfronts.
 */
export const WORLD_LOCATIONS: WorldLocation[] = [
  {
    id: 'central-hub',
    code: '00',
    name: 'Engineering Hub',
    districtName: 'Central District',
    category: 'Region A · Central Plaza',
    shortDesc: 'Stepped basalt bastion plaza and suspended voxel compass beacon.',
    milestoneNote: 'Winding slate roads and bridges radiate organically across all seven districts.',
    position: [0, 0, 0],
    interactionPoint: [0, 0, 4.6],
    interactionRadius: 5.5,
    spawnPoint: [0, PLAYER_EYE_HEIGHT, 11.5],
    spawnYaw: 0,
    linkedAppId: 'about',
    isSpawnHub: true,
  },
  {
    id: 'project-hangar',
    code: '01',
    name: 'Project Hangar',
    districtName: 'Industrial District',
    category: 'Region B · Freight & Exhibition',
    shortDesc: 'Steel-ribbed voxel gantry hangar across the West Industrial Bridge.',
    milestoneNote:
      'Houses Trust-Match-A, IronWall-Backend, emas-backend, ParkPartner, SafeGuardHer, and WorkAbility.',
    position: [-34, 0, -16],
    interactionPoint: [-25.5, 0, -13.5],
    interactionRadius: 5.8,
    spawnPoint: [-22.5, PLAYER_EYE_HEIGHT, -12.0],
    spawnYaw: 1.25,
    linkedAppId: 'projects',
  },
  {
    id: 'backend-core',
    code: '02',
    name: 'Backend Core',
    districtName: 'Technical Core',
    category: 'Region C · Reactor Vault',
    shortDesc: 'Obsidian server monolith beyond the Core Concourse tunnel arch.',
    milestoneNote:
      'Interactive Spring Boot Reactor & 6 backend subsystem consoles (Java, DI, REST, JWT, JPA, Mesh).',
    position: [30, 0, -24],
    interactionPoint: [22.2, 0, -18.8],
    interactionRadius: 5.8,
    spawnPoint: [19.0, PLAYER_EYE_HEIGHT, -16.8],
    spawnYaw: -0.95,
    linkedAppId: 'workbench',
  },
  {
    id: 'dsa-workstation',
    code: '03',
    name: 'DSA Workstation',
    districtName: 'Programming Quarter',
    category: 'Region E · Coder Studio',
    shortDesc: 'Timber-trimmed voxel study hall illuminated by warm coding monitors.',
    milestoneNote:
      'Enter to physically sit at the desk and run Java Two Sum challenges inside CodeWorkspace.',
    position: [-28, 0, 14],
    interactionPoint: [-20.5, 0, 11.2],
    interactionRadius: 5.5,
    spawnPoint: [-18.2, PLAYER_EYE_HEIGHT, 10.2],
    spawnYaw: 1.88,
    linkedAppId: 'leetcode',
  },
  {
    id: 'system-design-lab',
    code: '04',
    name: 'System Design Lab',
    districtName: 'Research Plateau',
    category: 'Region D · Elevated Terrace',
    shortDesc: 'Elevated +2m slate laboratory linked by network conduits and terrace steps.',
    milestoneNote:
      'Houses the interactive node-edge Architecture Simulator, Packet Tracer & Failure Injection Lab.',
    position: [38, 2, 10],
    interactionPoint: [28.2, 2, 9.2],
    interactionRadius: 5.8,
    spawnPoint: [25.5, 1.5 + PLAYER_EYE_HEIGHT, 8.6],
    spawnYaw: -1.68,
    linkedAppId: 'stack',
  },
  {
    id: 'arcade-sector',
    code: '05',
    name: 'Arcade Sector',
    districtName: 'Entertainment Pit',
    category: 'Region F · Sunken Courtyard',
    shortDesc: 'Sunken -1m underground voxel bay housing playable Stacktrace & Packet Run machines.',
    milestoneNote:
      'Playable debugging and packet-survival cabinets with local high scores & achievements.',
    position: [-14, -1, 38],
    interactionPoint: [-13.2, -1, 29.8],
    interactionRadius: 5.5,
    spawnPoint: [-12.2, -0.5 + PLAYER_EYE_HEIGHT, 26.8],
    spawnYaw: 2.95,
    linkedAppId: 'arcade',
    accent: true,
  },
  {
    id: 'personal-archive',
    code: '06',
    name: 'Personal Archive',
    districtName: 'Archive Sanctuary',
    category: 'Region G · Colonaded Gallery',
    shortDesc: 'Warm sandstone & slate cloister overlooking the South Sanctuary Bridge.',
    milestoneNote:
      'Enter the 5-wing voxel museum: Education Hall, Leadership Wing, Engineering Timeline, Milestone Gallery & Beyond the Code.',
    position: [22, 0.5, 34],
    interactionPoint: [17.2, 0.5, 26.8],
    interactionRadius: 5.6,
    spawnPoint: [15.0, PLAYER_EYE_HEIGHT, 24.4],
    spawnYaw: -2.42,
    linkedAppId: 'journey',
  },
  {
    id: 'communication-tower',
    code: '07',
    name: 'Communication Tower',
    districtName: 'Communication Ridge',
    category: 'Region H · Elevated Beacon (+4m)',
    shortDesc: 'High +4m northern ridge spire visible across the entire midnight world.',
    milestoneNote:
      'Enter the 5-station citadel & upper Observation Deck: Resume, GitHub, LinkedIn, LeetCode, Email/Phone/WhatsApp & World Telemetry.',
    position: [-4, 4, -48],
    interactionPoint: [-4, 4, -38.8],
    interactionRadius: 6.2,
    spawnPoint: [-4, 4 + PLAYER_EYE_HEIGHT, -35.8],
    spawnYaw: 0,
    linkedAppId: 'contact',
    accent: true,
  },
];

export const LOCATIONS_BY_ID: Record<LocationId, WorldLocation> =
  WORLD_LOCATIONS.reduce(
    (acc, loc) => {
      acc[loc.id] = loc;
      return acc;
    },
    {} as Record<LocationId, WorldLocation>
  );
