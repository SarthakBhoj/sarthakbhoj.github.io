export type EvidenceTag = 'BUILT' | 'PRACTICED' | 'EXPLORING';

export interface JavaTopic {
  id: string;
  title: string;
  group: 'Core OOP' | 'Type System & Data' | 'Runtime & Async';
  evidence: EvidenceTag;
  explanation: string;
  code: string;
  illustrativeOutput: string;
  commonMistake: string;
  complexityOrMemoryNote: string;
  relatedIds: string[];
}

export interface ClassBlueprintDemo {
  className: string;
  fields: Array<{ name: string; type: string; modifier: string }>;
  methods: string[];
  instances: Array<{
    varName: string;
    heapAddress: string;
    values: Record<string, string>;
  }>;
}

export const JAVA_CLASS_OBJECT_DEMO: ClassBlueprintDemo = {
  className: 'WorkerProfile',
  fields: [
    { name: 'id', type: 'String', modifier: 'private final' },
    { name: 'verified', type: 'boolean', modifier: 'private' },
    { name: 'trustScore', type: 'double', modifier: 'private' },
  ],
  methods: ['verifyIdentity(double similarity)', 'getTrustScore()'],
  instances: [
    {
      varName: 'w1',
      heapAddress: 'Heap@0x7F3A',
      values: { id: '"WRK-104"', verified: 'true', trustScore: '0.91' },
    },
    {
      varName: 'w2',
      heapAddress: 'Heap@0x7F9C',
      values: { id: '"WRK-208"', verified: 'false', trustScore: '0.42' },
    },
  ],
};

export const JAVA_TOPICS: JavaTopic[] = [
  {
    id: 'oop',
    title: 'Object-Oriented Programming',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Models domain behavior and state together as interacting objects across clear boundaries (entities, DTOs, services).',
    code: `public class Employee {
    private final Long id;
    private String role;

    public Employee(Long id, String role) {
        this.id = id;
        this.role = role;
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}`,
    illustrativeOutput: `Employee emp = new Employee(101L, "ADMIN");
emp.isAdmin() -> true`,
    commonMistake:
      'Putting database queries directly inside domain model classes instead of delegating persistence to Service/Repository layers.',
    complexityOrMemoryNote:
      'Each instance allocates its object header (12-16 bytes) + field references on the JVM Heap.',
    relatedIds: ['classes-objects', 'encapsulation'],
  },
  {
    id: 'classes-objects',
    title: 'Classes & Objects',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'A class is the compile-time blueprint loaded into JVM Metaspace; objects are runtime heap instances holding independent field state.',
    code: `WorkerProfile w1 = new WorkerProfile("WRK-104", true, 0.91);
WorkerProfile w2 = new WorkerProfile("WRK-208", false, 0.42);
// w1 != w2: distinct Heap allocations referencing same Class metadata`,
    illustrativeOutput: `w1 @ Heap@0x7F3A -> { id: "WRK-104", verified: true }
w2 @ Heap@0x7F9C -> { id: "WRK-208", verified: false }`,
    commonMistake:
      'Comparing two distinct objects with == (reference identity) instead of .equals() (logical equality).',
    complexityOrMemoryNote:
      'Stack frames hold object references (pointers); actual object state lives in the garbage-collected Heap.',
    relatedIds: ['oop', 'jvm'],
  },
  {
    id: 'encapsulation',
    title: 'Encapsulation',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Hides internal fields with private visibility and exposes validated mutation methods or immutable DTO records.',
    code: `public record CreateUserRequest(
    @NotBlank String name,
    @Email String email
) {} // Immutable API DTO in Spring controllers`,
    illustrativeOutput: `new CreateUserRequest("Sarthak", "s@example.dev").email()
-> "s@example.dev"`,
    commonMistake:
      'Returning JPA @Entity objects directly from REST controllers instead of encapsulated DTOs, exposing internal database columns.',
    complexityOrMemoryNote:
      'Java records eliminate mutable setter boilerplate with zero extra heap overhead over plain final fields.',
    relatedIds: ['oop', 'generics'],
  },
  {
    id: 'inheritance',
    title: 'Inheritance',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Reuses shared fields or base exception hierarchies (e.g., CustomAppException extends RuntimeException). Prefer composition for business services.',
    code: `public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}`,
    illustrativeOutput: `throw new ResourceNotFoundException("User 42 not found");
-> caught by @RestControllerAdvice handler (HTTP 404)`,
    commonMistake:
      'Deep multi-level class inheritance for services instead of composing clean interfaces.',
    complexityOrMemoryNote:
      'Method dispatch uses the class vtable at runtime with O(1) lookup.',
    relatedIds: ['polymorphism', 'exceptions'],
  },
  {
    id: 'polymorphism',
    title: 'Polymorphism',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Code programs against a shared supertype or interface while JVM dynamic dispatch executes the active runtime implementation.',
    code: `NotificationService svc = new EmailNotificationService();
svc.send("Order confirmed"); // Dispatches EmailNotificationService`,
    illustrativeOutput: `Runtime class: EmailNotificationService
Dispatched send() -> [EMAIL] Order confirmed`,
    commonMistake:
      'Overusing instanceof chains instead of letting each implementation own its polymorphic behavior.',
    complexityOrMemoryNote:
      'JIT monomorphic/bimorphic inline caching makes interface calls near-zero overhead.',
    relatedIds: ['interfaces', 'abstraction'],
  },
  {
    id: 'abstraction',
    title: 'Abstraction',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Separates the service contract (what operation is offered) from infrastructure details (how SQL, Redis, or HTTP executes it).',
    code: `public abstract class BaseAuditProcessor {
    public final void execute() {
        validate();
        persistAudit();
    }
    protected abstract void persistAudit();
}`,
    illustrativeOutput: `execute() runs template invariant validate() -> persistAudit()`,
    commonMistake:
      'Leaking vendor-specific SDK types (e.g., Mongo Document) into high-level service signatures.',
    complexityOrMemoryNote: 'Clean boundaries simplify unit mocking without starting external databases.',
    relatedIds: ['interfaces', 'polymorphism'],
  },
  {
    id: 'interfaces',
    title: 'Interfaces',
    group: 'Core OOP',
    evidence: 'BUILT',
    explanation:
      'Defines behavioral contracts decoupled from inheritance hierarchy — foundational to Spring DI and Spring Data JpaRepository.',
    code: `public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}`,
    illustrativeOutput: `Spring Data generates runtime JDK Dynamic Proxy implementing UserRepository`,
    commonMistake:
      'Adding 15 unrelated methods to one giant interface instead of focused role interfaces.',
    complexityOrMemoryNote:
      'JDK proxies allocate one lightweight proxy instance per Spring singleton repository bean.',
    relatedIds: ['polymorphism', 'generics'],
  },
  {
    id: 'collections',
    title: 'Collections Framework',
    group: 'Type System & Data',
    evidence: 'PRACTICED',
    explanation:
      'Provides typed List, Set, Map, and Queue structures with explicit time complexity trade-offs (ArrayList, HashMap, ArrayDeque).',
    code: `Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) return new int[]{seen.get(need), i};
    seen.put(nums[i], i);
}`,
    illustrativeOutput: `nums=[2,7,11,15], target=9 -> indices [0, 1] in O(n)`,
    commonMistake:
      'Modifying a collection inside a for-each loop (throws ConcurrentModificationException) or using O(n) List.contains inside loops.',
    complexityOrMemoryNote:
      'HashMap offers amortized O(1) lookup (with ~32-byte Node entry overhead per element); ArrayList uses contiguous backing arrays.',
    relatedIds: ['generics', 'streams'],
  },
  {
    id: 'generics',
    title: 'Generics',
    group: 'Type System & Data',
    evidence: 'BUILT',
    explanation:
      'Enforces compile-time type safety across API wrappers (`ResponseEntity<T>`), collections, and JPA repositories.',
    code: `public record ApiResponse<T>(boolean ok, T data, String timestamp) {}
ApiResponse<UserDto> res = new ApiResponse<>(true, dto, "2026-12-25");`,
    illustrativeOutput: `Compile-time verified ApiResponse<UserDto> prevents unchecked casts`,
    commonMistake:
      'Using raw types (`List list`) or expecting runtime `T.class` without passing Class<T> (type erasure removes T at runtime).',
    complexityOrMemoryNote:
      'Zero runtime wrapper allocation due to Java type erasure.',
    relatedIds: ['collections', 'interfaces'],
  },
  {
    id: 'exceptions',
    title: 'Exception Handling',
    group: 'Type System & Data',
    evidence: 'BUILT',
    explanation:
      'Distinguishes recoverable checked exceptions from domain runtime exceptions mapped centrally by `@RestControllerAdvice`.',
    code: `@ExceptionHandler(UnauthorizedException.class)
public ResponseEntity<ErrorDto> handleUnauth(UnauthorizedException ex) {
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        .body(new ErrorDto("UNAUTHORIZED", ex.getMessage()));
}`,
    illustrativeOutput: `UnauthorizedException -> HTTP 401 JSON body`,
    commonMistake:
      'Catching `Exception` silently and returning null instead of propagating structured error responses.',
    complexityOrMemoryNote:
      'Constructing exceptions captures stack traces; avoid throwing exceptions for ordinary control flow in tight loops.',
    relatedIds: ['inheritance'],
  },
  {
    id: 'streams',
    title: 'Streams & Lambda Expressions',
    group: 'Runtime & Async',
    evidence: 'PRACTICED',
    explanation:
      'Expresses declarative filtering, mapping, and aggregation pipelines lazily without mutating the underlying collection.',
    code: `List<String> activeEmails = users.stream()
    .filter(User::isActive)
    .map(User::getEmail)
    .toList();`,
    illustrativeOutput: `[ACTIVE filter -> extract email -> immutable List]`,
    commonMistake:
      'Using parallelStream() on tiny lists or inside blocking I/O (starves ForkJoinPool.commonPool).',
    complexityOrMemoryNote:
      'Single pass lazy pipeline; `.toList()` allocates only the final immutable list.',
    relatedIds: ['collections', 'concurrency'],
  },
  {
    id: 'concurrency',
    title: 'Concurrency Fundamentals',
    group: 'Runtime & Async',
    evidence: 'EXPLORING',
    explanation:
      'Coordinates concurrent request threads safely via immutability, `CompletableFuture`, thread pools, and concurrent collections rather than shared mutable state.',
    code: `CompletableFuture<User> userF = CompletableFuture.supplyAsync(() -> userSvc.get(id), ioPool);
CompletableFuture<List<Order>> ordF = CompletableFuture.supplyAsync(() -> ordSvc.list(id), ioPool);
CompletableFuture.allOf(userF, ordF).join();`,
    illustrativeOutput: `Fan-out waits on bounded ioPool threads -> total latency ~ max(t1, t2)`,
    commonMistake:
      'Sharing non-thread-safe fields on singleton Spring `@Service` beans across concurrent HTTP worker threads.',
    complexityOrMemoryNote:
      'Platform threads reserve ~1MB stack outside heap; virtual threads (Java 21+) scale I/O concurrency lightly.',
    relatedIds: ['jvm', 'streams'],
  },
  {
    id: 'jvm',
    title: 'JVM Fundamentals',
    group: 'Runtime & Async',
    evidence: 'EXPLORING',
    explanation:
      'Executes bytecode through ClassLoaders, Stack frames (per thread), Heap (shared objects + G1GC), and JIT hotspot compilation.',
    code: `// Per-thread JVM Stack holds frames & local primitives/references
// Shared Heap stores all instantiated @Entity / DTO / Collection objects
// Metaspace holds compiled class metadata`,
    illustrativeOutput: `ClassLoader -> Verify -> Interpret -> C2 JIT Native Code`,
    commonMistake:
      'Retaining unbounded in-memory Lists/Maps in static/singleton fields causing Heap OutOfMemoryError.',
    complexityOrMemoryNote:
      'Typical Spring Boot service runs G1GC for predictable stop-the-world pause targets.',
    relatedIds: ['classes-objects', 'concurrency'],
  },
];
