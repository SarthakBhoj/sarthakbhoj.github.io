export type HangarProjectId =
  | 'trust-match-a'
  | 'ironwall-backend'
  | 'emas-backend'
  | 'parkpartner'
  | 'safeguardher'
  | 'workability';

export type ExhibitVisualType =
  | 'verification-mesh'
  | 'security-shield'
  | 'enterprise-grid'
  | 'parking-bay'
  | 'safety-watchtower'
  | 'accessibility-wave';

export interface ArchNode {
  id: string;
  name: string;
  layer: 'Client' | 'Gateway' | 'Backend' | 'ML / AI' | 'Database' | 'Service';
  x: number; // 0..640 SVG canvas space
  y: number; // 0..340 SVG canvas space
  responsibility: string;
  technologies: string[];
  inputs: string[];
  outputs: string[];
  dependencies: string[];
}

export interface ArchEdge {
  from: string;
  to: string;
  label: string;
}

export interface WorkflowStep {
  step: number;
  title: string;
  actor: string;
  description: string;
  codeRef: string;
}

export interface ChallengeItem {
  title: string;
  reason: string;
  approach: string;
  tradeoff: string;
  verifiedFromRepo: boolean;
}

export interface DocLink {
  label: string;
  url: string;
}

export interface HangarProject {
  id: HangarProjectId;
  number: string;
  name: string;
  repositoryUrl: string;
  category: string;
  tagline: string;
  shortDescription: string;
  technologies: string[];
  verificationStatus: string;
  evidenceNote: string;
  isPartialArchitecture: boolean;
  overview: {
    problem: string | null;
    summary: string;
    repositoryStatus: string | null;
  };
  architecture: {
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
  workflow: WorkflowStep[];
  implementation: {
    importantModules: string[];
    backendResponsibilities: string[];
    apiDesign: string[];
    databaseDesign: string[];
    securityDesign: string[];
    technicalDecisions: string[];
  };
  challenges: ChallengeItem[];
  links: {
    github: string;
    liveDemo: string | null;
    docs: DocLink[];
  };
  installation: {
    position: [number, number, number];
    facingYaw: number;
    interactionPoint: [number, number, number];
    interactionRadius: number;
    visualType: ExhibitVisualType;
    domainLabel: string;
  };
}

export const HANGAR_PROJECTS: HangarProject[] = [
  {
    id: 'trust-match-a',
    number: '01',
    name: 'TRUST-MATCH-A',
    repositoryUrl: 'https://github.com/sarthakBhoj/Trust-Match-A',
    category: 'Multi-Service AI & Verification',
    tagline: 'Uncertainty-aware worker verification and dynamic task matching.',
    shortDescription:
      'Uncertainty-aware framework for worker verification and dynamic task matching in informal labour markets.',
    technologies: [
      'Java 17',
      'Spring Boot 3.2.5',
      'React 19',
      'TypeScript',
      'Vite',
      'MongoDB 7.0 + GridFS',
      'Python FastAPI',
      'InsightFace / DeepFace',
      'ONNX Runtime',
      'Ollama (qwen3 & bge-m3)',
      'Nginx 1.25',
      'Docker Compose',
    ],
    verificationStatus: 'Verified from APPLICATION_WORKFLOW_AUDIT.md & source',
    evidenceNote:
      'No README.md is present; every node and endpoint below is derived from APPLICATION_WORKFLOW_AUDIT.md, nginx/nginx.conf, backend/pom.xml, frontend/package.json, and ml-service/app/main.py.',
    isPartialArchitecture: false,
    overview: {
      problem:
        'Informal labour platforms require reliable worker identity verification and transparent trust evaluation before matching workers with contractor tasks.',
      summary:
        'A containerized four-tier platform exposing Worker, Contractor, and Admin portals through Nginx to a Spring Boot 3.2.5 backend, MongoDB/GridFS persistence, a Python FastAPI ML biometrics service, and local Ollama AI models.',
      repositoryStatus:
        'Multi-service implementation with documented gaps: 2 UI placeholder routes (/worker/notifications, /admin/agent) and 1 backend stub (/api/v1/admin/dashboard).',
    },
    architecture: {
      nodes: [
        {
          id: 'spa',
          name: 'React 19 SPA',
          layer: 'Client',
          x: 95,
          y: 80,
          responsibility:
            'Serves Worker, Contractor, and Admin portals with role-protected routes and live STOMP updates.',
          technologies: ['React 19', 'TypeScript', 'TanStack Query', 'Zod', 'STOMP/SockJS'],
          inputs: ['User credentials', 'Verification photos', 'Job search prompts'],
          outputs: ['REST JSON requests', 'Multipart document uploads', 'WebSocket subscriptions'],
          dependencies: ['Nginx Reverse Proxy'],
        },
        {
          id: 'nginx',
          name: 'Nginx :80 Proxy',
          layer: 'Gateway',
          x: 315,
          y: 80,
          responsibility:
            'Single ingress router separating SPA assets (/), API (/api/), WebSockets (/ws/), and ML endpoints (/ml/).',
          technologies: ['Nginx 1.25-alpine', 'nginx.conf'],
          inputs: ['Client HTTP & WebSocket upgrade frames (max 50MB)'],
          outputs: ['Proxied calls to backend:8080, ml-service:8000, frontend:80'],
          dependencies: ['Spring Boot Core', 'FastAPI ML Service', 'React 19 SPA'],
        },
        {
          id: 'spring',
          name: 'Spring Boot Core',
          layer: 'Backend',
          x: 315,
          y: 225,
          responsibility:
            'Owns JWT RBAC, worker/contractor workflows, trust calculation, assignment state machine, and AI orchestration.',
          technologies: ['Java 17', 'Spring Boot 3.2.5', 'Spring Security', 'JWT', 'WebSocket'],
          inputs: ['Proxied /api/ & /ws/ traffic'],
          outputs: ['Persisted entities', 'ML verification calls', 'Ollama prompts/embeddings'],
          dependencies: ['MongoDB 7 + GridFS', 'FastAPI ML Service', 'Ollama Local AI'],
        },
        {
          id: 'ml',
          name: 'FastAPI ML Service',
          layer: 'ML / AI',
          x: 545,
          y: 80,
          responsibility:
            'Performs ArcFace face embedding verification (/verify-face) plus liveness & document prototype checks.',
          technologies: ['Python FastAPI', 'InsightFace buffalo_s', 'ONNX Runtime', 'OpenCV'],
          inputs: ['Image buffers & verification payloads'],
          outputs: ['Cosine similarity score', 'Liveness probability', 'Forgery score'],
          dependencies: ['Spring Boot Core'],
        },
        {
          id: 'ollama',
          name: 'Ollama Local AI',
          layer: 'ML / AI',
          x: 545,
          y: 225,
          responsibility:
            'Powers multilingual job assistant, semantic worker/job search, and agentic matching locally.',
          technologies: ['Ollama', 'qwen3:4b-q4_K_M', 'bge-m3:latest'],
          inputs: ['Natural-language queries & job/worker context'],
          outputs: ['Embeddings & structured assistant responses'],
          dependencies: ['Spring Boot Core'],
        },
        {
          id: 'mongo',
          name: 'MongoDB 7 + GridFS',
          layer: 'Database',
          x: 95,
          y: 225,
          responsibility:
            'Stores user, job, assignment, trust, and verification documents alongside GridFS binary media.',
          technologies: ['MongoDB 7.0', 'GridFS', '01-init.js'],
          inputs: ['Document writes & GridFS streams'],
          outputs: ['Indexed queries & stored verification images'],
          dependencies: ['Spring Boot Core'],
        },
      ],
      edges: [
        { from: 'spa', to: 'nginx', label: 'HTTPS / WS' },
        { from: 'nginx', to: 'spring', label: '/api · /ws' },
        { from: 'nginx', to: 'ml', label: '/ml' },
        { from: 'spring', to: 'ml', label: 'Verify thresholds' },
        { from: 'spring', to: 'ollama', label: 'LLM & BGE-M3' },
        { from: 'spring', to: 'mongo', label: 'Docs + GridFS' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'Identity & Role Onboarding',
        actor: 'AuthController -> JwtAuthenticationFilter',
        description:
          'Users register as WORKER or CONTRACTOR via /register and authenticate into role-guarded portals using stateless JWT access & refresh tokens.',
        codeRef: 'com.trustmatch.auth · AppRouter.tsx',
      },
      {
        step: 2,
        title: 'Biometric & Document Verification',
        actor: 'VerificationController -> FastAPI ml-service',
        description:
          'Worker uploads selfie/documents to GridFS. Spring Boot invokes FastAPI /verify-face (ArcFace 512-d cosine similarity), /check-liveness, and /inspect-document against configurable thresholds.',
        codeRef: 'VerificationController · ml-service/app/main.py',
      },
      {
        step: 3,
        title: 'Trust Evaluation & Job Matching',
        actor: 'TrustController + AiController',
        description:
          'Trust scores recalculate from verified signals while contractors create tasks or query workers semantically via local Ollama models.',
        codeRef: 'TrustController · LocalOllamaClient · OllamaEmbeddingClient',
      },
      {
        step: 4,
        title: 'Assignment State Machine',
        actor: 'AssignmentServiceImpl + WebSocketConfig',
        description:
          'Matched tasks progress across OFFERED -> ACCEPTED -> IN_PROGRESS -> COMPLETED (or REJECTED/CANCELLED) with STOMP real-time updates.',
        codeRef: 'AssignmentController · /ws STOMP broker',
      },
    ],
    implementation: {
      importantModules: [
        'backend: com.trustmatch.{admin, agent, assignment, auth, common, config, contractors, jobs, notifications, trust, users, verification, workers}',
        'ml-service: app/{arcface_pipeline, deepface_provider, liveness_pipeline, document_classifier, document_pipeline, calibration}.py',
        'frontend: router/AppRouter.tsx, Worker/Contractor/Admin pages, websocket.ts',
      ],
      backendResponsibilities: [
        'JWT issuance/validation & role authorization across WORKER, CONTRACTOR, ADMIN',
        'Orchestrating verification thresholds (FACE_SIMILARITY_THRESHOLD=0.72, LIVENESS=0.85, FORGERY=0.65)',
        'Managing job lifecycle endpoints (/discover, /accept, /skip, /pause, /resume, /cancel)',
      ],
      apiDesign: [
        'Versioned REST base /api/v1/* proxied behind Nginx /api/',
        'STOMP WebSocket endpoint at /ws/ for real-time job discovery updates',
        'FastAPI /verify-face, /check-liveness, /inspect-document, /health',
      ],
      databaseDesign: [
        'MongoDB 7.0 initialized via mongo-init/01-init.js',
        'GridFS buckets storing worker selfies and verification documents',
        'Notifications collection provisioned (frontend route noted as ComingSoon)',
      ],
      securityDesign: [
        'Spring Security + stateless JWT access/refresh tokens (jjwt 0.12.5)',
        'Duplicate document checks controlled via ALLOW_DUPLICATE_DOCUMENT flag',
      ],
      technicalDecisions: [
        'Migrated primary AI inference from cloud Gemini API to local Ollama (qwen3:4b-q4_K_M + bge-m3:latest)',
        'Separated Python ML pipelines into an isolated FastAPI container behind Nginx',
      ],
    },
    challenges: [
      {
        title: 'Biometric vs. Prototype Pipeline Parity',
        reason:
          'ml-service/app/main.py documents that face verification uses real ArcFace (insightface buffalo_s), whereas liveness and document forensics remain mock prototypes under calibration.',
        approach:
          'Exposed configurable thresholds in docker-compose.yml and built calibration/diagnostic endpoints (/diagnostics/face) to evaluate scores deterministically.',
        tradeoff:
          'Allows end-to-end workflow testing while keeping real anti-spoofing/document ML modules swapped behind stable FastAPI interfaces.',
        verifiedFromRepo: true,
      },
      {
        title: 'Local AI Migration & Partial Admin Modules',
        reason:
          'Audit documents migrating away from hosted Gemini calls plus unfinished admin dashboard stub (/api/v1/admin/dashboard) and ComingSoon routes.',
        approach:
          'Implemented LocalOllamaClient + OllamaEmbeddingClient while routing AdminDashboard through /api/v1/admin/dev-data/stats and /verifications.',
        tradeoff:
          'Keeps inference offline and reproducible; admin verification stays read-only without manual override endpoints.',
        verifiedFromRepo: true,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/Trust-Match-A',
      liveDemo: null,
      docs: [
        {
          label: 'Workflow Audit',
          url: 'https://github.com/sarthakBhoj/Trust-Match-A/blob/main/APPLICATION_WORKFLOW_AUDIT.md',
        },
        {
          label: 'API Reference',
          url: 'https://github.com/sarthakBhoj/Trust-Match-A/blob/main/API_TESTING_REFERENCE.md',
        },
      ],
    },
    installation: {
      position: [-10.5, 0, 11],
      facingYaw: -Math.PI / 2,
      interactionPoint: [-5.8, 0, 11],
      interactionRadius: 4.5,
      visualType: 'verification-mesh',
      domainLabel: 'VERIFICATION & AI MATCHING',
    },
  },
  {
    id: 'ironwall-backend',
    number: '02',
    name: 'IRONWALL-BACKEND',
    repositoryUrl: 'https://github.com/sarthakBhoj/IronWall-Backend',
    category: 'Security & Real-Time Backend',
    tagline: 'Spring Boot security service with JWT, TOTP, GridFS, and WebSockets.',
    shortDescription:
      'Java and Spring Boot backend service providing REST APIs, security, persistence and core business logic for the IronWall application.',
    technologies: [
      'Java 17',
      'Spring Boot 3.5.6',
      'Spring Security',
      'JWT',
      'TOTP',
      'MongoDB',
      'GridFS',
      'WebSocket / STOMP',
      'Lombok',
      'Maven',
    ],
    verificationStatus: 'Verified from README.md, pom.xml & Java sources',
    evidenceNote:
      'Inspected directly from Config/SecurityConfig.java, AuthController.java, UserAccount.java, Request.java, and full src/main tree.',
    isPartialArchitecture: false,
    overview: {
      problem: null,
      summary:
        'Backend service for the IronWall security application (SIH25_BACKEND in pom.xml). Handles multipart registration with TOTP secret/QR provisioning, OTP verification, JWT authentication, headquarters/request/log operations, GridFS photo persistence, and STOMP WebSocket chat.',
      repositoryStatus: 'Repository includes compiled app.jar and chat.html test client.',
    },
    architecture: {
      nodes: [
        {
          id: 'clients',
          name: 'IronWall Clients',
          layer: 'Client',
          x: 90,
          y: 150,
          responsibility:
            'Sends multipart registration, OTP verification, REST commands, and STOMP chat frames.',
          technologies: ['REST / Multipart', 'WebSocket / STOMP', 'static/chat.html'],
          inputs: ['User credentials, PIN, TOTP code, photo'],
          outputs: ['JWT tokens, QR URLs, real-time messages'],
          dependencies: ['Security & JwtFilter'],
        },
        {
          id: 'security',
          name: 'Security & JwtFilter',
          layer: 'Gateway',
          x: 245,
          y: 80,
          responsibility:
            'Configures stateless sessions, CORS, BCrypt encoding, and JWT token filtering.',
          technologies: ['Spring Security', 'JwtFilter', 'JwtUtil', 'BCrypt'],
          inputs: ['Incoming HTTP Authorization headers'],
          outputs: ['Authenticated SecurityContext'],
          dependencies: ['CustomUserDetailsService'],
        },
        {
          id: 'controllers',
          name: 'REST & STOMP Layer',
          layer: 'Backend',
          x: 410,
          y: 80,
          responsibility:
            'Routes /auth, /admin, /users, /hq, /requests, /logs, and /chat endpoints.',
          technologies: ['Spring MVC', 'WebSocketConfig', 'MultipartConfig'],
          inputs: ['RegisterRequest, OtpVerifyRequest, LoginRequest, chat frames'],
          outputs: ['RegisterResponse, TokenResponse, entity DTOs'],
          dependencies: ['Domain Services'],
        },
        {
          id: 'services',
          name: 'Auth, TOTP & Chat Services',
          layer: 'Service',
          x: 410,
          y: 230,
          responsibility:
            'Executes OTP generation/verification, enrollment tokens, crypto helpers, and message routing.',
          technologies: ['AuthService', 'TOTPService', 'EnrollmentTokenService', 'CryptoUtils'],
          inputs: ['User payloads, TOTP secrets, multipart photos'],
          outputs: ['Verified UserAccounts, GridFS IDs, audit logs'],
          dependencies: ['MongoDB & GridFS'],
        },
        {
          id: 'mongo',
          name: 'MongoDB + GridFS',
          layer: 'Database',
          x: 565,
          y: 155,
          responsibility:
            'Persists UserAccount, Headquarters, Request, LogEntry, Message documents plus GridFS binary photos.',
          technologies: ['MongoDB', 'Spring Data Mongo', 'GridFsConfig'],
          inputs: ['Document saves & photo InputStreams'],
          outputs: ['UserAccount.photoId references & query results'],
          dependencies: [],
        },
      ],
      edges: [
        { from: 'clients', to: 'security', label: 'HTTP / WS' },
        { from: 'security', to: 'controllers', label: 'Filter chain' },
        { from: 'controllers', to: 'services', label: 'Business calls' },
        { from: 'services', to: 'mongo', label: 'Docs + GridFS' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'Multipart User Registration & Photo Storage',
        actor: 'AuthController.register -> AuthService',
        description:
          'Accepts username, pin, userId, and optional photo MultipartFile; stores media via GridFsConfig (UserAccount.photoId) and returns a TOTP secret and QR URL.',
        codeRef: 'AuthController.java (/auth/register)',
      },
      {
        step: 2,
        title: 'TOTP Verification',
        actor: 'AuthController.verifyOtp -> TOTPService',
        description:
          'Validates one-time passcode payloads (OtpVerifyRequest) to verify the user account before normal access.',
        codeRef: 'AuthController.java (/auth/verify-otp)',
      },
      {
        step: 3,
        title: 'JWT Authentication',
        actor: 'AuthController.login -> JwtUtil',
        description:
          'Authenticates user credentials against BCryptPasswordEncoder and issues a TokenResponse JWT.',
        codeRef: 'AuthController.java (/auth/login) · SecurityConfig.java',
      },
      {
        step: 4,
        title: 'Real-Time Chat & Operational Logs',
        actor: 'ChatController · RequestController · LogController',
        description:
          'Authorized clients exchange messages over STOMP (/chat-websocket, /app, /topic) and manage headquarters, access requests, and log entries.',
        codeRef: 'WebSocketConfig.java · ChatService.java',
      },
    ],
    implementation: {
      importantModules: [
        'Config: GridFsConfig, JwtFilter, JwtUtil, MultipartConfig, SecurityConfig, WebClientConfig, WebSocketConfig',
        'Controller: AdminController, AuthController, ChatController, HeadquartersController, LogController, RequestController, UserController',
        'Service: AuthService, ChatService, CustomUserDetailsService, EnrollmentTokenService, HeadquartersService, LogService, RequestService, TOTPService, UserService',
        'Entities: UserAccount, Headquarters, LogEntry, Message, Request',
      ],
      backendResponsibilities: [
        'Two-step onboarding combining PIN/password registration with TOTP secret/QR issuance',
        'Managing approved contacts list inside UserAccount and pending/approved Request statuses',
        'Storing media files in MongoDB GridFS referenced by photoId',
      ],
      apiDesign: [
        'POST /auth/register (multipart params), POST /auth/verify-otp, POST /auth/login',
        'REST controllers for /hq, /requests, /logs, /users, /admin, and /chat',
        'STOMP broker endpoints at /chat-websocket, /app, and /topic',
      ],
      databaseDesign: [
        'MongoDB collections: users, requests, headquarters, logs, messages',
        'GridFS bucket configured via GridFsConfig for binary image/file uploads',
      ],
      securityDesign: [
        'Stateless SessionCreationPolicy.STATELESS with JwtFilter before UsernamePasswordAuthenticationFilter',
        'BCryptPasswordEncoder + TOTP verification + CryptoUtils',
        'Note from SecurityConfig.java: /auth/**, /api/**, /chat/**, /hq/**, /users/** are currently permitted for testing',
      ],
      technicalDecisions: [
        'Chose MongoDB + GridFS to keep document records and binary user photos inside one database engine',
        'Paired REST APIs with WebSocket/STOMP for low-latency messaging alongside static chat.html verification',
      ],
    },
    challenges: [
      {
        title: 'Development Security Rules vs. Production Lockdown',
        reason:
          'SecurityConfig.java currently uses permitAll() on /api/**, /hq/**, /users/**, and wildcard CORS origins for local Postman/client testing.',
        approach:
          'Keep JwtFilter and TOTPService decoupled so locking routes down to role-based rules only requires updating authorizeHttpRequests.',
        tradeoff:
          'Simplifies multi-client integration testing during development, requiring explicit tightening before production exposure.',
        verifiedFromRepo: true,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/IronWall-Backend',
      liveDemo: null,
      docs: [
        {
          label: 'Repository README',
          url: 'https://github.com/sarthakBhoj/IronWall-Backend/blob/main/README.md',
        },
      ],
    },
    installation: {
      position: [10.5, 0, 11],
      facingYaw: Math.PI / 2,
      interactionPoint: [5.8, 0, 11],
      interactionRadius: 4.5,
      visualType: 'security-shield',
      domainLabel: 'SECURITY INFRASTRUCTURE',
    },
  },
  {
    id: 'emas-backend',
    number: '03',
    name: 'EMAS-BACKEND',
    repositoryUrl: 'https://github.com/sarthakBhoj/emas-backend',
    category: 'Enterprise Backend API',
    tagline: 'Enterprise Employee Management System with JWT, PostgreSQL & QR flows.',
    shortDescription:
      'Enterprise Employee Management System backend built using Spring Boot, JWT Authentication, PostgreSQL and REST APIs.',
    technologies: [
      'Java 17',
      'Spring Boot 4.0.3',
      'Spring Security',
      'JWT',
      'Spring Data JPA',
      'PostgreSQL',
      'BCrypt',
      'Cloudinary',
      'Maven',
    ],
    verificationStatus: 'Verified from README.md, pom.xml & Java sources',
    evidenceNote:
      'Inspected from README.md, pom.xml, compose.yaml, SecurityConfig.java, and all 10 controller packages.',
    isPartialArchitecture: false,
    overview: {
      problem:
        'Managing employees efficiently requires a secure, scalable, and maintainable backend handling authentication, employee records, attendance, meetings, policies, and protected database communication.',
      summary:
        'Layered Spring Boot REST backend backing employee attendance, QR code check-in/out, meeting attendance tracking, digital policy signatures, salary records, notifications, and Cloudinary uploads against PostgreSQL.',
      repositoryStatus: 'README badge: Active (pom.xml parent version: 4.0.3).',
    },
    architecture: {
      nodes: [
        {
          id: 'frontend',
          name: 'Web Client (:5173 / :8081)',
          layer: 'Client',
          x: 90,
          y: 150,
          responsibility:
            'Allowed CORS origins consuming authenticated employee, QR, and dashboard APIs.',
          technologies: ['HTTP / REST', 'CORS'],
          inputs: ['User credentials, QR scans, policy signatures'],
          outputs: ['AuthResponse, AttendanceResponse, SalaryResponse, QrResponse'],
          dependencies: ['SecurityConfig'],
        },
        {
          id: 'security',
          name: 'Security & JwtFilter',
          layer: 'Gateway',
          x: 250,
          y: 85,
          responsibility:
            'Enforces CORS policy, permits /api/auth/**, validates JWTs via CustomUserDetailsService.',
          technologies: ['Spring Security', 'JwtFilter', 'JwtUtil', 'BCrypt'],
          inputs: ['Bearer JWT & login payloads'],
          outputs: ['Authenticated principal'],
          dependencies: ['REST Controllers'],
        },
        {
          id: 'controllers',
          name: '10 Domain Controllers',
          layer: 'Backend',
          x: 410,
          y: 85,
          responsibility:
            'Validates DTO requests and delegates Auth, User, Attendance, QR, Meeting, Policy, Salary, Dashboard, Notification, and FileUpload flows.',
          technologies: ['Spring MVC', 'Jakarta Validation', 'GlobalExceptionHandler'],
          inputs: ['Typed DTO requests'],
          outputs: ['Typed DTO responses & standardized exceptions'],
          dependencies: ['Service Implementations'],
        },
        {
          id: 'services',
          name: 'Service Layer + Utils',
          layer: 'Service',
          x: 410,
          y: 230,
          responsibility:
            'Implements business rules, salary computation, QR code generation, and file upload handling.',
          technologies: ['ServiceImpl classes', 'QrCodeUtil', 'DateUtil', 'FileUtil'],
          inputs: ['Domain commands'],
          outputs: ['JPA writes & Cloudinary assets'],
          dependencies: ['PostgreSQL (JPA)', 'Cloudinary'],
        },
        {
          id: 'postgres',
          name: 'PostgreSQL (JPA)',
          layer: 'Database',
          x: 565,
          y: 155,
          responsibility:
            'Stores relational User, Role, Attendance, Meeting, Policy, DigitalSignature, SalaryRecord, and Notification tables.',
          technologies: ['PostgreSQL', 'Spring Data JPA', 'compose.yaml'],
          inputs: ['Entity persistence & repository queries'],
          outputs: ['Transactional relational records'],
          dependencies: [],
        },
      ],
      edges: [
        { from: 'frontend', to: 'security', label: 'CORS / JSON' },
        { from: 'security', to: 'controllers', label: 'JWT verified' },
        { from: 'controllers', to: 'services', label: 'DTO -> Domain' },
        { from: 'services', to: 'postgres', label: 'JPA / Hibernate' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'Credential Login & JWT Issuance',
        actor: 'AuthController -> AuthServiceImpl',
        description:
          'Users authenticate via /api/auth/** against BCrypt-encoded passwords; JwtUtil issues a signed JWT for subsequent API calls.',
        codeRef: 'AuthController.java · SecurityConfig.java',
      },
      {
        step: 2,
        title: 'QR & Attendance Check-In / Check-Out',
        actor: 'QrController + AttendanceController',
        description:
          'Generates/scans employee QR codes (QrCodeUtil) and records structured CheckInRequest / CheckOutRequest entries.',
        codeRef: 'QrController.java · AttendanceController.java',
      },
      {
        step: 3,
        title: 'Meeting Verification & Policy Signatures',
        actor: 'MeetingController + PolicyController',
        description:
          'Manages temporary/verified meeting attendance and tracks employee PolicySignature / DigitalSignature acknowledgments.',
        codeRef: 'MeetingController.java · PolicyController.java',
      },
      {
        step: 4,
        title: 'Salary Calculation & Media Storage',
        actor: 'SalaryController + FileUploadController',
        description:
          'Computes SalaryRecord entries from attendance/calculation inputs and routes uploaded files via CloudinaryConfig.',
        codeRef: 'SalaryServiceImpl.java · CloudinaryConfig.java',
      },
    ],
    implementation: {
      importantModules: [
        'controller: Auth, User, Attendance, Qr, Meeting, Policy, Salary, Dashboard, Notification, FileUpload',
        'entity: User, Role, Attendance, DigitalSignature, Meeting, MeetingAttendance, MeetingAttendanceTemp, Policy, PolicySignature, SalaryRecord, Notification',
        'security: CustomUserDetailsService, JwtFilter, JwtUtil',
        'exception: GlobalExceptionHandler, ResourceNotFoundException, UnauthorizedException',
      ],
      backendResponsibilities: [
        'Role-aware employee, attendance, meeting, salary, and policy lifecycle APIs',
        'Centralized exception translation and Jakarta DTO request validation',
        'QR generation/scanning and external Cloudinary media configuration',
      ],
      apiDesign: [
        'Layered controller -> service interface -> service impl -> repository pattern',
        'Separate dto/request and dto/response packages preventing entity leakage',
      ],
      databaseDesign: [
        'PostgreSQL relational schema managed with Spring Data JPA repositories',
        'compose.yaml defines postgres and redis containers for local environment provisioning',
      ],
      securityDesign: [
        'BCryptPasswordEncoder + JwtFilter + CORS restricted to localhost:8081 and localhost:5173',
      ],
      technicalDecisions: [
        'Separated temporary meeting check-ins (MeetingAttendanceTemp) from verified MeetingAttendance records',
        'Isolated exception responses inside GlobalExceptionHandler',
      ],
    },
    challenges: [
      {
        title: 'Documentation & Manifest Alignment',
        reason:
          'README badges list Spring Boot 3.x while pom.xml declares spring-boot-starter-parent 4.0.3, and SecurityConfig defines explicit localhost CORS origins.',
        approach:
          'Kept compose.yaml and environment properties externalized so local PostgreSQL/Redis ports and CORS origins remain configurable.',
        tradeoff:
          'Requires updating allowed origins and secrets cleanly when deploying beyond local development.',
        verifiedFromRepo: true,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/emas-backend',
      liveDemo: null,
      docs: [
        {
          label: 'Repository README',
          url: 'https://github.com/sarthakBhoj/emas-backend/blob/main/README.md',
        },
      ],
    },
    installation: {
      position: [-10.5, 0, -3],
      facingYaw: -Math.PI / 2,
      interactionPoint: [-5.8, 0, -3],
      interactionRadius: 4.5,
      visualType: 'enterprise-grid',
      domainLabel: 'ENTERPRISE INFRASTRUCTURE',
    },
  },
  {
    id: 'parkpartner',
    number: '04',
    name: 'PARKPARTNER',
    repositoryUrl: 'https://github.com/sarthakBhoj/ParkPartner',
    category: 'Android & Location Services',
    tagline: 'Android parking discovery, reservation, and guided route navigation.',
    shortDescription:
      'Android parking solution designed to help users find and manage parking spaces.',
    technologies: ['Java', 'Android SDK', 'Google Maps', 'Firebase', 'Volley', 'Gradle'],
    verificationStatus: 'Verified from README.md & Android Java activities',
    evidenceNote:
      'Architecture and workflow reflect README.md and inspected Activity/Adapter classes; external server scripts referenced by Volley URLs are outside this repo.',
    isPartialArchitecture: true,
    overview: {
      problem: null,
      summary:
        'Native Java Android app enabling drivers to browse nearby parking spaces, inspect parking allotter details, track booking history, and navigate to reserved spots using Google Maps, alongside separate registration for space allotters.',
      repositoryStatus: 'Native Android project (master branch).',
    },
    architecture: {
      nodes: [
        {
          id: 'ui',
          name: 'Parker & Alloter UI',
          layer: 'Client',
          x: 110,
          y: 150,
          responsibility:
            'Activity screens for login/registration, parking search, allotter listing, profile, and booking history.',
          technologies: ['Java', 'RecyclerView', 'ParkerAdapter', 'HistoryAdapter'],
          inputs: ['User search queries & booking selections'],
          outputs: ['Parsed Parker / History cards'],
          dependencies: ['Maps & Location', 'Volley / Firebase Sync'],
        },
        {
          id: 'maps',
          name: 'Google Maps & GPS',
          layer: 'Service',
          x: 330,
          y: 80,
          responsibility:
            'Determines current device location and renders route guidance to the selected parking lot.',
          technologies: ['Google Maps API', 'CurrentLocationActivity', 'RouteMapActivity'],
          inputs: ['Device coordinates & lot lat/long'],
          outputs: ['Map markers & navigation route'],
          dependencies: ['Parker & Alloter UI'],
        },
        {
          id: 'sync',
          name: 'Volley & Firebase Sync',
          layer: 'Backend',
          x: 330,
          y: 230,
          responsibility:
            'Executes asynchronous StringRequest API calls and Firebase user authentication/sync.',
          technologies: ['Volley RequestQueue', 'Firebase', 'JSONObject / JSONArray'],
          inputs: ['REST form/JSON payloads'],
          outputs: ['Live parking availability & booking records'],
          dependencies: ['External Backend & Local DB'],
        },
        {
          id: 'db',
          name: 'Firebase + DBClass',
          layer: 'Database',
          x: 540,
          y: 150,
          responsibility:
            'Persists cloud user/slot state alongside local SQLite helper queries.',
          technologies: ['Firebase', 'DBClass'],
          inputs: ['Slot & profile writes'],
          outputs: ['User state & history datasets'],
          dependencies: [],
        },
      ],
      edges: [
        { from: 'ui', to: 'maps', label: 'Lat / Long' },
        { from: 'ui', to: 'sync', label: 'Volley HTTP' },
        { from: 'sync', to: 'db', label: 'Sync state' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'User Authentication & Role Entry',
        actor: 'SplashScreenActivity -> LoginActivity / RegisterActivity',
        description:
          'Users authenticate into the Android client (or register as an allotter via AlloterRegisterActivity).',
        codeRef: 'LoginActivity.java · AlloterRegisterActivity.java',
      },
      {
        step: 2,
        title: 'Nearby Parking Discovery',
        actor: 'FindParkingActivity + ParkerAdapter',
        description:
          'Requests available parking records via Volley RequestQueue, parses JSON responses into Parker models, and displays listings.',
        codeRef: 'FindParkingActivity.java · adapter/ParkerAdapter.java',
      },
      {
        step: 3,
        title: 'Spot Selection & Guided Routing',
        actor: 'AlloterDetailActivity -> RouteMapActivity',
        description:
          'Users inspect allotter details/coordinates (WebLatlongActivity / CurrentLocationActivity) and launch Google Maps route guidance.',
        codeRef: 'AlloterDetailActivity.java · RouteMapActivity.java',
      },
      {
        step: 4,
        title: 'Booking History Tracking',
        actor: 'BookingHistoryActivity + HistoryAdapter',
        description:
          'Displays past parking reservations cleanly inside a RecyclerView history feed.',
        codeRef: 'BookingHistoryActivity.java · adapter/HistoryAdapter.java',
      },
    ],
    implementation: {
      importantModules: [
        'Activities: FindParkingActivity, AlloterRegisterActivity, AlloterDetailActivity, BookingHistoryActivity, RouteMapActivity, CurrentLocationActivity, WebLatlongActivity',
        'Adapters: Parker, ParkerAdapter, History, HistoryAdapter',
        'Persistence: DBClass.java + Firebase integration',
      ],
      backendResponsibilities: [
        'Client consumes remote HTTP endpoints via Volley StringRequest and synchronizes auth/state with Firebase',
      ],
      apiDesign: [
        'Volley asynchronous StringRequest JSON arrays/objects inside Android activities',
      ],
      databaseDesign: [
        'Firebase realtime/auth state paired with local SQLite DBClass helper',
      ],
      securityDesign: [
        'Separate login and registration flows for drivers and parking allotters',
      ],
      technicalDecisions: [
        'Used RecyclerView adapters (ParkerAdapter, HistoryAdapter) and Volley queues to keep network parsing off the UI thread',
      ],
    },
    challenges: [
      {
        title: 'Editable Project Challenges Slot',
        reason:
          'Repository README and source files do not document specific engineering trade-offs or performance benchmarks.',
        approach:
          'Add verified challenges encountered during Google Maps / Volley integration in src/world/data/hangarProjects.ts.',
        tradeoff: 'Preserved strictly verified facts without inventing metrics.',
        verifiedFromRepo: false,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/ParkPartner',
      liveDemo: null,
      docs: [
        {
          label: 'Repository README',
          url: 'https://github.com/sarthakBhoj/ParkPartner/blob/master/README.md',
        },
      ],
    },
    installation: {
      position: [10.5, 0, -3],
      facingYaw: Math.PI / 2,
      interactionPoint: [5.8, 0, -3],
      interactionRadius: 4.5,
      visualType: 'parking-bay',
      domainLabel: 'SPATIAL MOBILITY & MAPS',
    },
  },
  {
    id: 'safeguardher',
    number: '05',
    name: 'SAFEGUARDHER',
    repositoryUrl: 'https://github.com/sarthakBhoj/SafeGuardHer',
    category: 'Safety & Management System',
    tagline: "Women's hostel security, leave tracking, and parent communication.",
    shortDescription:
      "Women's Hostel Security and Management System built using PHP, MySQL and JavaScript, including attendance tracking, leave management and parent communication.",
    technologies: ['PHP', 'MySQL', 'JavaScript', 'HTML5', 'CSS3', 'Java (Android Client)'],
    verificationStatus: 'Verified from README.md, PHP API/ & Android app/',
    evidenceNote:
      'Inspected from README.md, 15 PHP scripts under API/, and Android classes under com.example.safeguardher.',
    isPartialArchitecture: false,
    overview: {
      problem:
        "Traditional women's hostel operations rely on manual attendance registers and paper leave slips, delaying communication between students, wardens, and parents and limiting safety visibility.",
      summary:
        'Centralized hostel safety & administration system featuring Student, Parent, and Warden/Teacher roles backed by PHP/MySQL API endpoints and a companion Java Android app with background location updates.',
      repositoryStatus: 'README badge: Completed (master branch contains API/ + Android app/).',
    },
    architecture: {
      nodes: [
        {
          id: 'roles',
          name: 'Student / Parent / Warden Clients',
          layer: 'Client',
          x: 100,
          y: 150,
          responsibility:
            'Role-specific interfaces for submitting leave requests, reviewing approvals, and monitoring student safety/location.',
          technologies: ['HTML5 / JS', 'Java Android (StudentLogin, ParentModule, TeacherModule)'],
          inputs: ['Credentials, leave reasons/dates, GPS coordinates'],
          outputs: ['JSON status & location feeds'],
          dependencies: ['PHP Backend APIs', 'MySQL'],
        },
        {
          id: 'location',
          name: 'MyLocationService (Android)',
          layer: 'Service',
          x: 325,
          y: 235,
          responsibility:
            'Background Android location component communicating with UpdateLocation.php and getLocation.php.',
          technologies: ['Android Service', 'MyLocationService.java'],
          inputs: ['Device GPS updates'],
          outputs: ['POST location updates for parent/warden view'],
          dependencies: ['PHP Backend APIs'],
        },
        {
          id: 'php',
          name: 'PHP API Directory (API/)',
          layer: 'Backend',
          x: 325,
          y: 80,
          responsibility:
            'Processes auth, student lists, leave creation/decisions, and location queries.',
          technologies: ['PHP', 'mysqli', 'JSON headers'],
          inputs: ['$_POST form parameters'],
          outputs: ['application/json responses'],
          dependencies: ['MySQL Database'],
        },
        {
          id: 'mysql',
          name: 'MySQL Database',
          layer: 'Database',
          x: 545,
          y: 150,
          responsibility:
            'Stores student, parent, teacher records, LEAVE_APPLICATION entries, and location snapshots.',
          technologies: ['MySQL', 'API/database.php'],
          inputs: ['SQL INSERT / UPDATE / SELECT queries'],
          outputs: ['Persisted hostel & leave records'],
          dependencies: [],
        },
      ],
      edges: [
        { from: 'roles', to: 'php', label: 'POST / JSON' },
        { from: 'roles', to: 'location', label: 'Android GPS' },
        { from: 'location', to: 'php', label: 'UpdateLocation' },
        { from: 'php', to: 'mysql', label: 'mysqli' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'Role-Based Portal Login',
        actor: 'Student_Login / Parent_Login / Teacher_Login',
        description:
          'Each user group authenticates into dedicated screens/modules (Student, Parent, or Warden/Teacher).',
        codeRef: 'API/*_Login.php · User_Selection.java',
      },
      {
        step: 2,
        title: 'Leave Request Submission',
        actor: 'LeaveActivity -> API/RequestLeave.php',
        description:
          'Student submits Student_Name, Student_Number, Reason, StartDate, and EndDate; RequestLeave.php inserts a LEAVE_APPLICATION row with Status="new".',
        codeRef: 'API/RequestLeave.php',
      },
      {
        step: 3,
        title: 'Warden Approval Decision',
        actor: 'TeacherModule -> API/LeaveDecision.php',
        description:
          'Warden/Teacher reviews pending rows from LeaveList.php and updates LEAVE_APPLICATION Status via LeaveDecision.php.',
        codeRef: 'API/LeaveList.php · API/LeaveDecision.php',
      },
      {
        step: 4,
        title: 'Parent Monitoring & Location Sync',
        actor: 'ParentModule + MyLocationService',
        description:
          'Parents inspect student leave status and location coordinates served through getLocation.php and UpdateLocation.php.',
        codeRef: 'API/getLocation.php · MyLocationService.java',
      },
    ],
    implementation: {
      importantModules: [
        'PHP API/: Student_Login, Parent_Login, Teacher_Login, student_register, Parent_Register, Teacher_Register, RequestLeave, LeaveList, LeaveDecision, GirlsList, Student_Details, UpdateLocation, getLocation, get_Info, database',
        'Android: User_Selection, StudentLogin, ParentModule, TeacherModule, LeaveActivity, LeaveAdapter, MyLocationService',
      ],
      backendResponsibilities: [
        'Three-role registration & authentication endpoints',
        'Leave application insertion and approval status updates',
        'Coordinate persistence and retrieval for student safety tracking',
      ],
      apiDesign: [
        'Procedural PHP scripts under API/ emitting application/json responses',
      ],
      databaseDesign: [
        'MySQL relational connection via API/database.php ($conn)',
        'LEAVE_APPLICATION table tracking Student_Name, Student_Number, Reason, Start_Date, End_Date, Status',
      ],
      securityDesign: [
        'Role separation between Student, Parent, and Teacher/Warden workflows',
      ],
      technicalDecisions: [
        'Built lightweight JSON-returning PHP endpoints so both web views and the Java Android client can share one MySQL backend',
      ],
    },
    challenges: [
      {
        title: 'Raw SQL Parameter Concatenation in Legacy PHP Scripts',
        reason:
          'Inspected RequestLeave.php and LeaveDecision.php interpolate $_POST values directly into mysqli_query strings.',
        approach:
          'Documented transparently here as an observed security hardening opportunity (migrating to prepared statements with mysqli_prepare).',
        tradeoff:
          'Rapid academic prototyping speed over parameterized query safety; prepared statements recommended before public deployment.',
        verifiedFromRepo: true,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/SafeGuardHer',
      liveDemo: null,
      docs: [
        {
          label: 'Repository README',
          url: 'https://github.com/sarthakBhoj/SafeGuardHer/blob/master/README.md',
        },
      ],
    },
    installation: {
      position: [-10.5, 0, -17],
      facingYaw: -Math.PI / 2,
      interactionPoint: [-5.8, 0, -17],
      interactionRadius: 4.5,
      visualType: 'safety-watchtower',
      domainLabel: 'HOSTEL SAFETY & PORTALS',
    },
  },
  {
    id: 'workability',
    number: '06',
    name: 'WORKABILITY',
    repositoryUrl: 'https://github.com/sarthakBhoj/WorkAbility',
    category: 'Accessible Android App',
    tagline: 'Accessibility-oriented Android fitness & community app with Text-to-Speech.',
    shortDescription:
      'Native Java Android application featuring TextToSpeech navigation, disability-type categories, Firestore-backed workouts, community experience sharing, and feedback.',
    technologies: [
      'Java',
      'Android SDK (API 26–34)',
      'ViewBinding',
      'Material Components',
      'Firebase Auth',
      'Cloud Firestore',
      'SQLite (DBClass)',
      'Android TextToSpeech',
    ],
    verificationStatus: 'Verified from Java sources, build.gradle & strings.xml',
    evidenceNote:
      'README.md contains only "# WorkAbility". All components below are verified directly from app/build.gradle, AndroidManifest.xml, strings.xml, and src/main/java/com/example/workability/*.java.',
    isPartialArchitecture: true,
    overview: {
      problem: null,
      summary:
        'Native Java Android app built with accessibility accommodations in mind—defining disability categories (None, Eye, Ear, Leg, Hand) in strings.xml, spoken TextToSpeech UI feedback in MainActivity, Firestore-backed adaptive workout cards, community support sharing, and feedback collection.',
      repositoryStatus:
        'Android Studio project (README contains title only; main branch).',
    },
    architecture: {
      nodes: [
        {
          id: 'ui',
          name: 'Android UI & TTS Engine',
          layer: 'Client',
          x: 110,
          y: 150,
          responsibility:
            'Presents home dashboard, workout cards, community feed, and speaks labels/greetings aloud using TextToSpeech.',
          technologies: ['Java', 'ViewBinding', 'TextToSpeech', 'RecyclerView'],
          inputs: ['Tap interactions & SQLite user name'],
          outputs: ['Spoken English TTS audio & Activity intents'],
          dependencies: ['Firebase Auth & Firestore', 'SQLite DBClass'],
        },
        {
          id: 'features',
          name: 'Workouts & Community Activities',
          layer: 'Service',
          x: 335,
          y: 85,
          responsibility:
            'Fetches workout items, shares community experiences, and records user feedback.',
          technologies: ['workouts.java', 'CommunitySupportActivity', 'FeedbackActivity', 'FirestoreHelper'],
          inputs: ['User messages, shared experiences, feedback'],
          outputs: ['Rendered RecyclerView lists'],
          dependencies: ['Firebase Auth & Firestore'],
        },
        {
          id: 'firebase',
          name: 'Firebase Auth & Firestore',
          layer: 'Database',
          x: 545,
          y: 85,
          responsibility:
            'Handles user accounts, workout collections, messages collection, and community posts.',
          technologies: ['firebase-auth 23.1.0', 'firebase-firestore 25.1.1'],
          inputs: ['Email/password auth & Firestore document writes'],
          outputs: ['QuerySnapshots & DocumentSnapshots'],
          dependencies: [],
        },
        {
          id: 'sqlite',
          name: 'SQLite DBClass',
          layer: 'Database',
          x: 335,
          y: 235,
          responsibility:
            'Stores local Configuration values (e.g. user display name) queried on MainActivity.onStart().',
          technologies: ['SQLiteOpenHelper', 'DBClass.java'],
          inputs: ['Raw SQL Configuration queries'],
          outputs: ['Cached display name string'],
          dependencies: [],
        },
      ],
      edges: [
        { from: 'ui', to: 'features', label: 'Intents + TTS' },
        { from: 'ui', to: 'sqlite', label: 'Greeting name' },
        { from: 'features', to: 'firebase', label: 'Firestore SDK' },
      ],
    },
    workflow: [
      {
        step: 1,
        title: 'Splash & Registration / Login',
        actor: 'SplashScreen -> Login / Register',
        description:
          'Users sign in or register; strings.xml includes disability_types (None, Eye, Ear, Leg, Hand) for profile categorization.',
        codeRef: 'Login.java · Register.java · strings.xml',
      },
      {
        step: 2,
        title: 'Voice-Guided Home Screen',
        actor: 'MainActivity (TextToSpeech.OnInitListener)',
        description:
          'Loads the user display name from SQLite DBClass and reads greetings/card titles aloud via TextToSpeech on tap before navigating.',
        codeRef: 'MainActivity.java',
      },
      {
        step: 3,
        title: 'Workouts & Community Sharing',
        actor: 'workouts.java · CommunitySupportActivity · FirestoreHelper',
        description:
          'Queries Cloud Firestore for workout entries and lets authenticated users publish shared experiences and chat messages.',
        codeRef: 'workouts.java · FirestoreHelper.java · CommunitySupportActivity.java',
      },
    ],
    implementation: {
      importantModules: [
        'MainActivity.java (implements TextToSpeech.OnInitListener), SplashScreen.java, Login.java, Register.java',
        'workouts.java, WorkoutLayout.java, workoutAdapter.java, workout_item.java',
        'CommunitySupportActivity.java, SharedExperience.java, ExperiencesAdapter.java, FirestoreHelper.java',
        'FeedbackActivity.java, Feedback.java, FeedbackAdapter.java, DBClass.java',
      ],
      backendResponsibilities: [
        'Serverless persistence handled directly through Firebase Authentication and Cloud Firestore collections',
      ],
      apiDesign: [
        'Direct Firebase Firestore SDK queries and document writes via FirestoreHelper.sendMessage()',
      ],
      databaseDesign: [
        'Cloud Firestore collections (messages, workouts, shared experiences)',
        'Local SQLite DBClass Configuration table',
      ],
      securityDesign: [
        'FirebaseAuth session checks inside community support workflows',
      ],
      technicalDecisions: [
        'Integrated native Android TextToSpeech on the main dashboard rather than requiring external screen-reader configuration',
      ],
    },
    challenges: [
      {
        title: 'Incomplete Documentation (Editable)',
        reason:
          'README.md contains only "# WorkAbility" and strings.xml retains starter lorem_ipsum text, leaving problem metrics undocumented.',
        approach:
          'Architecture diagram is explicitly scoped to verified Android + Firebase components.',
        tradeoff:
          'Add problem statement and verified accessibility design notes in src/world/data/hangarProjects.ts when ready.',
        verifiedFromRepo: true,
      },
    ],
    links: {
      github: 'https://github.com/sarthakBhoj/WorkAbility',
      liveDemo: null,
      docs: [
        {
          label: 'AndroidManifest.xml',
          url: 'https://github.com/sarthakBhoj/WorkAbility/blob/main/app/src/main/AndroidManifest.xml',
        },
      ],
    },
    installation: {
      position: [10.5, 0, -17],
      facingYaw: Math.PI / 2,
      interactionPoint: [5.8, 0, -17],
      interactionRadius: 4.5,
      visualType: 'accessibility-wave',
      domainLabel: 'ACCESSIBILITY & VOICE UI',
    },
  },
];

export const HANGAR_PROJECTS_BY_ID: Record<HangarProjectId, HangarProject> =
  HANGAR_PROJECTS.reduce(
    (acc, proj) => {
      acc[proj.id] = proj;
      return acc;
    },
    {} as Record<HangarProjectId, HangarProject>
  );
