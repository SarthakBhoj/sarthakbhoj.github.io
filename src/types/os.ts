export type AppId =
  | 'about'
  | 'projects'
  | 'workbench'
  | 'journal'
  | 'stack'
  | 'journey'
  | 'github'
  | 'leetcode'
  | 'arcade'
  | 'terminal'
  | 'resume'
  | 'contact'
  | 'linkedin';

export type WindowId = AppId | `repo:${string}`;

export type WindowTheme = 'paper' | 'graphite' | 'arcade';

export interface AppDefinition {
  id: AppId;
  index?: string;
  title: string;
  label: string;
  subtitle: string;
  windowTag: string;
  theme: WindowTheme;
  defaultSize: {
    width: number;
    height: number;
  };
  minSize: {
    width: number;
    height: number;
  };
}

export interface WindowState {
  id: WindowId;
  kind: 'app' | 'repo-detail';
  appId?: AppId;
  repoId?: string;
  title: string;
  subtitle: string;
  theme: WindowTheme;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: 'neutral' | 'accent';
}

export interface LeetCodeAccountConfig {
  name: string;
  url: string;
}

export interface BeyondCodeItem {
  label: string;
  detail: string;
  isEditablePlaceholder?: boolean;
}

export interface ProfileConfig {
  name: string;
  displayName: string;
  tagline: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  osName: string;
  role: string;
  headline: string;
  bio: string;
  engineeringPhilosophy: string;
  technicalInterests: string[];
  beyondTheCode: BeyondCodeItem[];
  location: string;
  email: string | null;
  emailHref: string | null;
  phoneDisplay: string | null;
  phoneHref: string | null;
  whatsappHref: string | null;
  github: string;
  githubUsername: string;
  linkedin: string;
  leetcode: LeetCodeAccountConfig[];
  resume: string | null;
}

export interface EducationItem {
  index: string;
  degree: string;
  institution: string;
  location: string;
  status: string;
  focus: string;
}

export interface LeadershipItem {
  index: string;
  role: string;
  organization: string;
  scope: string;
}

export interface StackEntry {
  name: string;
  layer: string;
  role: string;
}

export interface StackLayerGroup {
  tier: 'CORE' | 'ADDITIONAL';
  label: string;
  description: string;
  entries: StackEntry[];
}

export interface JourneyMilestone {
  id: string;
  index: string;
  phase: string;
  title: string;
  organization: string;
  category: 'Education' | 'Engineering' | 'Projects' | 'Leadership';
  summary: string;
  highlights: string[];
  statusLabel?: string;
}

export type ProjectCategory =
  | 'Full-Stack & AI'
  | 'Backend & Security'
  | 'Android & Mobile'
  | 'Safety & Hostel';

export interface ArchitectureFlowNode {
  label: string;
  sublabel: string;
  accent?: boolean;
}

export interface ProjectRepository {
  id: string;
  number: string;
  featured: boolean;
  repoName: string;
  name: string;
  url: string;
  tagline: string;
  description: string;
  descriptionSource:
    | 'Provided & README Verified'
    | 'README & Source Verified'
    | 'Source Code Verified';
  category: ProjectCategory;
  verifiedStatus: string | null;
  defaultBranch: string;
  primaryLanguages: string[];
  technologies: string[];
  overview: string;
  problemStatement: string | null;
  architectureSummary: string[];
  architectureFlow: ArchitectureFlowNode[];
  backendDesign: string[];
  databaseDesign: string[];
  importantModules: string[];
  technicalChallenges: string | null;
  myContribution: string | null;
  liveDemoUrl: string | null;
  editableNote: string;
  motif: 'blueprint' | 'security' | 'enterprise' | 'mobility' | 'safety' | 'access';
}

export interface GitHubUserProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepoApiItem {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  homepage: string | null;
  topics: string[];
}

export interface LeetCodeTopicStat {
  tagName: string;
  problemsSolved: number;
}

export interface LeetCodeAccountSnapshot {
  username: string;
  url: string;
  snapshotDate: string;
  sourceLabel: string;
  ranking: number | null;
  reputation: number | null;
  totalSolved: number | null;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  acceptedSubmissions: number | null;
  totalSubmissions: number | null;
  acceptanceRatePercent: number | null;
  topTopics: LeetCodeTopicStat[];
  activityNote: string;
}

export type WorkbenchStatus = 'IMPLEMENTED' | 'PRACTICED' | 'EXPLORING';

export interface SpringLabEntry {
  id: string;
  index: string;
  title: string;
  repoRef: string;
  status: WorkbenchStatus;
  summary: string;
  keyAnnotations: string[];
  snippet: string;
  note: string;
}

export interface SystemDesignNode {
  id: string;
  label: string;
  layer: string;
  status: WorkbenchStatus;
  repoRef: string;
  responsibility: string;
  details: string[];
}

export interface DevJournalEntry {
  id: string;
  code: string;
  category: 'Architecture' | 'Backend Audit' | 'Learning' | 'Editable Slot';
  status: WorkbenchStatus;
  title: string;
  context: string;
  body: string;
  isEditable?: boolean;
}
