export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface FixOption {
  id: string;
  label: string;
  code: string;
}

export interface StacktraceChallenge {
  id: string;
  incidentCode: string;
  title: string;
  service: string;
  difficulty: Difficulty;
  topic: string;
  timeLimitSec: number;
  basePoints: number;
  logOutput: string;
  codeLines: string[];
  buggyLineNumber: number; // 1-based line number
  hint: string;
  fixOptions: FixOption[];
  correctFixId: string;
  explanation: string;
}

export const STACKTRACE_CHALLENGES: StacktraceChallenge[] = [
  {
    id: 'npe-optional',
    incidentCode: 'INC-101',
    title: 'Missing User Crashes Profile Lookup',
    service: 'user-service',
    difficulty: 'Easy',
    topic: 'NullPointerException',
    timeLimitSec: 45,
    basePoints: 100,
    logOutput:
      'ERROR [http-nio-8080-exec-4] GlobalExceptionHandler: java.lang.NullPointerException: Cannot invoke "User.getEmail()" because "user" is null at UserService.java:5',
    codeLines: [
      'public String getNormalizedEmail(Long id) {',
      '    User user = userRepository.findById(id).orElse(null);',
      '    log.info("Loaded profile lookup for id={}", id);',
      '    if (id == null) return "";',
      '    return user.getEmail().toLowerCase();',
      '}',
    ],
    buggyLineNumber: 5,
    hint: 'What happens when findById(id) finds no matching row and orElse(null) returns null?',
    fixOptions: [
      {
        id: 'a',
        label: 'Use Optional mapping and throw or return a fallback',
        code: 'return userRepository.findById(id).map(u -> u.getEmail().toLowerCase()).orElseThrow(() -> new ResourceNotFoundException("User not found"));',
      },
      {
        id: 'b',
        label: 'Wrap the method with @Async',
        code: '@Async public String getNormalizedEmail(Long id) { ... }',
      },
      {
        id: 'c',
        label: 'Change orElse(null) to .get()',
        code: 'User user = userRepository.findById(id).get();',
      },
      {
        id: 'd',
        label: 'Cast user to Object before calling getEmail()',
        code: 'return ((Object) user).toString();',
      },
    ],
    correctFixId: 'a',
    explanation:
      'findById returns Optional<User>. Returning null via orElse(null) and calling user.getEmail() throws NullPointerException when absent. Mapping the Optional cleanly throws a handled 404 domain exception.',
  },
  {
    id: 'http-status-created',
    incidentCode: 'INC-104',
    title: 'Creation Endpoint Returns Wrong HTTP Status',
    service: 'employee-api',
    difficulty: 'Easy',
    topic: 'Incorrect HTTP Status Codes',
    timeLimitSec: 40,
    basePoints: 100,
    logOutput:
      'WARN [api-contract-test] Expected status <201 CREATED> for POST /api/employees, but received <200 OK>.',
    codeLines: [
      '@PostMapping("/employees")',
      'public ResponseEntity<EmployeeDto> create(@RequestBody @Valid EmployeeReq req) {',
      '    EmployeeDto saved = employeeService.createEmployee(req);',
      '    URI location = URI.create("/api/employees/" + saved.id());',
      '    return ResponseEntity.ok(saved);',
      '}',
    ],
    buggyLineNumber: 5,
    hint: 'RFC 9110 specifies a dedicated 2xx status code when a POST creates a new resource.',
    fixOptions: [
      {
        id: 'a',
        label: 'Return 204 No Content',
        code: 'return ResponseEntity.noContent().build();',
      },
      {
        id: 'b',
        label: 'Return 201 Created with Location header',
        code: 'return ResponseEntity.created(location).body(saved);',
      },
      {
        id: 'c',
        label: 'Return 302 Found',
        code: 'return ResponseEntity.status(HttpStatus.FOUND).body(saved);',
      },
      {
        id: 'd',
        label: 'Return 202 Accepted without body',
        code: 'return ResponseEntity.accepted().build();',
      },
    ],
    correctFixId: 'b',
    explanation:
      'Creating a new resource via POST should respond with 201 Created (and typically a Location header), rather than 200 OK or 204 No Content.',
  },
  {
    id: 'string-equality-bug',
    incidentCode: 'INC-108',
    title: 'Admin Check Fails for Dynamic Request Strings',
    service: 'role-guard',
    difficulty: 'Easy',
    topic: 'Incorrect Equality Comparisons',
    timeLimitSec: 40,
    basePoints: 100,
    logOutput:
      'WARN [audit-log] Caller with decoded role "ADMIN" received AccessDenied despite matching text.',
    codeLines: [
      'public boolean hasAdminPrivilege(String decodedRole) {',
      '    if (decodedRole == null) {',
      '        return false;',
      '    }',
      '    return decodedRole == "ADMIN";',
      '}',
    ],
    buggyLineNumber: 5,
    hint: 'Strings decoded from JSON or headers live at different Heap object addresses than string literals.',
    fixOptions: [
      {
        id: 'a',
        label: 'Use `"ADMIN".equals(decodedRole)` value equality',
        code: 'return "ADMIN".equals(decodedRole);',
      },
      {
        id: 'b',
        label: 'Convert decodedRole with toString()',
        code: 'return decodedRole.toString() == "ADMIN";',
      },
      {
        id: 'c',
        label: 'Compare String.length() == 5',
        code: 'return decodedRole.length() == 5;',
      },
      {
        id: 'd',
        label: 'Cast both strings to CharSequence',
        code: 'return (CharSequence) decodedRole == "ADMIN";',
      },
    ],
    correctFixId: 'a',
    explanation:
      '`==` checks reference identity (memory pointer), not character content. `"ADMIN".equals(decodedRole)` safely checks value equality without risk of NullPointerException.',
  },
  {
    id: 'loop-off-by-one-list',
    incidentCode: 'INC-112',
    title: 'Batch Export Crashes on Final Record',
    service: 'report-worker',
    difficulty: 'Easy',
    topic: 'NullPointer / Index Bounds',
    timeLimitSec: 40,
    basePoints: 100,
    logOutput:
      'ERROR [batch-1] IndexOutOfBoundsException: Index 5 out of bounds for length 5 at ReportExporter.java:4',
    codeLines: [
      'public List<String> extractNames(List<Employee> list) {',
      '    List<String> out = new ArrayList<>();',
      '    for (int i = 0; i <= list.size(); i++) {',
      '        out.add(list.get(i).getName());',
      '    }',
      '    return out;',
      '}',
    ],
    buggyLineNumber: 3,
    hint: 'Zero-indexed lists with size N have valid indices from 0 through N - 1.',
    fixOptions: [
      {
        id: 'a',
        label: 'Use strict less-than `i < list.size()` (or enhanced for-loop)',
        code: 'for (int i = 0; i < list.size(); i++) {',
      },
      {
        id: 'b',
        label: 'Start loop from i = 1',
        code: 'for (int i = 1; i <= list.size(); i++) {',
      },
      {
        id: 'c',
        label: 'Use LinkedList instead of ArrayList',
        code: 'List<String> out = new LinkedList<>();',
      },
      {
        id: 'd',
        label: 'Catch Exception and return empty list',
        code: 'try { ... } catch (Exception e) { return List.of(); }',
      },
    ],
    correctFixId: 'a',
    explanation:
      '`<= list.size()` reads index `list.size()`, throwing IndexOutOfBoundsException cleanly avoided with `< list.size()` or `for (Employee e : list)`.',
  },
  {
    id: 'missing-valid',
    incidentCode: 'INC-207',
    title: 'Invalid Email Bypasses Bean Validation',
    service: 'auth-service',
    difficulty: 'Medium',
    topic: 'Missing Request Validation',
    timeLimitSec: 45,
    basePoints: 125,
    logOutput:
      'ERROR [auth-service] Saved user with blank email "" despite @NotBlank and @Email annotations on RegisterRequest.',
    codeLines: [
      '@PostMapping("/register")',
      'public ResponseEntity<AuthResponse> register(',
      '        @RequestBody RegisterRequest request) {',
      '    AuthResponse response = authService.register(request);',
      '    return ResponseEntity.status(HttpStatus.CREATED).body(response);',
      '}',
    ],
    buggyLineNumber: 3,
    hint: 'Jakarta constraints on a DTO only execute automatically if Spring MVC is triggered on the parameter.',
    fixOptions: [
      {
        id: 'a',
        label: 'Add @Valid next to @RequestBody',
        code: 'public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request)',
      },
      {
        id: 'b',
        label: 'Add @Transactional on the controller',
        code: '@Transactional @PostMapping("/register")',
      },
      {
        id: 'c',
        label: 'Mark RegisterRequest fields as static',
        code: 'public static String email;',
      },
      {
        id: 'd',
        label: 'Change ResponseEntity return type to Object',
        code: 'public Object register(@RequestBody RegisterRequest request)',
      },
    ],
    correctFixId: 'a',
    explanation:
      'Without `@Valid` (or `@Validated`) on the controller argument, Jackson binds malformed fields straight into the controller without enforcing Jakarta Bean Validation.',
  },
  {
    id: 'jpql-param-mismatch',
    incidentCode: 'INC-215',
    title: 'Repository Query Fails at Startup',
    service: 'directory-service',
    difficulty: 'Medium',
    topic: 'Incorrect SQL / JPQL Query',
    timeLimitSec: 45,
    basePoints: 125,
    logOutput:
      'ERROR [main] QueryCreationException: Named parameter [email] not found in findByWorkEmail method arguments.',
    codeLines: [
      'public interface EmployeeRepository extends JpaRepository<Employee, Long> {',
      '    @Query("SELECT e FROM Employee e WHERE e.email = :email")',
      '    Optional<Employee> findByWorkEmail(',
      '            @Param("userEmail") String email',
      '    );',
      '}',
    ],
    buggyLineNumber: 4,
    hint: 'Compare the `:email` token in JPQL with the `@Param(...)` name.',
    fixOptions: [
      {
        id: 'a',
        label: 'Match `@Param("email")` to `:email` in the JPQL query',
        code: '@Param("email") String email',
      },
      {
        id: 'b',
        label: 'Change SELECT e to SELECT *',
        code: '@Query("SELECT * FROM Employee e WHERE e.email = :email")',
      },
      {
        id: 'c',
        label: 'Remove Optional wrapper from return type',
        code: 'Employee findByWorkEmail(@Param("userEmail") String email);',
      },
      {
        id: 'd',
        label: 'Replace WHERE e.email = :email with == :email',
        code: '@Query("SELECT e FROM Employee e WHERE e.email == :email")',
      },
    ],
    correctFixId: 'a',
    explanation:
      'In JPQL, `:email` binds specifically to `@Param("email")`. Mismatched `@Param("userEmail")` fails Spring Data query validation on startup.',
  },
  {
    id: 'exception-handler-status',
    incidentCode: 'INC-221',
    title: 'Missing Record Returns HTTP 200 Error Payload',
    service: 'gateway-api',
    difficulty: 'Medium',
    topic: 'Exception Handling',
    timeLimitSec: 45,
    basePoints: 125,
    logOutput:
      'WARN [qa-monitor] Client received HTTP 200 OK with body {"error":"Order 99 not found"} on GET /api/orders/99.',
    codeLines: [
      '@RestControllerAdvice',
      'public class GlobalExceptionHandler {',
      '    @ExceptionHandler(ResourceNotFoundException.class)',
      '    public Map<String, String> handleMissing(ResourceNotFoundException ex) {',
      '        return Map.of("error", ex.getMessage());',
      '    }',
      '}',
    ],
    buggyLineNumber: 4,
    hint: 'Without `@ResponseStatus` or `ResponseEntity.status(...)`, Spring defaults `@ExceptionHandler` method return values to 200 OK.',
    fixOptions: [
      {
        id: 'a',
        label: 'Return `ResponseEntity.status(HttpStatus.NOT_FOUND).body(...)` (or `@ResponseStatus(NOT_FOUND)`)',
        code: 'return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));',
      },
      {
        id: 'b',
        label: 'Rename GlobalExceptionHandler to ErrorService',
        code: '@Service public class ErrorService { ... }',
      },
      {
        id: 'c',
        label: 'Change parameter type to Throwable',
        code: 'public Map<String, String> handleMissing(Throwable ex)',
      },
      {
        id: 'd',
        label: 'Remove @RestControllerAdvice annotation',
        code: 'public class GlobalExceptionHandler { ... }',
      },
    ],
    correctFixId: 'a',
    explanation:
      'Returning a plain Map from `@ExceptionHandler` without `@ResponseStatus(HttpStatus.NOT_FOUND)` or `ResponseEntity.status(404)` emits HTTP 200 OK, misleading monitoring and clients.',
  },
  {
    id: 'di-field-null-unit-test',
    incidentCode: 'INC-229',
    title: 'Constructor Call Fails on Uninjected Collaborator',
    service: 'salary-service',
    difficulty: 'Medium',
    topic: 'Dependency Injection',
    timeLimitSec: 45,
    basePoints: 125,
    logOutput:
      'ERROR [http-nio-8080-exec-1] NullPointerException: Cannot invoke "SalaryRepository.save()" because "this.repo" is null.',
    codeLines: [
      '@RestController',
      'public class SalaryController {',
      '    private final SalaryService service = new SalaryServiceImpl();',
      '    @PostMapping("/salary/run")',
      '    public SalaryDto calculate(@RequestBody SalaryReq req) {',
      '        return service.compute(req);',
      '    }',
      '}',
    ],
    buggyLineNumber: 3,
    hint: 'Spring cannot manage dependencies inside objects manually constructed with `new`.',
    fixOptions: [
      {
        id: 'a',
        label: 'Inject `SalaryService` via controller constructor parameters cleanly',
        code: 'private final SalaryService service;\npublic SalaryController(SalaryService service) { this.service = service; }',
      },
      {
        id: 'b',
        label: 'Make SalaryServiceImpl abstract',
        code: 'public abstract class SalaryServiceImpl',
      },
      {
        id: 'c',
        label: 'Annotate compute() with @Bean',
        code: '@Bean @PostMapping("/salary/run")',
      },
      {
        id: 'd',
        label: 'Change private to public',
        code: 'public final SalaryService service = new SalaryServiceImpl();',
      },
    ],
    correctFixId: 'a',
    explanation:
      'Using `new SalaryServiceImpl()` creates a plain unmanaged object whose `@Repository` dependencies remain null. Declare `private final SalaryService service;` and use constructor injection.',
  },
  {
    id: 'tx-self-invocation',
    incidentCode: 'INC-302',
    title: 'Partial Database Commit After RuntimeException',
    service: 'payroll-service',
    difficulty: 'Hard',
    topic: 'Transaction Handling',
    timeLimitSec: 55,
    basePoints: 150,
    logOutput:
      'CRITICAL [payroll] RuntimeException thrown after ledger debit, but debit row was NOT rolled back! No active Spring proxy transaction.',
    codeLines: [
      'public void runPayrollBatch(Long empId) {',
      '    log.info("Starting batch for {}", empId);',
      '    this.recordPayoutAndAudit(empId);',
      '}',
      '@Transactional',
      'public void recordPayoutAndAudit(Long empId) { debit(empId); saveAudit(empId); }',
    ],
    buggyLineNumber: 3,
    hint: 'Spring AOP wraps beans in a dynamic proxy. Calling `this.method()` inside the same bean skips the proxy.',
    fixOptions: [
      {
        id: 'a',
        label: 'Move `@Transactional` method to a separate injected bean or annotate `runPayrollBatch`',
        code: 'payrollTxService.recordPayoutAndAudit(empId);',
      },
      {
        id: 'b',
        label: 'Make recordPayoutAndAudit private',
        code: '@Transactional private void recordPayoutAndAudit(Long empId)',
      },
      {
        id: 'c',
        label: 'Catch RuntimeException inside debit()',
        code: 'try { debit(empId); } catch (RuntimeException ignored) {}',
      },
      {
        id: 'd',
        label: 'Set fetch = FetchType.EAGER on @Transactional',
        code: '@Transactional(fetch = FetchType.EAGER)',
      },
    ],
    correctFixId: 'a',
    explanation:
      'Self-invocation (`this.recordPayoutAndAudit(...)`) bypasses Spring’s transaction proxy completely, so rollback never activates. Calling across an injected bean boundary (or annotating the entry method) restores proxy interception.',
  },
  {
    id: 'jpa-n-plus-one',
    incidentCode: 'INC-314',
    title: 'Department Listing Fires 101 Separate SQL Queries',
    service: 'hr-persistence',
    difficulty: 'Hard',
    topic: 'JPA Relationship Mistakes',
    timeLimitSec: 55,
    basePoints: 150,
    logOutput:
      'WARN [hibernate-stats] 101 SQL SELECT statements executed for 100 departments inside single HTTP request (N+1 query spike).',
    codeLines: [
      'public List<DepartmentSummary> listWithHeads() {',
      '    List<Department> depts = deptRepo.findAll();',
      '    return depts.stream()',
      '        .map(d -> new DepartmentSummary(d.getName(), d.getEmployees().size()))',
      '        .toList();',
      '}',
    ],
    buggyLineNumber: 2,
    hint: 'Lazy `@OneToMany` associations load children per row unless fetched upfront in the parent query.',
    fixOptions: [
      {
        id: 'a',
        label: 'Use `@EntityGraph` or `SELECT DISTINCT d FROM Department d LEFT JOIN FETCH d.employees`',
        code: '@Query("SELECT DISTINCT d FROM Department d LEFT JOIN FETCH d.employees")',
      },
      {
        id: 'b',
        label: 'Set `ddl-auto = create-drop` in production',
        code: 'spring.jpa.hibernate.ddl-auto=create-drop',
      },
      {
        id: 'c',
        label: 'Remove Primary Key `@Id` from Employee entity',
        code: '// drop @Id on child table',
      },
      {
        id: 'd',
        label: 'Switch from List to Vector',
        code: 'Vector<Department> depts = ...;',
      },
    ],
    correctFixId: 'a',
    explanation:
      '`findAll()` fetches 1 query for departments, then `d.getEmployees()` lazily executes N separate child SELECTs inside the stream loop. A `JOIN FETCH` / `@EntityGraph` query solves N+1 in one join.',
  },
  {
    id: 'security-role-prefix',
    incidentCode: 'INC-322',
    title: 'Admin Endpoint Denies Authenticated Admin User (403)',
    service: 'security-reactor',
    difficulty: 'Hard',
    topic: 'Authentication & Authorization',
    timeLimitSec: 55,
    basePoints: 150,
    logOutput:
      'DEBUG [SpringSecurity] Principal [alice] holds authority [ADMIN], but AuthorizationFilter denied `hasRole("ADMIN")` -> 403 Forbidden.',
    codeLines: [
      '// Inside CustomUserDetailsService:',
      'GrantedAuthority authority = new SimpleGrantedAuthority(user.getRole()); // e.g. "ADMIN"',
      'return new User(user.getEmail(), user.getHash(), List.of(authority));',
      '// Inside SecurityConfig:',
      '.requestMatchers("/api/admin/**").hasRole("ADMIN")',
    ],
    buggyLineNumber: 2,
    hint: 'Spring Security `hasRole("ADMIN")` automatically prepends `"ROLE_"` when checking granted authorities.',
    fixOptions: [
      {
        id: 'a',
        label: 'Store `"ROLE_" + user.getRole()` as SimpleGrantedAuthority (or use `hasAuthority("ADMIN")`)',
        code: 'GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole());',
      },
      {
        id: 'b',
        label: 'Disable PasswordEncoder completely',
        code: '// return raw password',
      },
      {
        id: 'c',
        label: 'Permit all requests with `.anyRequest().permitAll()`',
        code: '.anyRequest().permitAll()',
      },
      {
        id: 'd',
        label: 'Change HTTP DELETE to GET',
        code: '@GetMapping("/api/admin/delete")',
      },
    ],
    correctFixId: 'a',
    explanation:
      '`hasRole("ADMIN")` checks for authority `"ROLE_ADMIN"`. Creating `SimpleGrantedAuthority("ADMIN")` without the `"ROLE_"` prefix fails role matching and produces HTTP 403 Forbidden.',
  },
  {
    id: 'security-filter-chain-order',
    incidentCode: 'INC-330',
    title: 'SecurityFilterChain Opens Restricted Routes Unintentionally',
    service: 'ironwall-auth-audit',
    difficulty: 'Hard',
    topic: 'Authentication & Authorization',
    timeLimitSec: 55,
    basePoints: 150,
    logOutput:
      'ALERT [security-scan] Unauthenticated request to DELETE /api/users/4 succeeded with 200 OK instead of 401 Unauthorized!',
    codeLines: [
      'http.authorizeHttpRequests(auth -> auth',
      '    .anyRequest().permitAll()',
      '    .requestMatchers("/api/users/**").authenticated()',
      ');',
    ],
    buggyLineNumber: 2,
    hint: 'Spring Security evaluates `requestMatchers` rules top-to-bottom on a first-match-wins basis.',
    fixOptions: [
      {
        id: 'a',
        label: 'Place specific `/api/auth/**` permits first and end with `.anyRequest().authenticated()`',
        code: 'auth.requestMatchers("/api/auth/**").permitAll().anyRequest().authenticated()',
      },
      {
        id: 'b',
        label: 'Move permitAll() into application.properties',
        code: 'security.permit-all=true',
      },
      {
        id: 'c',
        label: 'Enable HTTP Basic popup without changing rule order',
        code: '.httpBasic(Customizer.withDefaults())',
      },
      {
        id: 'd',
        label: 'Turn off CORS headers',
        code: '.cors(AbstractHttpConfigurer::disable)',
      },
    ],
    correctFixId: 'a',
    explanation:
      'Authorization rules are evaluated top-down; putting `.anyRequest().permitAll()` before specific rules matches every URL immediately cleanly exposing protected routes unless narrower rules come first.',
  },
];
