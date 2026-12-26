import type { LocationId } from '../world/data/locations';

export type ExhibitionAreaId =
  | 'education-hall'
  | 'leadership-wing'
  | 'engineering-timeline'
  | 'milestone-gallery'
  | 'beyond-the-code';

export type DestinationJumpTarget =
  | {
      kind: 'interior';
      locationId: LocationId;
      label: string;
    }
  | {
      kind: 'external';
      url: string;
      label: string;
    };

export interface EducationEntry {
  id: 'edu-karad' | 'edu-rscoe';
  index: string;
  stageLabel: string;
  institution: string;
  qualification: string;
  location: string;
  status: 'Completed' | 'Pursuing';
  summary: string;
  keyFocus: string[];
  linkedNote: string;
  destinations: DestinationJumpTarget[];
}

export interface LeadershipEntry {
  id: 'lead-cosa' | 'lead-gdg';
  index: string;
  organization: string;
  organizationShort: string;
  role: string;
  summary: string;
  responsibilities: string[];
  destinations: DestinationJumpTarget[];
}

export interface TimelineEntry {
  id: string;
  stepNumber: string;
  narrativeChapter: string;
  title: string;
  context: string;
  summary: string;
  technologiesOrProjects: string[];
  statusNote?: string;
  destinations: DestinationJumpTarget[];
}

export interface MilestoneEntry {
  id: string;
  code: string;
  category:
    | 'Academic'
    | 'Leadership'
    | 'Completed Projects'
    | 'Technical Accomplishment';
  title: string;
  verifiedStatus: string;
  description: string;
  supportingFacts: string[];
  artifactNote: string;
  destinations: DestinationJumpTarget[];
}

export interface PersonalInterest {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  personalNote?: string;
  isEditablePlaceholder?: boolean;
  sourcePathNote?: string;
}

export interface ExhibitDefinition {
  id: string;
  area: ExhibitionAreaId;
  areaLabel: string;
  chapterBanner: string;
  code: string;
  kicker: string;
  title: string;
  subtitle: string;
  position: [number, number, number];
  facingYaw: number;
  interactionRadius: number;
  cameraPos: [number, number, number];
  cameraYaw: number;
  cameraPitch: number;
}
