import type {
  EducationItem,
  JourneyMilestone,
  LeadershipItem,
  ProfileConfig,
  StackLayerGroup,
} from '../types/os';

/**
 * Centralized identity & studio configuration for Sarthak.OS.
 * Edit display copy, status note, Beyond the Code entries, email, or resume
 * path right here without modifying UI components.
 */
export const PROFILE: ProfileConfig = {
  name: 'Sarthak Bhoj',
  displayName: 'SARTHAK BHOJ',
  tagline: 'I build the systems behind the interface.',
  title: 'Java Backend Developer',
  subtitle: 'Computer Engineering Student',
  statusLabel: 'Currently building, learning and experimenting.',
  osName: 'Sarthak.OS',
  role: 'Java Backend Developer & Computer Engineering Student',
  headline:
    'Focused on backend architecture, clean API contracts, and software that stays dependable under the surface.',
  bio: 'I am a Computer Engineering student at JSPM Rajarshi Shahu College of Engineering, Pune, with a Diploma in Software Development from Government Polytechnic Karad. My engineering work centers on Java, Spring Boot, REST API design, security layers, and relational and document databases.',
  engineeringPhilosophy:
    'Keep boundaries explicit, validate inputs at the edge, model data around the domain rather than the UI, and prefer readable layered architecture over clever shortcuts.',
  technicalInterests: [
    'Spring Boot & layered REST APIs',
    'Authentication, JWT & application security',
    'Relational (PostgreSQL / MySQL) & document (MongoDB) modeling',
    'Containerized multi-service workflows with Docker',
    'Data structures & algorithmic problem solving',
  ],
  beyondTheCode: [
    {
      label: 'Campus Engineering Community',
      detail:
        'Organizing peer initiatives as President of the Computer Engineers Student Association (COSA) and coordinating Android learning tracks with GDG on Campus RSCOE.',
    },
    {
      label: 'Personal Note 01 (Editable)',
      detail:
        'Add interests outside software engineering here via src/data/profile.ts -> beyondTheCode.',
      isEditablePlaceholder: true,
    },
    {
      label: 'Personal Note 02 (Editable)',
      detail:
        'Reserve this slot for books, design references, sports, or creative pursuits you want visitors to know about.',
      isEditablePlaceholder: true,
    },
  ],
  location: 'Pune, India',
  email: 'bsarthak4u@gmail.com',
  emailHref: 'mailto:bsarthak4u@gmail.com',
  phoneDisplay: '+91 8468841355',
  phoneHref: 'tel:+918468841355',
  whatsappHref: 'https://wa.me/918468841355',
  github: 'https://github.com/sarthakBhoj',
  githubUsername: 'sarthakBhoj',
  linkedin: 'https://www.linkedin.com/in/sarthakbhoj/',
  leetcode: [
    {
      name: 'CompileDaily',
      url: 'https://leetcode.com/u/CompileDaily/',
    },
    {
      name: 'bsarthak4u',
      url: 'https://leetcode.com/u/bsarthak4u/',
    },
  ],
  resume: `${import.meta.env?.BASE_URL ?? '/'}SARTHAK%20CV%20SWE.pdf`,
};

/**
 * Shared alias exposing verified professional links without duplicating URLs across UI surfaces.
 */
export const professionalLinks = {
  name: PROFILE.name,
  title: PROFILE.title,
  email: PROFILE.email ?? 'bsarthak4u@gmail.com',
  phoneDisplay: PROFILE.phoneDisplay ?? '+91 8468841355',
  phoneHref: PROFILE.phoneHref ?? 'tel:+918468841355',
  emailHref: PROFILE.emailHref ?? 'mailto:bsarthak4u@gmail.com',
  whatsappHref: PROFILE.whatsappHref ?? 'https://wa.me/918468841355',
  github: PROFILE.github,
  linkedin: PROFILE.linkedin,
  leetcode: {
    compileDaily: PROFILE.leetcode[0].url,
    bsarthak4u: PROFILE.leetcode[1].url,
  },
  resume: PROFILE.resume,
} as const;

export const EDUCATION: EducationItem[] = [
  {
    index: '01',
    degree: 'B.Tech in Computer Engineering',
    institution: 'JSPM Rajarshi Shahu College of Engineering',
    location: 'Pune',
    status: 'Pursuing',
    focus:
      'Computer engineering foundations, backend systems architecture, and applied software development.',
  },
  {
    index: '02',
    degree: 'Diploma in Software Development',
    institution: 'Government Polytechnic Karad',
    location: 'Karad',
    status: 'Completed',
    focus:
      'Core programming, databases, mobile development, and structured software engineering.',
  },
];

export const LEADERSHIP: LeadershipItem[] = [
  {
    index: '01',
    role: 'President',
    organization: 'Computer Engineers Student Association (COSA)',
    scope:
      'Leading departmental student initiatives, peer collaboration, and technical community activities.',
  },
  {
    index: '02',
    role: 'Android Coordinator',
    organization: 'Google Developers Group on Campus RSCOE',
    scope:
      'Coordinating Android developer sessions, workshops, and campus learning tracks.',
  },
];

/**
 * Intentionally contains NO proficiency percentages or fabricated ratings.
 */
export const STACK_LAYERS: StackLayerGroup[] = [
  {
    tier: 'CORE',
    label: 'Core Backend Stack',
    description:
      'Primary technologies used to design, secure, persist, and package server-side applications.',
    entries: [
      {
        name: 'Java',
        layer: 'Language',
        role: 'Primary backend and Android development language across inspected repositories.',
      },
      {
        name: 'Spring Boot',
        layer: 'Framework',
        role: 'Powers REST services in emas-backend, IronWall-Backend, and Trust-Match-A.',
      },
      {
        name: 'REST APIs',
        layer: 'Interface',
        role: 'Stateless resource endpoints with DTO boundaries and validation.',
      },
      {
        name: 'Spring Security',
        layer: 'Security',
        role: 'JWT authentication filters, role-based access control, and BCrypt hashing.',
      },
      {
        name: 'JPA / Hibernate',
        layer: 'Persistence',
        role: 'Relational entity mapping and repository queries for PostgreSQL workflows.',
      },
      {
        name: 'Microservices',
        layer: 'Architecture',
        role: 'Service-oriented decomposition, exemplified by Trust-Match-A with backend, frontend, ML, and proxy layers.',
      },
      {
        name: 'Docker',
        layer: 'Packaging',
        role: 'Containerized local/service orchestration using Docker Compose in backend and full-stack repos.',
      },
    ],
  },
  {
    tier: 'ADDITIONAL',
    label: 'Data Stores & Tooling',
    description:
      'Supporting database engines, version control, and operating system tooling.',
    entries: [
      {
        name: 'PostgreSQL',
        layer: 'Relational DB',
        role: 'Transactional relational store used in emas-backend.',
      },
      {
        name: 'MySQL',
        layer: 'Relational DB',
        role: 'Relational persistence powering the SafeGuardHer PHP API.',
      },
      {
        name: 'MongoDB',
        layer: 'Document DB',
        role: 'NoSQL persistence + GridFS file storage used in IronWall-Backend and Trust-Match-A.',
      },
      {
        name: 'Git / GitHub',
        layer: 'Version Control',
        role: 'Branching, repository history, and public project hosting.',
      },
      {
        name: 'Linux',
        layer: 'Environment',
        role: 'Command-line workflows, server environments, and container tooling.',
      },
    ],
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'diploma',
    index: '01',
    phase: 'Foundation',
    title: 'Diploma in Software Development',
    organization: 'Government Polytechnic Karad',
    category: 'Education',
    statusLabel: 'Completed',
    summary:
      'Built strong fundamentals in programming, relational databases, and application workflows, including early Android and PHP/MySQL systems.',
    highlights: [
      'Completed Diploma in Software Development at Government Polytechnic Karad',
      'Built practical student applications including mobile and web-backed workflows',
    ],
  },
  {
    id: 'btech',
    index: '02',
    phase: 'Degree',
    title: 'B.Tech in Computer Engineering',
    organization: 'JSPM Rajarshi Shahu College of Engineering, Pune',
    category: 'Education',
    statusLabel: 'Pursuing',
    summary:
      'Continued formal computer engineering studies while deepening focus on software architecture, systems, and collaborative campus development.',
    highlights: [
      'Enrolled in Computer Engineering at JSPM RSCOE, Pune',
      'Active involvement in technical student communities',
    ],
  },
  {
    id: 'backend-shift',
    index: '03',
    phase: 'Specialization',
    title: 'Focus on Java Backend Engineering',
    organization: 'Self-directed & Academic Engineering',
    category: 'Engineering',
    summary:
      'Gravitated toward the systems behind the interface: layered Spring Boot APIs, JWT security, relational & document modeling, WebSockets, and Dockerized services.',
    highlights: [
      'Adopted Java, Spring Boot, Spring Security, JPA/Hibernate, and Docker',
      'Practiced algorithmic problem solving across two separate LeetCode accounts (CompileDaily & bsarthak4u)',
    ],
  },
  {
    id: 'projects',
    index: '04',
    phase: 'Building',
    title: 'Hands-on Systems & Repositories',
    organization: 'GitHub (@sarthakBhoj)',
    category: 'Projects',
    summary:
      'Shipped and iterated on multiple engineering repositories spanning enterprise backends, security services, multi-service verification platforms, and Android utilities.',
    highlights: [
      'Trust-Match-A: Spring Boot + React + MongoDB + FastAPI ML + Ollama',
      'IronWall-Backend: Spring Boot + MongoDB + GridFS + WebSocket + TOTP',
      'emas-backend: Spring Boot + PostgreSQL + JWT + QR attendance workflows',
      'Mobile & safety builds: ParkPartner, SafeGuardHer, WorkAbility',
    ],
  },
  {
    id: 'leadership',
    index: '05',
    phase: 'Community',
    title: 'Student Leadership Roles',
    organization: 'COSA & GDG on Campus RSCOE',
    category: 'Leadership',
    summary:
      'Contributed beyond solo coding by leading student engineering initiatives and supporting campus developer learning.',
    highlights: [
      'President, Computer Engineers Student Association (COSA)',
      'Android Coordinator, Google Developers Group on Campus RSCOE',
    ],
  },
];
