import type {
  DevJournalEntry,
  SpringLabEntry,
  SystemDesignNode,
} from '../types/os';

/**
 * Engineering Workbench & Dev Journal datasets.
 * Statuses are strictly honest:
 * - IMPLEMENTED: directly observed in SarthakBhoj's inspected GitHub repos.
 * - PRACTICED: observed in LeetCode problem-solving topics / patterns.
 * - EXPLORING: conceptual notes or editable areas for ongoing study.
 */

export const SPRING_LAB_ENTRIES: SpringLabEntry[] = [
  {
    id: 'jwt-chain',
    index: '01',
    title: 'Stateless JWT Security Filter Chain',
    repoRef: 'emas-backend · IronWall-Backend · Trust-Match-A',
    status: 'IMPLEMENTED',
    summary:
      'Protects REST endpoints without HTTP sessions by extracting and validating Bearer tokens in a custom filter before dispatching to controllers.',
    keyAnnotations: ['@EnableWebSecurity', 'OncePerRequestFilter', 'BCryptPasswordEncoder'],
    snippet: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http, JwtFilter jwtFilter) throws Exception {
    return http
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .anyRequest().authenticated())
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
        .build();
}`,
    note: 'Representative pattern mirroring the JwtFilter / SecurityConfig / JwtUtil separation found across emas-backend and IronWall-Backend.',
  },
  {
    id: 'dto-exception',
    index: '02',
    title: 'DTO Boundary & Global Exception Handling',
    repoRef: 'emas-backend',
    status: 'IMPLEMENTED',
    summary:
      'Separates API request/response contracts from persistence entities and centralizes HTTP error mapping using @RestControllerAdvice.',
    keyAnnotations: ['@RestControllerAdvice', '@ExceptionHandler', '@Valid'],
    snippet: `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(Map.of("error", ex.getMessage()));
    }
}`,
    note: 'Matches the dto/request, dto/response, and exception/GlobalExceptionHandler package structure in emas-backend.',
  },
  {
    id: 'gridfs-ws',
    index: '03',
    title: 'MongoDB GridFS + WebSocket Messaging',
    repoRef: 'IronWall-Backend · Trust-Match-A',
    status: 'IMPLEMENTED',
    summary:
      'Stores binary media/documents inside MongoDB GridFS while pushing real-time status or chat updates over STOMP/WebSocket.',
    keyAnnotations: ['@EnableWebSocketMessageBroker', 'GridFsTemplate', '@MessageMapping'],
    snippet: `// IronWall-Backend module layout
Config/
  GridFsConfig.java      // Binary image & document storage
  WebSocketConfig.java   // STOMP endpoint & broker setup
Controller/
  ChatController.java    // Real-time messaging handler
Service/
  TOTPService.java       // One-time passcode verification`,
    note: 'Actual package structure verified in SarthakBhoj/IronWall-Backend.',
  },
  {
    id: 'docker-proxy',
    index: '04',
    title: 'Multi-Service Docker Compose & Nginx Routing',
    repoRef: 'Trust-Match-A · emas-backend',
    status: 'IMPLEMENTED',
    summary:
      'Isolates frontend, Spring Boot API, Python ML worker, and database behind one Nginx reverse proxy entry point.',
    keyAnnotations: ['Nginx :80', 'Spring Boot :8080', 'FastAPI :8000', 'MongoDB :27017'],
    snippet: `# Trust-Match-A routing blueprint (verified in APPLICATION_WORKFLOW_AUDIT.md)
/      -> React + Vite SPA
/api/  -> Spring Boot 3.2.5 backend (:8080)
/ws/   -> WebSocket / STOMP upgrade
/ml/   -> Python FastAPI verification service (:8000)`,
    note: 'Verified from docker-compose.yml and APPLICATION_WORKFLOW_AUDIT.md inside SarthakBhoj/Trust-Match-A.',
  },
];

export const SYSTEM_DESIGN_NODES: SystemDesignNode[] = [
  {
    id: 'client',
    label: 'Client Portals',
    layer: 'EDGE',
    status: 'IMPLEMENTED',
    repoRef: 'Trust-Match-A · ParkPartner · SafeGuardHer',
    responsibility: 'Role-separated user interfaces communicating over HTTPS/JSON and WebSockets.',
    details: [
      'React 19 + TypeScript SPA in Trust-Match-A (Worker, Contractor, Admin portals)',
      'Native Java Android clients in ParkPartner, SafeGuardHer, and WorkAbility',
    ],
  },
  {
    id: 'gateway',
    label: 'Nginx Reverse Proxy',
    layer: 'INGRESS',
    status: 'IMPLEMENTED',
    repoRef: 'Trust-Match-A',
    responsibility: 'Single entry point routing traffic across REST, WebSocket, and ML services.',
    details: [
      'Routes /, /api/, /ws/, and /ml/ inside Docker bridge network',
      'Decouples internal container ports from external client origin',
    ],
  },
  {
    id: 'core',
    label: 'Spring Boot Core API',
    layer: 'SERVICE',
    status: 'IMPLEMENTED',
    repoRef: 'emas-backend · IronWall-Backend · Trust-Match-A',
    responsibility: 'Authentication, domain logic, validation, RBAC, and orchestration.',
    details: [
      'Stateless JWT filter chain with BCrypt password hashing',
      'Layered controller -> service -> repository boundaries',
      'WebSocket/STOMP notifications and chat handlers',
    ],
  },
  {
    id: 'ml',
    label: 'FastAPI ML + Local AI',
    layer: 'WORKER',
    status: 'IMPLEMENTED',
    repoRef: 'Trust-Match-A',
    responsibility: 'Offloads CPU/ML tasks (face match, liveness, OCR) from the JVM service.',
    details: [
      'Python FastAPI pipeline with ONNX Runtime, DeepFace/InsightFace, and Tesseract OCR',
      'Local Ollama adapter (qwen3:4b-q4_K_M & bge-m3:latest) for multilingual matching',
    ],
  },
  {
    id: 'data',
    label: 'PostgreSQL / MongoDB',
    layer: 'STORAGE',
    status: 'IMPLEMENTED',
    repoRef: 'emas-backend · IronWall-Backend · Trust-Match-A',
    responsibility: 'Matches storage engines to workload shape: relational vs. document + GridFS.',
    details: [
      'PostgreSQL + Spring Data JPA for structured employee/attendance/salary records',
      'MongoDB + GridFS for flexible domain documents and verification media',
      'MySQL backing the PHP API inside SafeGuardHer',
    ],
  },
  {
    id: 'scaling',
    label: 'Caching & Queues',
    layer: 'STUDY',
    status: 'EXPLORING',
    repoRef: 'Ongoing System Design Study',
    responsibility: 'Conceptual patterns under active exploration for higher throughput.',
    details: [
      'Read-through caching, rate limiting at gateway, and asynchronous event queues',
      'Not yet claimed as implemented inside inspected repositories',
    ],
  },
];

export const DEV_JOURNAL_ENTRIES: DevJournalEntry[] = [
  {
    id: 'audit-tma',
    code: 'NOTE / 01',
    category: 'Backend Audit',
    status: 'IMPLEMENTED',
    title: 'Trust-Match-A Multi-Service Separation',
    context: 'Source inspection · Spring Boot + FastAPI + MongoDB + Ollama',
    body: 'Splitting face verification, liveness checks, and document OCR into a Python FastAPI worker kept the Spring Boot service focused on domain orchestration, JWT security, and real-time updates behind Nginx. Two UI routes (worker notifications, admin agent) and one admin dashboard endpoint remain open placeholders noted in APPLICATION_WORKFLOW_AUDIT.md.',
  },
  {
    id: 'emas-version',
    code: 'NOTE / 02',
    category: 'Backend Audit',
    status: 'IMPLEMENTED',
    title: 'Manifest Hygiene: README vs pom.xml',
    context: 'emas-backend · Spring Boot dependency check',
    body: 'While auditing emas-backend, the README badge stated Spring Boot 3.x whereas pom.xml declares parent 4.0.3. Keeping documentation synchronized with build manifests avoids onboarding friction when cloning older or rapidly updated repositories.',
  },
  {
    id: 'ironwall-storage',
    code: 'NOTE / 03',
    category: 'Architecture',
    status: 'IMPLEMENTED',
    title: 'Pairing GridFS with WebSocket/STOMP',
    context: 'IronWall-Backend · Security service layout',
    body: 'Combining MongoDB GridFS for binary evidence/attachments with STOMP WebSockets and TOTP verification kept auth, logs, requests, and messaging inside one cohesive Spring Boot service with clean Config / Controller / Service / Repository separation.',
  },
  {
    id: 'dsa-practice',
    code: 'NOTE / 04',
    category: 'Learning',
    status: 'PRACTICED',
    title: 'Tracking Two Separate LeetCode Accounts',
    context: 'CompileDaily & bsarthak4u',
    body: 'Both profiles are kept completely unmerged inside Sarthak.OS. Recurring practiced problem families include Array, DFS, BFS, Tree, Binary Tree, String, Hash Table, Backtracking, Dynamic Programming, and Two Pointers.',
  },
  {
    id: 'editable-note',
    code: 'NOTE / 05',
    category: 'Editable Slot',
    status: 'EXPLORING',
    title: 'Add your next engineering note here',
    context: 'Editable in src/data/workbench.ts -> DEV_JOURNAL_ENTRIES',
    body: 'Reserve this entry for a recent bug you debugged, a system design trade-off you studied, or an architectural decision from your latest commit.',
    isEditable: true,
  },
];
