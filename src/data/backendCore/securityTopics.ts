import type { EvidenceTag } from './javaTopics';

export interface SecurityTopic {
  id: string;
  title: string;
  evidence: EvidenceTag;
  summary: string;
  implementationNote: string;
  codeExcerpt: string;
}

export interface RejectionScenario {
  id: string;
  title: string;
  httpSnippet: string;
  question: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  explanation: string;
}

export const SECURITY_TOPICS: SecurityTopic[] = [
  {
    id: 'authn',
    title: 'Authentication',
    evidence: 'BUILT',
    summary: 'Verifies WHO the caller is (username/password + optional TOTP in IronWall-Backend).',
    implementationNote: 'Implemented in AuthController across emas-backend, IronWall-Backend, and Trust-Match-A.',
    codeExcerpt: `Authentication auth = authManager.authenticate(
    new UsernamePasswordAuthenticationToken(email, rawPassword));`,
  },
  {
    id: 'authz',
    title: 'Authorization',
    evidence: 'BUILT',
    summary: 'Verifies WHAT actions or endpoints an authenticated principal is permitted to invoke.',
    implementationNote: 'Configured via SecurityFilterChain rules and `@PreAuthorize` role guards.',
    codeExcerpt: `.requestMatchers("/api/admin/**").hasRole("ADMIN")
.anyRequest().authenticated()`,
  },
  {
    id: 'jwt',
    title: 'JSON Web Tokens (JWT)',
    evidence: 'BUILT',
    summary: 'Stateless cryptographically signed `Header.Payload.Signature` bearer tokens eliminating server session storage.',
    implementationNote: 'Handled by JwtUtil / JwtFilter modules across all three backend repositories.',
    codeExcerpt: `// Educational illustrative format (NOT a real credential):
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vX3VzZXIifQ.DUMMY_SIGNATURE`,
  },
  {
    id: 'filter-chain',
    title: 'SecurityFilterChain',
    evidence: 'BUILT',
    summary: 'Ordered servlet filter pipeline intercepting every HTTP request before DispatcherServlet & Controllers run.',
    implementationNote: 'JwtFilter is inserted before UsernamePasswordAuthenticationFilter cleanly.',
    codeExcerpt: `.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`,
  },
  {
    id: 'user-details',
    title: 'UserDetailsService',
    evidence: 'BUILT',
    summary: 'Loads application user records and granted authorities for Spring Security password/token checks.',
    implementationNote: 'Verified `CustomUserDetailsService` class in both emas-backend and IronWall-Backend.',
    codeExcerpt: `public UserDetails loadUserByUsername(String username) {
    return userRepo.findByUsername(username).orElseThrow(...);
}`,
  },
  {
    id: 'hashing',
    title: 'Password Hashing (BCrypt)',
    evidence: 'BUILT',
    summary: 'Applies adaptive salted one-way hashing (`BCryptPasswordEncoder`) — plaintexts are never stored.',
    implementationNote: 'Configured via `@Bean PasswordEncoder` in both emas-backend and IronWall-Backend.',
    codeExcerpt: `boolean ok = passwordEncoder.matches(rawPassword, storedBcryptHash);`,
  },
  {
    id: 'rbac',
    title: 'Role-Based Access Control',
    evidence: 'BUILT',
    summary: 'Encodes user roles (`WORKER`, `CONTRACTOR`, `ADMIN`, `EMPLOYEE`) into authorities evaluated on protected routes.',
    implementationNote: 'Trust-Match-A separates Worker, Contractor, and Admin routes cleanly.',
    codeExcerpt: `List<SimpleGrantedAuthority> auths = List.of(new SimpleGrantedAuthority("ROLE_" + role));`,
  },
  {
    id: 'cors',
    title: 'CORS Policy',
    evidence: 'BUILT',
    summary: 'Browsers enforce same-origin unless backend sends `Access-Control-Allow-Origin` for permitted frontend origins.',
    implementationNote: 'emas-backend SecurityConfig permits `localhost:5173` and `localhost:8081`.',
    codeExcerpt: `cfg.setAllowedOrigins(List.of("http://localhost:5173"));`,
  },
  {
    id: 'csrf',
    title: 'CSRF Trade-off in Stateless APIs',
    evidence: 'BUILT',
    summary: 'Session-cookie apps need CSRF tokens; pure header-based stateless JWT APIs typically disable CSRF safely.',
    implementationNote: 'Never disable CSRF if using cookie-based automatic session credentials without SameSite checks.',
    codeExcerpt: `.csrf(AbstractHttpConfigurer::disable)
.sessionManagement(s -> s.sessionCreationPolicy(STATELESS))`,
  },
  {
    id: 'refresh-tokens',
    title: 'Access & Refresh Tokens',
    evidence: 'BUILT',
    summary: 'Short-lived access JWT reduces leak impact while longer refresh tokens obtain fresh access tokens cleanly.',
    implementationNote: 'Trust-Match-A documents both access & refresh token issuance in its auth workflow.',
    codeExcerpt: `// Access TTL ~15m (API header); Refresh token rotates via /api/v1/auth/refresh`,
  },
];

export const DUMMY_JWT_EXAMPLE = {
  header: { alg: 'HS256', typ: 'JWT' },
  payload: {
    sub: 'demo-user-101',
    role: 'ROLE_EMPLOYEE',
    iat: 1766600000,
    exp: 1766600900,
  },
  signatureLabel: 'HMACSHA256(base64Url(header) + "." + base64Url(payload), serverOnlySecret) [ILLUSTRATIVE EXAMPLE]',
};

export const REJECTION_SCENARIOS: RejectionScenario[] = [
  {
    id: 'missing-token',
    title: 'Scenario 01 — Protected Endpoint Request',
    httpSnippet: `GET /api/v1/salary/my-records HTTP/1.1
Host: api.example.local
(No Authorization header present)`,
    question: 'Why does Spring Security return 401 Unauthorized?',
    options: [
      { id: 'expired', label: 'JWT Signature expired on server' },
      { id: 'missing', label: 'Missing Bearer Authorization header triggers anonymous denial' },
      { id: 'cors', label: 'CORS preflight blocked the GET request' },
    ],
    correctOptionId: 'missing',
    explanation:
      'JwtFilter finds no `Authorization: Bearer ...` header, leaves SecurityContextHolder empty, and AuthorizationFilter rejects unauthenticated access with HTTP 401.',
  },
  {
    id: 'expired-token',
    title: 'Scenario 02 — Stale Session Token',
    httpSnippet: `GET /api/v1/attendance HTTP/1.1
Authorization: Bearer <token with exp=1700000000>`,
    question: 'Why did JwtFilter reject this previously valid JWT?',
    options: [
      { id: 'expired', label: '`exp` claim timestamp is in the past -> ExpiredJwtException' },
      { id: 'role', label: 'UserDetailsService deleted the user record' },
      { id: 'csrf', label: 'Missing CSRF token header' },
    ],
    correctOptionId: 'expired',
    explanation:
      'JWT parsers reject tokens whose `exp` claim precedes current server time to bound replay exposure; clients must re-authenticate or refresh.',
  },
  {
    id: 'bad-sig',
    title: 'Scenario 03 — Altered Payload Claim',
    httpSnippet: `Token payload manually decoded & modified from ROLE_USER -> ROLE_ADMIN,
then re-encoded without the server signing secret.`,
    question: 'How does the backend detect this tampering?',
    options: [
      { id: 'db', label: 'The database compares JWT strings row-by-row' },
      { id: 'sig', label: 'HMAC signature verification fails -> SignatureException (401)' },
      { id: 'cors', label: 'CORS rejects role strings containing ADMIN' },
    ],
    correctOptionId: 'sig',
    explanation:
      'Signature verification recomputes the HMAC digest using the server signing key; any modification invalidates the signature immediately.',
  },
  {
    id: 'insufficient-role',
    title: 'Scenario 04 — Valid Token, Wrong Privileges',
    httpSnippet: `DELETE /api/v1/admin/policies/9 HTTP/1.1
Authorization: Bearer <valid JWT with ROLE_EMPLOYEE>
Controller guard: @PreAuthorize("hasRole('ADMIN')")`,
    question: 'Which HTTP status code and failure reason occur?',
    options: [
      { id: '401', label: '401 Unauthorized because user failed login' },
      { id: '403', label: '403 Forbidden — caller is authenticated, lacks ROLE_ADMIN' },
      { id: '404', label: '404 Not Found because endpoint hides from non-admins' },
    ],
    correctOptionId: '403',
    explanation:
      'Authentication succeeded (401 does not apply), so SecurityContext holds ROLE_EMPLOYEE, but authorization denies the admin route with HTTP 403 Forbidden.',
  },
  {
    id: 'permit-misconfig',
    title: 'Scenario 05 — Filter Order / Config Mismatch',
    httpSnippet: `SecurityFilterChain sets .requestMatchers("/api/**").permitAll() during testing
— OR forgets .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class).`,
    question: 'What bug appears in production?',
    options: [
      { id: 'permits', label: 'Unauthenticated callers bypass protection (or JwtFilter populates too late)' },
      { id: 'bcrypt', label: 'BCrypt fails to verify hashed passwords' },
      { id: 'sql', label: 'PostgreSQL rejects prepared statements' },
    ],
    correctOptionId: 'permits',
    explanation:
      'In IronWall-Backend, `SecurityConfig.java` documents `permitAll()` convenience rules during Postman testing — shipping those rules unfiltered would bypass RBAC.',
  },
];
