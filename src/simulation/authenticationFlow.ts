export type AuthFlowMode = 'login' | 'protected-request';
export type TokenCondition = 'valid' | 'missing' | 'expired' | 'bad-signature' | 'wrong-role';

export interface AuthFlowStep {
  index: number;
  componentId: string;
  componentName: string;
  status: 'OK' | 'ERROR';
  responsibility: string;
  inputOutput: string;
  springConcept: string;
  javaSnippet: string;
  commonMistake: string;
}

export interface AuthFlowSimulation {
  mode: AuthFlowMode;
  condition: TokenCondition;
  finalHttpStatus: number;
  finalOutcome: string;
  steps: AuthFlowStep[];
}

export function simulateAuthenticationFlow(
  mode: AuthFlowMode,
  condition: TokenCondition = 'valid'
): AuthFlowSimulation {
  if (mode === 'login') {
    const badCreds = condition === 'missing' || condition === 'bad-signature';
    const steps: AuthFlowStep[] = [
      {
        index: 0,
        componentId: 'client',
        componentName: 'Client',
        status: 'OK',
        responsibility: 'Submits POST login credentials over HTTPS.',
        inputOutput: 'POST /api/auth/login { email, password } -> FilterChain',
        springConcept: 'Permitted Auth Route (.requestMatchers("/api/auth/**").permitAll())',
        javaSnippet: `POST /api/auth/login\n{ "username": "demo_user", "password": "••••••••" }`,
        commonMistake: 'Sending plaintext passwords over unencrypted HTTP outside localhost.',
      },
      {
        index: 1,
        componentId: 'login-controller',
        componentName: 'Login Controller',
        status: 'OK',
        responsibility: 'Validates LoginRequest DTO and delegates to AuthenticationManager.',
        inputOutput: 'LoginRequest -> UsernamePasswordAuthenticationToken',
        springConcept: '@RestController + Jakarta @Valid',
        javaSnippet: `Authentication auth = authManager.authenticate(\n  new UsernamePasswordAuthenticationToken(req.user(), req.pass()));`,
        commonMistake: 'Comparing raw passwords manually in the controller instead of delegating to AuthenticationManager.',
      },
      {
        index: 2,
        componentId: 'auth-manager',
        componentName: 'Authentication Manager',
        status: 'OK',
        responsibility: 'Routes token to DaoAuthenticationProvider.',
        inputOutput: 'Unauthenticated token -> Provider lookup',
        springConcept: 'AuthenticationManager & ProviderManager',
        javaSnippet: `@Bean\npublic AuthenticationManager authManager(AuthenticationConfiguration cfg) { return cfg.getAuthenticationManager(); }`,
        commonMistake: 'Leaving UserDetailsService or PasswordEncoder unregistered as beans.',
      },
      {
        index: 3,
        componentId: 'user-details',
        componentName: 'UserDetailsService',
        status: 'OK',
        responsibility: 'Loads UserDetails & granted roles (`ROLE_USER` / `ROLE_ADMIN`) cleanly.',
        inputOutput: 'username -> Stored UserDetails + BCrypt hash',
        springConcept: 'CustomUserDetailsService (verified in emas-backend & IronWall)',
        javaSnippet: `return userRepo.findByEmail(email).orElseThrow(() -> new UsernameNotFoundException(email));`,
        commonMistake: 'Returning empty roles list causing every RBAC check to return 403.',
      },
      {
        index: 4,
        componentId: 'password-check',
        componentName: 'Password Verification',
        status: badCreds ? 'ERROR' : 'OK',
        responsibility: 'Compares raw login password against stored BCrypt salted digest.',
        inputOutput: badCreds
          ? 'Mismatch -> BadCredentialsException (401)'
          : 'BCrypt matches -> Authenticated Principal',
        springConcept: 'BCryptPasswordEncoder',
        javaSnippet: `passwordEncoder.matches(rawPassword, userDetails.getPassword())`,
        commonMistake: 'Storing plaintext passwords or unsalted MD5/SHA hashes.',
      },
    ];

    if (badCreds) {
      return {
        mode,
        condition,
        finalHttpStatus: 401,
        finalOutcome: 'Authentication failed at Password Verification (401 Unauthorized).',
        steps,
      };
    }

    steps.push(
      {
        index: 5,
        componentId: 'jwt-gen',
        componentName: 'JWT Generation',
        status: 'OK',
        responsibility: 'JwtUtil builds signed illustrative token with `sub`, `role`, `iat`, `exp`.',
        inputOutput: 'Authenticated Principal -> Signed Header.Payload.Signature',
        springConcept: 'JwtUtil / JJWT library signing key kept on server only',
        javaSnippet: `Jwts.builder().subject(user).claim("role", role).expiration(exp).signWith(key).compact()`,
        commonMistake: 'Hardcoding signing secrets in git source control or omitting token expiration.',
      },
      {
        index: 6,
        componentId: 'token-return',
        componentName: 'Token Returned',
        status: 'OK',
        responsibility: 'Returns illustrative Access Token DTO to caller (stateless session).',
        inputOutput: '200 OK { accessToken: "eyJ...DUMMY" }',
        springConcept: 'Stateless AuthResponse DTO',
        javaSnippet: `return ResponseEntity.ok(new AuthResponse(dummyToken, role));`,
        commonMistake: 'Embedding sensitive PII or database passwords inside base64-readable JWT payload claims.',
      }
    );

    return {
      mode,
      condition,
      finalHttpStatus: 200,
      finalOutcome: 'Login succeeded; illustrative Bearer JWT issued (educational example).',
      steps,
    };
  }

  // Protected Request Flow
  const hasHeader = condition !== 'missing';
  const steps: AuthFlowStep[] = [
    {
      index: 0,
      componentId: 'client',
      componentName: 'Client',
      status: 'OK',
      responsibility: 'Invokes protected admin/employee endpoint.',
      inputOutput: 'DELETE /api/admin/policies/9 -> SecurityFilterChain',
      springConcept: 'Protected REST Request',
      javaSnippet: `DELETE /api/admin/policies/9`,
      commonMistake: 'Calling protected route before authenticating or refreshing expired token.',
    },
    {
      index: 1,
      componentId: 'auth-header',
      componentName: 'Authorization Header',
      status: hasHeader ? 'OK' : 'ERROR',
      responsibility: 'Carries `Authorization: Bearer <token>` on every HTTP request.',
      inputOutput: hasHeader
        ? 'Header extracted cleanly'
        : 'Header missing -> Anonymous caller (401)',
      springConcept: 'Stateless Bearer Token Convention',
      javaSnippet: `String header = request.getHeader("Authorization"); // expects "Bearer <jwt>"`,
      commonMistake: 'Sending token without the `"Bearer "` prefix expected by parser filters.',
    },
  ];

  if (!hasHeader) {
    return {
      mode,
      condition,
      finalHttpStatus: 401,
      finalOutcome: 'Rejected 401 Unauthorized — Authorization Bearer header absent.',
      steps,
    };
  }

  steps.push({
    index: 2,
    componentId: 'jwt-filter',
    componentName: 'JWT Authentication Filter',
    status: 'OK',
    responsibility: 'Intercepts servlet chain once per request before UsernamePasswordAuthenticationFilter.',
    inputOutput: 'Bearer token stripped -> passed to JwtUtil parser',
    springConcept: 'OncePerRequestFilter',
    javaSnippet: `public class JwtFilter extends OncePerRequestFilter { ... }`,
    commonMistake: 'Forgetting `filterChain.doFilter(req, res)` at the end of the filter method.',
  });

  const tokenValid = condition !== 'expired' && condition !== 'bad-signature';
  steps.push({
    index: 3,
    componentId: 'token-validation',
    componentName: 'Token Validation',
    status: tokenValid ? 'OK' : 'ERROR',
    responsibility: 'Verifies HMAC signature integrity and confirms `exp` timestamp has not passed.',
    inputOutput:
      condition === 'expired'
        ? 'ExpiredJwtException -> 401 Unauthorized'
        : condition === 'bad-signature'
          ? 'SignatureException -> 401 Unauthorized'
          : 'Signature & `exp` valid -> Claims extracted',
    springConcept: 'Cryptographic Signature & Expiration Verification',
    javaSnippet: `Claims claims = jwtUtil.extractAllClaims(token); // throws on tamper or expiry`,
    commonMistake: 'Decoding base64 payload manually with `parseClaimsJwt` without signature verification.',
  });

  if (!tokenValid) {
    return {
      mode,
      condition,
      finalHttpStatus: 401,
      finalOutcome:
        condition === 'expired'
          ? 'Rejected 401 Unauthorized — JWT `exp` timestamp has expired.'
          : 'Rejected 401 Unauthorized — JWT signature verification failed.',
      steps,
    };
  }

  const wrongRole = condition === 'wrong-role';
  steps.push({
    index: 4,
    componentId: 'security-context',
    componentName: 'Security Context',
    status: 'OK',
    responsibility: 'Stores UsernamePasswordAuthenticationToken with authorities in SecurityContextHolder.',
    inputOutput: wrongRole ? 'Authorities: [ROLE_EMPLOYEE]' : 'Authorities: [ROLE_ADMIN]',
    springConcept: 'Thread-local SecurityContextHolder (cleared after request finishes)',
    javaSnippet: `SecurityContextHolder.getContext().setAuthentication(authToken);`,
    commonMistake: 'Omitting `"ROLE_"` prefix when constructing authorities checked by `hasRole("ADMIN")`.',
  });

  steps.push({
    index: 5,
    componentId: 'protected-controller',
    componentName: 'Protected Controller',
    status: wrongRole ? 'ERROR' : 'OK',
    responsibility: 'AuthorizationFilter / `@PreAuthorize("hasRole(\'ADMIN\')")` gates controller entry.',
    inputOutput: wrongRole
      ? '403 Forbidden — Authenticated user lacks ROLE_ADMIN'
      : '200 OK — Request executed cleanly',
    springConcept: 'Method & Route RBAC Enforcement',
    javaSnippet: `@PreAuthorize("hasRole('ADMIN')")\n@DeleteMapping("/policies/{id}")`,
    commonMistake: 'Returning HTTP 401 instead of 403 when an authenticated user simply lacks required privileges.',
  });

  return {
    mode,
    condition,
    finalHttpStatus: wrongRole ? 403 : 200,
    finalOutcome: wrongRole
      ? 'Rejected 403 Forbidden — Authenticated caller lacks ADMIN role.'
      : 'Authorized 200 OK — Filter chain authenticated and controller executed cleanly.',
    steps,
  };
}
