import type { BoxCollider } from '../../controls/CollisionWorld';
import type { ExhibitDefinition } from '../../../types/personalArchive';

export const ARCHIVE_BOUNDS = {
  minX: -17.0,
  maxX: 17.0,
  minZ: -13.0,
  maxZ: 13.0,
};

/**
 * Physical Voxel Museum Exhibits spanning 5 exhibition zones:
 * - Central Spine (03): Engineering Timeline (8 stage pylons -> inspectable individually + overview)
 * - SW Wing (01): Education Hall (Govt. Polytechnic Karad, JSPM RSCOE)
 * - NW Wing (02): Leadership Wing (COSA President, GDG on Campus RSCOE Android Coordinator)
 * - NE Wing (04): Milestone Gallery (Academic & Leadership Monolith, Engineering Repositories Prism)
 * - SE Alcove (05): Beyond the Code (Community & Philosophy Hearth, Editable Personal Slots)
 */
export const ARCHIVE_EXHIBITS: ExhibitDefinition[] = [
  // ── EXHIBITION 01 — EDUCATION HALL (West-South) ─────────────────────────
  {
    id: 'edu-karad',
    area: 'education-hall',
    areaLabel: 'Exhibition 01 — Education Hall',
    chapterBanner: 'WHERE I STARTED',
    code: 'EXHIBIT 01A · EDUCATION',
    kicker: 'EXHIBIT 01 — EDUCATION',
    title: 'Government Polytechnic Karad',
    subtitle: 'Diploma in Software Development · Completed',
    position: [-12.2, 0, 7.6],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-8.6, 1.85, 7.6],
    cameraYaw: Math.PI / 2,
    cameraPitch: -0.04,
  },
  {
    id: 'edu-rscoe',
    area: 'education-hall',
    areaLabel: 'Exhibition 01 — Education Hall',
    chapterBanner: 'WHERE I STARTED',
    code: 'EXHIBIT 01B · EDUCATION',
    kicker: 'EXHIBIT 01 — EDUCATION',
    title: 'JSPM Rajarshi Shahu College of Engineering',
    subtitle: 'B.Tech in Computer Engineering · Pune · Pursuing',
    position: [-12.2, 0, 2.2],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-8.6, 1.85, 2.2],
    cameraYaw: Math.PI / 2,
    cameraPitch: -0.04,
  },

  // ── EXHIBITION 02 — LEADERSHIP WING (West-North) ────────────────────────
  {
    id: 'lead-cosa',
    area: 'leadership-wing',
    areaLabel: 'Exhibition 02 — Leadership Wing',
    chapterBanner: 'HOW I GREW',
    code: 'EXHIBIT 02A · LEADERSHIP',
    kicker: 'EXHIBIT 02 — LEADERSHIP',
    title: 'Computer Engineers Student Association (COSA)',
    subtitle: 'President · Student Engineering Initiatives',
    position: [-12.2, 0, -3.6],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-8.6, 1.85, -3.6],
    cameraYaw: Math.PI / 2,
    cameraPitch: -0.04,
  },
  {
    id: 'lead-gdg',
    area: 'leadership-wing',
    areaLabel: 'Exhibition 02 — Leadership Wing',
    chapterBanner: 'HOW I GREW',
    code: 'EXHIBIT 02B · LEADERSHIP',
    kicker: 'EXHIBIT 02 — LEADERSHIP',
    title: 'GDG on Campus RSCOE',
    subtitle: 'Android Coordinator · Workshops & Tracks',
    position: [-12.2, 0, -9.0],
    facingYaw: Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [-8.6, 1.85, -9.0],
    cameraYaw: Math.PI / 2,
    cameraPitch: -0.04,
  },

  // ── EXHIBITION 03 — ENGINEERING TIMELINE (Central Axis Walkway) ─────────
  {
    id: 'timeline-walkway',
    area: 'engineering-timeline',
    areaLabel: 'Exhibition 03 — Engineering Timeline',
    chapterBanner: 'WHAT I EXPLORED',
    code: 'EXHIBIT 03 · TIMELINE',
    kicker: 'EXHIBIT 03 — ENGINEERING TIMELINE',
    title: 'Chronology & Stage Explorer (8 Stages)',
    subtitle: 'From Software Foundations to Multi-Service Spring Boot Architecture',
    position: [0, 0, -1.6],
    facingYaw: 0,
    interactionRadius: 5.8,
    cameraPos: [0, 2.25, 4.4],
    cameraYaw: 0,
    cameraPitch: -0.08,
  },

  // ── EXHIBITION 04 — MILESTONE GALLERY (East-North) ──────────────────────
  {
    id: 'milestone-foundations',
    area: 'milestone-gallery',
    areaLabel: 'Exhibition 04 — Milestone Gallery',
    chapterBanner: 'WHAT I BUILT',
    code: 'EXHIBIT 04A · MILESTONES',
    kicker: 'EXHIBIT 04 — MILESTONE GALLERY',
    title: 'Academic & Leadership Milestones',
    subtitle: 'Abstract Sandstone Monolith · Verified Records Only',
    position: [12.2, 0, -9.0],
    facingYaw: -Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [8.6, 1.9, -9.0],
    cameraYaw: -Math.PI / 2,
    cameraPitch: -0.05,
  },
  {
    id: 'milestone-systems',
    area: 'milestone-gallery',
    areaLabel: 'Exhibition 04 — Milestone Gallery',
    chapterBanner: 'WHAT I BUILT',
    code: 'EXHIBIT 04B · MILESTONES',
    kicker: 'EXHIBIT 04 — MILESTONE GALLERY',
    title: 'Repositories & Problem-Solving Tracks',
    subtitle: 'Abstract Catalyst Sculpture · 6 Verified Builds & Dual LeetCode Tracks',
    position: [12.2, 0, -3.6],
    facingYaw: -Math.PI / 2,
    interactionRadius: 3.1,
    cameraPos: [8.6, 1.9, -3.6],
    cameraYaw: -Math.PI / 2,
    cameraPitch: -0.05,
  },

  // ── EXHIBITION 05 — BEYOND THE CODE (East-South Hearth Alcove) ──────────
  {
    id: 'beyond-hearth',
    area: 'beyond-the-code',
    areaLabel: 'Exhibition 05 — Beyond the Code',
    chapterBanner: 'WHO I AM',
    code: 'EXHIBIT 05 · BEYOND THE CODE',
    kicker: 'EXHIBIT 05 — BEYOND THE CODE',
    title: 'Philosophy, Community & Personal Notes',
    subtitle: 'Cedar Sanctuary Alcove · Profile-Driven & Editable',
    position: [12.2, 0, 5.2],
    facingYaw: -Math.PI / 2,
    interactionRadius: 3.4,
    cameraPos: [8.2, 1.8, 5.2],
    cameraYaw: -Math.PI / 2,
    cameraPitch: -0.06,
  },
];

// Normalize exact yaw looking from cameraPos -> exhibit.position (-Z forward)
for (const ex of ARCHIVE_EXHIBITS) {
  const dx = ex.position[0] - ex.cameraPos[0];
  const dz = ex.position[2] - ex.cameraPos[2];
  ex.cameraYaw = Math.atan2(-dx, -dz);
}

export const ARCHIVE_EXHIBITS_BY_ID: Record<string, ExhibitDefinition> =
  Object.fromEntries(ARCHIVE_EXHIBITS.map((ex) => [ex.id, ex]));

/**
 * 8 physical timeline stage markers distributed cleanly along the central aisle
 * so walking from south entrance (z = +8) toward north atrium (z = -9) highlights
 * each chronological progression step sequentially.
 */
export const TIMELINE_STAGE_PADS: Array<{
  stageId: string;
  stepNumber: string;
  title: string;
  position: [number, number, number];
}> = [
  { stageId: 'stage-01-diploma', stepNumber: '01', title: 'Software Dev Education', position: [-2.1, 0, 7.2] },
  { stageId: 'stage-02-btech', stepNumber: '02', title: 'B.Tech Computer Eng', position: [2.1, 0, 5.2] },
  { stageId: 'stage-03-android-web', stepNumber: '03', title: 'Android & Early Apps', position: [-2.1, 0, 3.2] },
  { stageId: 'stage-04-backend-shift', stepNumber: '04', title: 'Backend Technologies', position: [2.1, 0, 1.2] },
  { stageId: 'stage-05-spring-boot', stepNumber: '05', title: 'Spring Boot & Security', position: [-2.1, 0, -1.6] },
  { stageId: 'stage-06-microservices', stepNumber: '06', title: 'Microservices & Design', position: [2.1, 0, -3.8] },
  { stageId: 'stage-07-larger-projects', stepNumber: '07', title: '6 Engineering Repos', position: [-2.1, 0, -6.0] },
  { stageId: 'stage-08-continuous-growth', stepNumber: '08', title: 'Leadership & DSA', position: [2.1, 0, -8.2] },
];

export const ARCHIVE_COLLIDERS: BoxCollider[] = [
  // Education Hall plinths
  { id: 'ex-edu-karad', minX: -13.3, maxX: -11.0, minZ: 6.4, maxZ: 8.8 },
  { id: 'ex-edu-rscoe', minX: -13.3, maxX: -11.0, minZ: 1.0, maxZ: 3.4 },
  // Leadership Wing installations
  { id: 'ex-lead-cosa', minX: -13.3, maxX: -11.0, minZ: -4.8, maxZ: -2.4 },
  { id: 'ex-lead-gdg', minX: -13.3, maxX: -11.0, minZ: -10.2, maxZ: -7.8 },
  // Central Timeline Monument Anchor
  { id: 'ex-timeline-monolith', minX: -0.95, maxX: 0.95, minZ: -2.45, maxZ: -0.75 },
  // Milestone Gallery sculptural pedestals
  { id: 'ex-mile-foundations', minX: 11.0, maxX: 13.3, minZ: -10.2, maxZ: -7.8 },
  { id: 'ex-mile-systems', minX: 11.0, maxX: 13.3, minZ: -4.8, maxZ: -2.4 },
  // Beyond the Code cedar hearth & console table
  { id: 'ex-beyond-hearth', minX: 10.8, maxX: 13.5, minZ: 3.8, maxZ: 6.6 },
  // Structural inner colonnade pillars framing the central nave cleanly between wings
  { id: 'pillar-sw', minX: -6.4, maxX: -5.2, minZ: 9.6, maxZ: 10.8 },
  { id: 'pillar-se', minX: 5.2, maxX: 6.4, minZ: 9.6, maxZ: 10.8 },
  { id: 'pillar-cw', minX: -6.4, maxX: -5.2, minZ: -1.2, maxZ: 0.0 },
  { id: 'pillar-ce', minX: 5.2, maxX: 6.4, minZ: -1.2, maxZ: 0.0 },
  { id: 'pillar-nw', minX: -6.4, maxX: -5.2, minZ: -11.8, maxZ: -10.6 },
  { id: 'pillar-ne', minX: 5.2, maxX: 6.4, minZ: -11.8, maxZ: -10.6 },
];

export function resolveArchiveMovement(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const r = 0.55;
  const hits = (x: number, z: number) => {
    if (
      x - r < ARCHIVE_BOUNDS.minX ||
      x + r > ARCHIVE_BOUNDS.maxX ||
      z - r < ARCHIVE_BOUNDS.minZ ||
      z + r > ARCHIVE_BOUNDS.maxZ
    ) {
      return true;
    }
    for (const c of ARCHIVE_COLLIDERS) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        return true;
      }
    }
    return false;
  };

  let nx = currentX;
  let nz = currentZ;
  if (!hits(targetX, currentZ)) nx = targetX;
  if (!hits(nx, targetZ)) nz = targetZ;
  return [nx, nz];
}
