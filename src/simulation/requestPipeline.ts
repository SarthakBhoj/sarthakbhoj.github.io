export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface DemoUserRecord {
  id: number;
  name: string;
  email: string;
  role: 'EMPLOYEE' | 'CONTRACTOR' | 'ADMIN';
}

export interface ApiExplorerRequest {
  method: HttpMethod;
  endpoint: string;
  queryRole?: string;
  headers: {
    authorization?: string;
    contentType?: string;
  };
  bodyText: string;
}

export interface PipelineLayerStep {
  layerId: string;
  layerName: string;
  status: 'OK' | 'WARN' | 'ERROR';
  responsibility: string;
  inputSummary: string;
  outputSummary: string;
  codeExcerpt: string;
  durationMs: number;
}

export interface ApiExplorerResult {
  mode: 'EDUCATIONAL_SIMULATION';
  statusCode: number;
  statusText: string;
  responseHeaders: Record<string, string>;
  responseBody: unknown;
  steps: PipelineLayerStep[];
  nextUsers: DemoUserRecord[];
}

export const INITIAL_DEMO_USERS: DemoUserRecord[] = [
  { id: 1, name: 'Aarav Kulkarni', email: 'aarav.demo@example.invalid', role: 'EMPLOYEE' },
  { id: 2, name: 'Meera Joshi', email: 'meera.demo@example.invalid', role: 'ADMIN' },
  { id: 3, name: 'Rohan Nair', email: 'rohan.demo@example.invalid', role: 'CONTRACTOR' },
];

export type ReactorScenarioId =
  | 'post-order'
  | 'get-user'
  | 'emas-employees'
  | 'ironwall-login';

export interface ReactorSimulationOutput {
  mode: 'EDUCATIONAL_SIMULATION';
  scenarioId: ReactorScenarioId;
  title: string;
  method: HttpMethod;
  path: string;
  outcome: 'SUCCESS' | 'REJECTED';
  httpStatus: number;
  requestPayloadSummary: string;
  responsePayloadSummary: string;
  steps: PipelineLayerStep[];
}

export function executeApiExplorerRequest(
  req: ApiExplorerRequest,
  currentUsers: DemoUserRecord[]
): ApiExplorerResult {
  const path = req.endpoint.trim();
  const users = currentUsers.map((u) => ({ ...u }));
  const idMatch = path.match(/^\/api\/users\/(\d+)$/);
  const listMatch = /^\/api\/users$/.test(path);

  const steps: PipelineLayerStep[] = [
    {
      layerId: 'client',
      layerName: 'Client',
      status: 'OK',
      responsibility: 'Dispatches HTTP request with headers and optional JSON body.',
      inputSummary: `${req.method} ${path}${req.queryRole ? `?role=${req.queryRole}` : ''}`,
      outputSummary: `Header Auth: ${req.headers.authorization ? 'Present' : 'None'}`,
      codeExcerpt: `fetch("${path}", { method: "${req.method}" })`,
      durationMs: 2,
    },
    {
      layerId: 'controller',
      layerName: 'REST Controller',
      status: listMatch || idMatch ? 'OK' : 'ERROR',
      responsibility: 'Matches HTTP method & path template via @RequestMapping / @PathVariable.',
      inputSummary: `${req.method} ${path}`,
      outputSummary:
        listMatch || idMatch
          ? 'Mapped to UserController handler'
          : '404 No handler mapping matched',
      codeExcerpt: `@RestController\n@RequestMapping("/api/users")\npublic class UserController { ... }`,
      durationMs: 4,
    },
  ];

  const baseHeaders = {
    'X-Simulation-Mode': 'EDUCATIONAL-DEMO-ONLY',
    'Content-Type': 'application/json',
  };

  if (!listMatch && !idMatch) {
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      statusCode: 404,
      statusText: 'Not Found',
      responseHeaders: baseHeaders,
      responseBody: {
        simulated: true,
        error: 'NOT_FOUND',
        message: `Supported educational demo paths are /api/users and /api/users/{id}`,
      },
      steps,
      nextUsers: users,
    };
  }

  let parsedBody: Partial<DemoUserRecord> | null = null;
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    try {
      parsedBody = JSON.parse(req.bodyText || '{}');
    } catch {
      steps.push({
        layerId: 'validation',
        layerName: 'Request Validation',
        status: 'ERROR',
        responsibility: 'Deserializes JSON with Jackson and evaluates Jakarta `@Valid` constraints.',
        inputSummary: req.bodyText || '(empty)',
        outputSummary: '400 Malformed JSON body',
        codeExcerpt: `public ResponseEntity<?> create(@Valid @RequestBody UserRequest dto)`,
        durationMs: 3,
      });
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 400,
        statusText: 'Bad Request',
        responseHeaders: baseHeaders,
        responseBody: { simulated: true, error: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
        steps,
        nextUsers: users,
      };
    }

    if (req.method === 'POST' && (!parsedBody?.name?.trim() || !parsedBody?.email?.includes('@'))) {
      steps.push({
        layerId: 'validation',
        layerName: 'Request Validation',
        status: 'ERROR',
        responsibility: 'Evaluates `@NotBlank name` and `@Email email` before invoking Service layer.',
        inputSummary: JSON.stringify(parsedBody),
        outputSummary: '400 MethodArgumentNotValidException',
        codeExcerpt: `public record CreateUserDto(@NotBlank String name, @Email String email) {}`,
        durationMs: 4,
      });
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 400,
        statusText: 'Bad Request',
        responseHeaders: baseHeaders,
        responseBody: {
          simulated: true,
          error: 'VALIDATION_FAILED',
          fields: ['name must not be blank', 'email must contain @'],
        },
        steps,
        nextUsers: users,
      };
    }
  }

  steps.push({
    layerId: 'validation',
    layerName: 'Request Validation',
    status: 'OK',
    responsibility: 'Validates path variables, query parameters, and `@Valid` DTO annotations.',
    inputSummary: req.queryRole ? `query role=${req.queryRole}` : 'Validated parameters & payload',
    outputSummary: 'Passed DTO validation',
    codeExcerpt: `public ResponseEntity<?> handle(@PathVariable(required = false) Long id, @Valid UserDto body)`,
    durationMs: 3,
  });

  if (req.method === 'GET' && listMatch) {
    const roleFilter = req.queryRole?.trim().toUpperCase();
    const filtered = roleFilter
      ? users.filter((u) => u.role === roleFilter)
      : users;
    steps.push(
      {
        layerId: 'service',
        layerName: 'Service Layer',
        status: 'OK',
        responsibility: 'Executes read-only use case logic and delegates query filtering.',
        inputSummary: `listUsers(role=${req.queryRole || 'ALL'})`,
        outputSummary: `Prepared query for ${filtered.length} record(s)`,
        codeExcerpt: `public List<UserDto> listUsers(String role) { return repo.findAllFiltered(role); }`,
        durationMs: 5,
      },
      {
        layerId: 'repository',
        layerName: 'Repository',
        status: 'OK',
        responsibility: 'Translates domain method call into Spring Data JPA SQL query.',
        inputSummary: 'UserRepository query',
        outputSummary: 'Executes parameterized SELECT',
        codeExcerpt: `List<User> findByRole(String role);`,
        durationMs: 4,
      },
      {
        layerId: 'database',
        layerName: 'Database',
        status: 'OK',
        responsibility: 'Reads matching rows from educational in-memory demo store.',
        inputSummary: 'SELECT * FROM demo_users',
        outputSummary: `Returned ${filtered.length} row(s)`,
        codeExcerpt: `-- Educational demo store simulation`,
        durationMs: 6,
      },
      {
        layerId: 'response',
        layerName: 'Response',
        status: 'OK',
        responsibility: 'Serializes DTO list to JSON via Jackson with HTTP 200 OK.',
        inputSummary: `${filtered.length} UserDto objects`,
        outputSummary: 'HTTP 200 OK JSON',
        codeExcerpt: `return ResponseEntity.ok(filteredDtos);`,
        durationMs: 2,
      }
    );
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      statusCode: 200,
      statusText: 'OK',
      responseHeaders: baseHeaders,
      responseBody: { simulated: true, count: filtered.length, items: filtered },
      steps,
      nextUsers: users,
    };
  }

  if (req.method === 'POST' && listMatch && parsedBody) {
    const nextId = users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    const created: DemoUserRecord = {
      id: nextId,
      name: String(parsedBody.name).trim(),
      email: String(parsedBody.email).trim(),
      role:
        parsedBody.role === 'ADMIN' || parsedBody.role === 'CONTRACTOR'
          ? parsedBody.role
          : 'EMPLOYEE',
    };
    const nextUsers = [...users, created];
    steps.push(
      {
        layerId: 'service',
        layerName: 'Service Layer',
        status: 'OK',
        responsibility: 'Maps CreateUserDto to domain entity inside transaction boundary.',
        inputSummary: created.name,
        outputSummary: 'Ready for INSERT',
        codeExcerpt: `@Transactional\npublic UserDto create(CreateUserDto dto) { return UserDto.from(repo.save(new User(dto))); }`,
        durationMs: 6,
      },
      {
        layerId: 'repository',
        layerName: 'Repository',
        status: 'OK',
        responsibility: 'Calls JpaRepository.save(entity) to persist row.',
        inputSummary: `User(id=new, email=${created.email})`,
        outputSummary: `Assigned id=${nextId}`,
        codeExcerpt: `User saved = userRepository.save(entity);`,
        durationMs: 4,
      },
      {
        layerId: 'database',
        layerName: 'Database',
        status: 'OK',
        responsibility: 'Inserts new row in demo user store (session memory only).',
        inputSummary: 'INSERT INTO demo_users ...',
        outputSummary: `Committed id=${nextId}`,
        codeExcerpt: `-- Educational demo store commit`,
        durationMs: 7,
      },
      {
        layerId: 'response',
        layerName: 'Response',
        status: 'OK',
        responsibility: 'Returns HTTP 201 Created with persisted DTO.',
        inputSummary: `UserDto(id=${nextId})`,
        outputSummary: 'HTTP 201 Created',
        codeExcerpt: `return ResponseEntity.status(HttpStatus.CREATED).body(dto);`,
        durationMs: 2,
      }
    );
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      statusCode: 201,
      statusText: 'Created',
      responseHeaders: baseHeaders,
      responseBody: { simulated: true, created },
      steps,
      nextUsers,
    };
  }

  if (idMatch) {
    const targetId = Number(idMatch[1]);
    const idx = users.findIndex((u) => u.id === targetId);
    const existing = idx >= 0 ? users[idx] : null;

    if (!existing) {
      steps.push(
        {
          layerId: 'service',
          layerName: 'Service Layer',
          status: 'ERROR',
          responsibility: 'Throws ResourceNotFoundException when Optional<User> is empty.',
          inputSummary: `findUserById(${targetId})`,
          outputSummary: 'ResourceNotFoundException',
          codeExcerpt: `userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Not found"));`,
          durationMs: 5,
        },
        {
          layerId: 'response',
          layerName: 'Response',
          status: 'ERROR',
          responsibility: 'GlobalExceptionHandler translates exception into HTTP 404 JSON.',
          inputSummary: 'ResourceNotFoundException',
          outputSummary: 'HTTP 404 Not Found',
          codeExcerpt: `@ExceptionHandler(ResourceNotFoundException.class)`,
          durationMs: 2,
        }
      );
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 404,
        statusText: 'Not Found',
        responseHeaders: baseHeaders,
        responseBody: { simulated: true, error: 'USER_NOT_FOUND', id: targetId },
        steps,
        nextUsers: users,
      };
    }

    if (req.method === 'GET') {
      steps.push(
        {
          layerId: 'service',
          layerName: 'Service Layer',
          status: 'OK',
          responsibility: 'Fetches single user DTO.',
          inputSummary: `id=${targetId}`,
          outputSummary: existing.email,
          codeExcerpt: `return UserDto.from(userRepo.findById(id).orElseThrow());`,
          durationMs: 4,
        },
        {
          layerId: 'repository',
          layerName: 'Repository',
          status: 'OK',
          responsibility: 'Executes Primary Key lookup.',
          inputSummary: `findById(${targetId})`,
          outputSummary: '1 Entity found',
          codeExcerpt: `Optional<User> findById(Long id);`,
          durationMs: 3,
        },
        {
          layerId: 'database',
          layerName: 'Database',
          status: 'OK',
          responsibility: 'Index lookup by primary key id.',
          inputSummary: `SELECT * FROM demo_users WHERE id=${targetId}`,
          outputSummary: '1 Row',
          codeExcerpt: `-- PK lookup`,
          durationMs: 4,
        },
        {
          layerId: 'response',
          layerName: 'Response',
          status: 'OK',
          responsibility: 'Returns HTTP 200 OK JSON.',
          inputSummary: existing.name,
          outputSummary: 'HTTP 200 OK',
          codeExcerpt: `return ResponseEntity.ok(dto);`,
          durationMs: 2,
        }
      );
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 200,
        statusText: 'OK',
        responseHeaders: baseHeaders,
        responseBody: { simulated: true, item: existing },
        steps,
        nextUsers: users,
      };
    }

    if ((req.method === 'PUT' || req.method === 'PATCH') && parsedBody) {
      const updated: DemoUserRecord = {
        ...existing,
        name: parsedBody.name?.trim() || existing.name,
        email: parsedBody.email?.trim() || existing.email,
        role:
          parsedBody.role === 'ADMIN' ||
          parsedBody.role === 'CONTRACTOR' ||
          parsedBody.role === 'EMPLOYEE'
            ? parsedBody.role
            : existing.role,
      };
      users[idx] = updated;
      steps.push(
        {
          layerId: 'service',
          layerName: 'Service Layer',
          status: 'OK',
          responsibility:
            req.method === 'PUT'
              ? 'Applies full resource replacement within @Transactional scope.'
              : 'Applies partial field update only for provided keys.',
          inputSummary: JSON.stringify(parsedBody),
          outputSummary: `Updated ${updated.name}`,
          codeExcerpt: `@Transactional\npublic UserDto update(Long id, UpdateUserDto dto) { ... }`,
          durationMs: 6,
        },
        {
          layerId: 'repository',
          layerName: 'Repository',
          status: 'OK',
          responsibility: 'Flushes dirty entity state via Hibernate dirty-checking.',
          inputSummary: `UPDATE id=${targetId}`,
          outputSummary: 'Entity synchronized',
          codeExcerpt: `repo.save(entity);`,
          durationMs: 4,
        },
        {
          layerId: 'database',
          layerName: 'Database',
          status: 'OK',
          responsibility: 'Commits updated row in demo store.',
          inputSummary: `UPDATE demo_users SET ... WHERE id=${targetId}`,
          outputSummary: '1 Row updated',
          codeExcerpt: `-- Demo store update`,
          durationMs: 6,
        },
        {
          layerId: 'response',
          layerName: 'Response',
          status: 'OK',
          responsibility: 'Returns HTTP 200 OK with updated DTO.',
          inputSummary: updated.email,
          outputSummary: 'HTTP 200 OK',
          codeExcerpt: `return ResponseEntity.ok(updatedDto);`,
          durationMs: 2,
        }
      );
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 200,
        statusText: 'OK',
        responseHeaders: baseHeaders,
        responseBody: { simulated: true, updated },
        steps,
        nextUsers: users,
      };
    }

    if (req.method === 'DELETE') {
      const nextUsers = users.filter((u) => u.id !== targetId);
      steps.push(
        {
          layerId: 'service',
          layerName: 'Service Layer',
          status: 'OK',
          responsibility: 'Authorizes deletion and triggers repository removal.',
          inputSummary: `deleteUser(${targetId})`,
          outputSummary: 'Deletion scheduled',
          codeExcerpt: `userRepo.delete(existing);`,
          durationMs: 5,
        },
        {
          layerId: 'repository',
          layerName: 'Repository',
          status: 'OK',
          responsibility: 'Executes DELETE statement.',
          inputSummary: `deleteById(${targetId})`,
          outputSummary: 'Deleted',
          codeExcerpt: `DELETE FROM demo_users WHERE id = ?`,
          durationMs: 4,
        },
        {
          layerId: 'database',
          layerName: 'Database',
          status: 'OK',
          responsibility: 'Removes row from session demo store.',
          inputSummary: `DELETE id=${targetId}`,
          outputSummary: '1 Row deleted',
          codeExcerpt: `-- Demo store commit`,
          durationMs: 5,
        },
        {
          layerId: 'response',
          layerName: 'Response',
          status: 'OK',
          responsibility: 'Returns HTTP 200 OK deletion summary.',
          inputSummary: `id=${targetId}`,
          outputSummary: 'HTTP 200 OK',
          codeExcerpt: `return ResponseEntity.ok(Map.of("deletedId", id));`,
          durationMs: 2,
        }
      );
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        statusCode: 200,
        statusText: 'OK',
        responseHeaders: baseHeaders,
        responseBody: { simulated: true, deletedId: targetId },
        steps,
        nextUsers,
      };
    }
  }

  return {
    mode: 'EDUCATIONAL_SIMULATION',
    statusCode: 405,
    statusText: 'Method Not Allowed',
    responseHeaders: baseHeaders,
    responseBody: { simulated: true, error: 'METHOD_NOT_ALLOWED', method: req.method, path },
    steps,
    nextUsers: users,
  };
}

export function executeReactorPipeline(
  scenarioId: ReactorScenarioId,
  faultMode: 'none' | 'unauthorized' | 'validation-error'
): ReactorSimulationOutput {
  if (scenarioId === 'emas-employees') {
    const steps: PipelineLayerStep[] = [
      {
        layerId: 'client',
        layerName: 'Client',
        status: 'OK',
        responsibility: 'Frontend client (:5173) sends CORS-allowed GET request.',
        inputSummary: 'GET /api/v1/employees',
        outputSummary: faultMode === 'unauthorized' ? 'No JWT header' : 'Bearer JWT attached',
        codeExcerpt: `GET /api/v1/employees\nOrigin: http://localhost:5173`,
        durationMs: 3,
      },
      {
        layerId: 'gateway',
        layerName: 'REST Gateway & CORS',
        status: 'OK',
        responsibility: 'Checks allowed CORS origin policy matching emas-backend SecurityConfig.',
        inputSummary: 'Origin check',
        outputSummary: 'CORS Allowed -> Pass to FilterChain',
        codeExcerpt: `// emas-backend: permits localhost:5173 & localhost:8081`,
        durationMs: 4,
      },
      {
        layerId: 'security',
        layerName: 'Security Filter (JwtFilter)',
        status: faultMode === 'unauthorized' ? 'ERROR' : 'OK',
        responsibility: 'Validates JWT via JwtUtil + CustomUserDetailsService and populates SecurityContext.',
        inputSummary: faultMode === 'unauthorized' ? 'Missing Bearer token' : 'Signed educational JWT',
        outputSummary: faultMode === 'unauthorized' ? 'HTTP 401 Rejected at filter chain' : 'ROLE_ADMIN authenticated',
        codeExcerpt: `// Verified in emas-backend/security/JwtFilter.java`,
        durationMs: 7,
      },
    ];

    if (faultMode === 'unauthorized') {
      return {
        mode: 'EDUCATIONAL_SIMULATION',
        scenarioId,
        title: 'EMAS Architecture Flow — Employee Listing (Educational Simulation)',
        method: 'GET',
        path: '/api/v1/employees',
        outcome: 'REJECTED',
        httpStatus: 401,
        requestPayloadSummary: 'GET /api/v1/employees (missing Bearer token)',
        responsePayloadSummary: '{"simulated":true,"status":401,"error":"Unauthorized"}',
        steps,
      };
    }

    steps.push(
      {
        layerId: 'controller',
        layerName: 'UserController',
        status: 'OK',
        responsibility: 'Delegates request to Service interface without exposing JPA entity directly.',
        inputSummary: 'Authenticated principal',
        outputSummary: 'Calls userService.getAllUsers()',
        codeExcerpt: `// emas-backend separates dto/request & dto/response packages`,
        durationMs: 4,
      },
      {
        layerId: 'service',
        layerName: 'UserServiceImpl',
        status: 'OK',
        responsibility: 'Applies business filtering and maps User entities into EmployeeResponse DTOs.',
        inputSummary: 'List request',
        outputSummary: 'EmployeeResponse DTO list',
        codeExcerpt: `public List<UserResponse> findAll() { ... }`,
        durationMs: 8,
      },
      {
        layerId: 'repository',
        layerName: 'UserRepository',
        status: 'OK',
        responsibility: 'Spring Data JPA repository queries PostgreSQL cleanly.',
        inputSummary: 'findAll()',
        outputSummary: 'SQL SELECT executed',
        codeExcerpt: `public interface UserRepository extends JpaRepository<User, Long> {}`,
        durationMs: 5,
      },
      {
        layerId: 'database',
        layerName: 'PostgreSQL',
        status: 'OK',
        responsibility: 'Returns simulated employee rows corresponding to PostgreSQL table.',
        inputSummary: 'SELECT * FROM users',
        outputSummary: '200 OK (Simulated payload)',
        codeExcerpt: `-- PostgreSQL service defined in emas-backend/compose.yaml`,
        durationMs: 9,
      }
    );

    return {
      mode: 'EDUCATIONAL_SIMULATION',
      scenarioId,
      title: 'EMAS Architecture Flow — Employee Listing (Educational Simulation)',
      method: 'GET',
      path: '/api/v1/employees',
      outcome: 'SUCCESS',
      httpStatus: 200,
      requestPayloadSummary: 'GET /api/v1/employees + Bearer <educational-jwt>',
      responsePayloadSummary: '{"simulated":true,"sourcePattern":"emas-backend","itemsCount":3}',
      steps,
    };
  }

  // Default & flagship: POST /api/orders educational full-stack flow (plus get-user / ironwall-login)
  const isLogin = scenarioId === 'ironwall-login';
  const method: HttpMethod = scenarioId === 'get-user' ? 'GET' : 'POST';
  const path =
    isLogin
      ? '/auth/login'
      : scenarioId === 'get-user'
        ? '/api/users/101'
        : '/api/orders';

  const reqSummary =
    isLogin
      ? '{"userId":"OP-04","pin":"****","totpCode":"482910"} [DEMO]'
      : scenarioId === 'get-user'
        ? 'GET /api/users/101'
        : '{"userId":101,"productId":501,"quantity":2}';

  const steps: PipelineLayerStep[] = [
    {
      layerId: 'client',
      layerName: 'Client',
      status: 'OK',
      responsibility: 'Submits structured JSON API request over HTTP.',
      inputSummary: `${method} ${path}`,
      outputSummary: reqSummary,
      codeExcerpt: `${method} ${path}\nContent-Type: application/json`,
      durationMs: 2,
    },
    {
      layerId: 'gateway',
      layerName: 'REST Gateway',
      status: 'OK',
      responsibility: 'Routes URL prefix & applies servlet DispatcherServlet dispatch.',
      inputSummary: path,
      outputSummary: 'Dispatched into Security Filter Chain',
      codeExcerpt: `// DispatcherServlet -> HandlerMapping`,
      durationMs: 3,
    },
    {
      layerId: 'security',
      layerName: 'Security Filter',
      status: faultMode === 'unauthorized' && !isLogin ? 'ERROR' : 'OK',
      responsibility: isLogin
        ? 'Permits /auth/login as public auth endpoint in SecurityFilterChain.'
        : 'Extracts Bearer JWT and authenticates SecurityContextHolder.',
      inputSummary: isLogin ? 'Public login route' : 'Authorization Bearer header',
      outputSummary:
        faultMode === 'unauthorized' && !isLogin
          ? '401 Unauthorized — Missing/invalid token'
          : 'SecurityContext populated',
      codeExcerpt: `chain.doFilter(request, response);`,
      durationMs: 6,
    },
  ];

  if (faultMode === 'unauthorized' && !isLogin) {
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      scenarioId,
      title: `Spring Boot Pipeline — ${method} ${path}`,
      method,
      path,
      outcome: 'REJECTED',
      httpStatus: 401,
      requestPayloadSummary: reqSummary,
      responsePayloadSummary: '{"simulated":true,"status":401,"message":"Authentication required"}',
      steps,
    };
  }

  steps.push({
    layerId: 'controller',
    layerName: isLogin ? 'AuthController' : 'OrderController',
    status: faultMode === 'validation-error' ? 'ERROR' : 'OK',
    responsibility: 'Deserializes DTO and validates annotations (`@Valid`).',
    inputSummary: reqSummary,
    outputSummary:
      faultMode === 'validation-error'
        ? '400 Bad Request — quantity must be >= 1'
        : 'DTO validated -> Service invoked',
    codeExcerpt: `@PostMapping("${path}")\npublic ResponseEntity<?> handle(@Valid @RequestBody RequestDto dto)`,
    durationMs: 5,
  });

  if (faultMode === 'validation-error') {
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      scenarioId,
      title: `Spring Boot Pipeline — ${method} ${path}`,
      method,
      path,
      outcome: 'REJECTED',
      httpStatus: 400,
      requestPayloadSummary: '{"userId":101,"productId":501,"quantity":-1}',
      responsePayloadSummary: '{"simulated":true,"status":400,"error":"Validation failed on quantity"}',
      steps,
    };
  }

  steps.push(
    {
      layerId: 'service',
      layerName: isLogin ? 'AuthService + TOTPService' : 'OrderService (@Transactional)',
      status: 'OK',
      responsibility: isLogin
        ? 'Verifies BCrypt credential + TOTP code and invokes JwtUtil (IronWall-Backend pattern).'
        : 'Coordinates order aggregate creation and stock check inside ACID DB boundary.',
      inputSummary: reqSummary,
      outputSummary: isLogin ? 'Issued dummy educational JWT' : 'Order #9001 prepared',
      codeExcerpt: isLogin
        ? `// Pattern verified in IronWall-Backend AuthController + TOTPService`
        : `@Transactional\npublic OrderDto placeOrder(OrderRequest req) { ... }`,
      durationMs: 9,
    },
    {
      layerId: 'repository',
      layerName: isLogin ? 'UserAccountRepository' : 'OrderRepository',
      status: 'OK',
      responsibility: isLogin
        ? 'Loads UserAccount from MongoDB document store.'
        : 'Executes Spring Data JPA save/query.',
      inputSummary: isLogin ? 'findByUserId("OP-04")' : 'save(Order)',
      outputSummary: 'Data command forwarded to datastore',
      codeExcerpt: isLogin ? `MongoRepository<UserAccount, String>` : `JpaRepository<Order, Long>`,
      durationMs: 6,
    },
    {
      layerId: 'database',
      layerName: isLogin ? 'MongoDB (Simulated)' : 'PostgreSQL (Simulated)',
      status: 'OK',
      responsibility: 'Persists / reads educational sample record safely without external DB credentials.',
      inputSummary: isLogin ? 'db.users.findOne({ userId: "OP-04" })' : 'INSERT INTO orders ...; COMMIT;',
      outputSummary: isLogin ? '200 OK AuthToken [DEMO]' : '201 Created Order #9001 [DEMO]',
      codeExcerpt: `-- Educational simulation output only`,
      durationMs: 11,
    }
  );

  return {
    mode: 'EDUCATIONAL_SIMULATION',
    scenarioId,
    title: `Spring Boot Pipeline — ${method} ${path}`,
    method,
    path,
    outcome: 'SUCCESS',
    httpStatus: method === 'POST' && !isLogin ? 201 : 200,
    requestPayloadSummary: reqSummary,
    responsePayloadSummary: isLogin
      ? '{"simulated":true,"token":"eyJ...DUMMY_NOT_A_SECRET"}'
      : '{"simulated":true,"orderId":9001,"status":"CONFIRMED"}',
    steps,
  };
}
