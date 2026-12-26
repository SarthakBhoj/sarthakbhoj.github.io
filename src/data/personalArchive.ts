import { EDUCATION, LEADERSHIP, PROFILE } from './profile';
import type {
  EducationEntry,
  MilestoneEntry,
  PersonalInterest,
  TimelineEntry,
  LeadershipEntry,
} from '../types/personalArchive';

/**
 * Centralized, editable content for Sector 06 — THE PERSONAL ARCHIVE.
 * Every education stage, leadership role, project reference, and interest
 * is grounded strictly in supplied profile data and inspected repositories.
 * No fabricated years, GPAs, attendance counts, or awards appear here.
 */

export const ARCHIVE_HEADER = {
  title: 'THE PERSONAL ARCHIVE',
  subtitle: 'THE PERSON BEHIND THE SYSTEMS.',
  narrativeSequence: [
    'WHERE I STARTED',
    'WHAT I EXPLORED',
    'WHAT I BUILT',
    'HOW I GREW',
    'WHO I AM',
  ],
};

export const EDUCATION_EXHIBITS: EducationEntry[] = [
  {
    id: 'edu-karad',
    index: '01',
    stageLabel: 'FOUNDATION',
    institution: EDUCATION[1].institution,
    qualification: EDUCATION[1].degree,
    location: EDUCATION[1].location,
    status: 'Completed',
    summary:
      'I started my formal software journey in Karad building core programming habits, relational database schema design, and structured application development.',
    keyFocus: [
      'Programming fundamentals & object-oriented thinking',
      'Relational databases and structured application workflows',
      'Early Android and PHP/MySQL full-stack software builds',
    ],
    linkedNote:
      'Early practical experience here laid the groundwork for builds such as SafeGuardHer (PHP/MySQL) and Android utilities.',
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'Visit Project Hangar' },
      { kind: 'interior', locationId: 'dsa-workstation', label: 'Open DSA Workstation' },
    ],
  },
  {
    id: 'edu-rscoe',
    index: '02',
    stageLabel: 'UNDERGRADUATE DEGREE',
    institution: EDUCATION[0].institution,
    qualification: EDUCATION[0].degree,
    location: EDUCATION[0].location,
    status: 'Pursuing',
    summary:
      'I am currently studying Computer Engineering in Pune, deepening my understanding of server-side architecture, security boundaries, and scalable systems.',
    keyFocus: [
      EDUCATION[0].focus,
      'REST API contracts, JWT security filters, and layered Java backends',
      'Containerized multi-service workflows and data structures practice',
    ],
    linkedNote:
      'This stage connects directly to my backend engineering workbench, distributed systems experiments, and campus leadership.',
    destinations: [
      { kind: 'interior', locationId: 'backend-core', label: 'Enter Backend Core' },
      { kind: 'interior', locationId: 'system-design-lab', label: 'Enter System Design Lab' },
    ],
  },
];

export const LEADERSHIP_EXHIBITS: LeadershipEntry[] = [
  {
    id: 'lead-cosa',
    index: '01',
    organization: LEADERSHIP[0].organization,
    organizationShort: 'COSA · Department Association',
    role: LEADERSHIP[0].role,
    summary:
      'Serving as President of COSA means stepping outside solo terminal work to help organize student technical culture and peer engineering collaboration.',
    responsibilities: [
      LEADERSHIP[0].scope,
      'Supporting departmental initiatives that connect peers around engineering practice',
      'Coordinating student-driven technical sharing across cohorts',
    ],
    destinations: [
      { kind: 'external', url: PROFILE.linkedin, label: 'LinkedIn Profile' },
    ],
  },
  {
    id: 'lead-gdg',
    index: '02',
    organization: LEADERSHIP[1].organization,
    organizationShort: 'GDG on Campus · RSCOE',
    role: LEADERSHIP[1].role,
    summary:
      'As Android Coordinator at GDG on Campus RSCOE, I focus on creating practical mobile development sessions and accessible learning pathways for fellow students.',
    responsibilities: [
      LEADERSHIP[1].scope,
      'Structuring Android learning tracks from app basics toward connected workflows',
      'Connecting community workshops with real mobile architecture patterns',
    ],
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'See ParkPartner in Hangar' },
      { kind: 'external', url: PROFILE.linkedin, label: 'LinkedIn Profile' },
    ],
  },
];

/**
 * Editable Engineering Progression Sequence.
 * Stages represent developmental progression without inventing specific calendar dates.
 */
export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: 'stage-01-diploma',
    stepNumber: '01',
    narrativeChapter: 'WHERE I STARTED',
    title: 'Software Development Education',
    context: 'Government Polytechnic Karad · Completed',
    summary:
      'Started with core programming logic, relational database modeling, and full-stack software discipline during my Diploma in Software Development.',
    technologiesOrProjects: ['Core Programming', 'SQL & Relational Schema', 'Software Lifecycle'],
    statusNote: 'Completed',
    destinations: [
      { kind: 'interior', locationId: 'dsa-workstation', label: 'Open DSA Workstation' },
    ],
  },
  {
    id: 'stage-02-btech',
    stepNumber: '02',
    narrativeChapter: 'WHERE I STARTED',
    title: 'Beginning Computer Engineering',
    context: 'JSPM Rajarshi Shahu College of Engineering, Pune · Pursuing',
    summary:
      'Transitioned into formal Computer Engineering studies in Pune to broaden my architectural foundation alongside active community participation.',
    technologiesOrProjects: ['Computer Engineering', 'Systems Foundations', 'Campus Tech Community'],
    statusNote: 'Pursuing',
    destinations: [
      { kind: 'interior', locationId: 'backend-core', label: 'Explore Backend Core' },
    ],
  },
  {
    id: 'stage-03-android-web',
    stepNumber: '03',
    narrativeChapter: 'WHAT I EXPLORED',
    title: 'Exploring Android & Early Applications',
    context: 'Mobile & Full-Stack Application Builds',
    summary:
      'Built practical user-facing tools across mobile and web before specializing deeper behind the interface.',
    technologiesOrProjects: ['ParkPartner (Android)', 'SafeGuardHer (PHP / MySQL)', 'WorkAbility'],
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'Inspect Early Builds in Hangar' },
    ],
  },
  {
    id: 'stage-04-backend-shift',
    stepNumber: '04',
    narrativeChapter: 'WHAT I EXPLORED',
    title: 'Working with Backend Technologies',
    context: 'Shifting Toward the Engine Behind APIs',
    summary:
      'Found my strongest pull in server-side systems: data boundaries, authentication security, transactional persistence, and clean contract design.',
    technologiesOrProjects: ['Java', 'REST Architecture', 'PostgreSQL', 'MySQL', 'MongoDB'],
    destinations: [
      { kind: 'interior', locationId: 'backend-core', label: 'Enter Backend Core' },
    ],
  },
  {
    id: 'stage-05-spring-boot',
    stepNumber: '05',
    narrativeChapter: 'WHAT I BUILT',
    title: 'Building Spring Boot Applications',
    context: 'Production-Oriented Java Backends',
    summary:
      'Engineered layered Spring Boot backends incorporating JWT filters, BCrypt/TOTP security, JPA persistence, and MongoDB GridFS file storage.',
    technologiesOrProjects: ['Spring Boot', 'Spring Security', 'emas-backend', 'IronWall-Backend'],
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'Inspect EMAS & IronWall' },
      { kind: 'interior', locationId: 'backend-core', label: 'Spring Boot Reactor' },
    ],
  },
  {
    id: 'stage-06-microservices',
    stepNumber: '06',
    narrativeChapter: 'WHAT I BUILT',
    title: 'Exploring Microservices & System Design',
    context: 'Multi-Service Orchestration & Architecture',
    summary:
      'Moved from single backends into multi-service coordination, connecting Spring Boot gateways, ML/AI services, proxies, and containerized orchestration.',
    technologiesOrProjects: ['Trust-Match-A', 'FastAPI ML + Ollama', 'Docker Compose', 'System Design'],
    destinations: [
      { kind: 'interior', locationId: 'system-design-lab', label: 'Open System Design Lab' },
    ],
  },
  {
    id: 'stage-07-larger-projects',
    stepNumber: '07',
    narrativeChapter: 'HOW I GREW',
    title: 'Shipping Multi-Domain Engineering Projects',
    context: 'GitHub (@sarthakBhoj) · 6 Inspected Repositories',
    summary:
      'Assembled a body of work spanning worker verification platforms, vault security services, employee management APIs, parking utilities, hostel security, and accessibility.',
    technologiesOrProjects: ['Trust-Match-A', 'IronWall-Backend', 'emas-backend', 'ParkPartner', 'SafeGuardHer', 'WorkAbility'],
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'Tour All 6 Exhibits' },
    ],
  },
  {
    id: 'stage-08-continuous-growth',
    stepNumber: '08',
    narrativeChapter: 'WHO I AM',
    title: 'Leadership & Continuous Problem Solving',
    context: 'COSA · GDG RSCOE · Two LeetCode Accounts',
    summary:
      'Combining architectural learning with steady algorithmic discipline across two separate LeetCode profiles while contributing to campus engineering communities.',
    technologiesOrProjects: ['CompileDaily', 'bsarthak4u', 'COSA President', 'GDG Android Coordinator'],
    destinations: [
      { kind: 'interior', locationId: 'dsa-workstation', label: 'Open DSA Workstation' },
      { kind: 'external', url: 'https://leetcode.com/u/CompileDaily/', label: 'LeetCode: CompileDaily' },
    ],
  },
];

export const MILESTONE_EXHIBITS: MilestoneEntry[] = [
  {
    id: 'milestone-diploma',
    code: 'MS-01',
    category: 'Academic',
    title: 'Diploma in Software Development Completed',
    verifiedStatus: 'Verified Academic Foundation',
    description:
      'Completed formal software development training at Government Polytechnic Karad, transitioning cleanly into B.Tech Computer Engineering in Pune.',
    supportingFacts: [
      'Government Polytechnic Karad — Completed',
      'JSPM Rajarshi Shahu College of Engineering, Pune — Pursuing B.Tech Computer Engineering',
    ],
    artifactNote:
      'Represented by an abstract stepped sandstone monolith rather than a synthetic grade plaque.',
    destinations: [
      { kind: 'interior', locationId: 'backend-core', label: 'Explore Backend Core' },
    ],
  },
  {
    id: 'milestone-leadership',
    code: 'MS-02',
    category: 'Leadership',
    title: 'Campus Technical Leadership Appointments',
    verifiedStatus: 'Verified Roles · COSA & GDG RSCOE',
    description:
      'Appointed to dual student community leadership positions supporting engineering peers and Android developer learning initiatives.',
    supportingFacts: [
      'President — Computer Engineers Student Association (COSA)',
      'Android Coordinator — Google Developers Group on Campus RSCOE',
    ],
    artifactNote:
      'No unverified headcounts or attendance figures are claimed; displayed purely from profile records.',
    destinations: [
      { kind: 'external', url: PROFILE.linkedin, label: 'Verify on LinkedIn' },
    ],
  },
  {
    id: 'milestone-repos',
    code: 'MS-03',
    category: 'Completed Projects',
    title: 'Six Public Software Engineering Repositories',
    verifiedStatus: 'Verified via GitHub (@sarthakBhoj)',
    description:
      'Built and documented six distinct repositories spanning Java/Spring Boot security & enterprise APIs, multi-service ML verification, Android parking, and web systems.',
    supportingFacts: [
      'Trust-Match-A, IronWall-Backend, emas-backend',
      'ParkPartner, SafeGuardHer, WorkAbility',
    ],
    artifactNote:
      'Abstract steel-and-orange sculptural prism linking directly to every full architecture breakdown inside Sector 01.',
    destinations: [
      { kind: 'interior', locationId: 'project-hangar', label: 'Inspect All 6 in Hangar' },
    ],
  },
  {
    id: 'milestone-dsa',
    code: 'MS-04',
    category: 'Technical Accomplishment',
    title: 'Algorithmic Practice & Architecture Studies',
    verifiedStatus: 'Verified Public Profiles (No Fabricated Metrics)',
    description:
      'Ongoing focus on backend security layers, containerization, and data-structure problem solving maintained publicly across GitHub and two separate LeetCode accounts.',
    supportingFacts: [
      'LeetCode Track 01: CompileDaily (maintained separately)',
      'LeetCode Track 02: bsarthak4u (maintained separately)',
    ],
    artifactNote:
      'No synthetic solve counts are displayed; visit linked profiles directly or launch live practice inside Sector 03.',
    destinations: [
      { kind: 'interior', locationId: 'dsa-workstation', label: 'Launch DSA Workstation' },
      { kind: 'external', url: PROFILE.github, label: 'GitHub Profile' },
    ],
  },
];

export const BEYOND_THE_CODE_EXHIBITS: PersonalInterest[] = [
  {
    id: 'beyond-community',
    index: '01',
    title: 'Building Community & Craft Principles',
    category: 'Active Pursuit',
    description: PROFILE.beyondTheCode[0].detail,
    personalNote: `Engineering philosophy I come back to: "${PROFILE.engineeringPhilosophy}"`,
  },
  {
    id: 'beyond-slot-1',
    index: '02',
    title: 'Personal Note 01 (Ready for Curation)',
    category: 'Editable Exhibit Slot',
    description: PROFILE.beyondTheCode[1].detail,
    isEditablePlaceholder: true,
    sourcePathNote: 'src/data/profile.ts -> PROFILE.beyondTheCode[1] & src/data/personalArchive.ts',
  },
  {
    id: 'beyond-slot-2',
    index: '03',
    title: 'Personal Note 02 (Ready for Curation)',
    category: 'Editable Exhibit Slot',
    description: PROFILE.beyondTheCode[2].detail,
    isEditablePlaceholder: true,
    sourcePathNote: 'src/data/profile.ts -> PROFILE.beyondTheCode[2] & src/data/personalArchive.ts',
  },
];
