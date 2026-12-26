import type { EvidenceTag } from './javaTopics';

export interface PersistenceTopic {
  id: string;
  title: string;
  evidence: EvidenceTag;
  summary: string;
  codeExcerpt: string;
}

export interface PersistenceLayerInfo {
  id: 'controller' | 'service' | 'repository' | 'hibernate' | 'database';
  name: string;
  responsibility: string;
  code: string;
}

export interface SqlDemoPreset {
  id: string;
  label: string;
  sql: string;
  explanation: string;
}

export const PERSISTENCE_LAYERS: PersistenceLayerInfo[] = [
  {
    id: 'controller',
    name: 'Controller Layer',
    responsibility: 'Accepts validated DTOs and invokes service use-cases without touching SQL or EntityManager.',
    code: `@PostMapping("/api/orders")
public ResponseEntity<OrderDto> place(@Valid @RequestBody OrderRequest req) {
    return ResponseEntity.status(HttpStatus.CREATED).body(orderService.create(req));
}`,
  },
  {
    id: 'service',
    name: 'Service Layer (@Transactional)',
    responsibility: 'Defines transaction boundaries: either both Order insert & Inventory decrement commit, or both roll back.',
    code: `@Transactional
public OrderDto create(OrderRequest req) {
    Order saved = orderRepo.save(new Order(req.productId(), req.quantity()));
    inventoryService.decrementStock(req.productId(), req.quantity());
    return OrderDto.from(saved);
}`,
  },
  {
    id: 'repository',
    name: 'Spring Data Repository',
    responsibility: 'Declares query contracts extending JpaRepository without boilerplate DAO SQL.',
    code: `public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
}`,
  },
  {
    id: 'hibernate',
    name: 'Hibernate / JPA ORM',
    responsibility: 'Maps Java `@Entity` graphs to parameterized SQL, manages first-level persistence context & dirty checking.',
    code: `@Entity
@Table(name = "orders")
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private Integer quantity;
}`,
  },
  {
    id: 'database',
    name: 'Relational DB / MongoDB',
    responsibility: 'Executes ACID disk WAL commits (PostgreSQL/MySQL) or document/GridFS persistence (MongoDB in IronWall/Trust-Match-A).',
    code: `BEGIN;
INSERT INTO orders (user_id, product_id, quantity) VALUES ($1, $2, $3);
UPDATE inventory SET stock = stock - $3 WHERE product_id = $2 AND stock >= $3;
COMMIT;`,
  },
];

export const PERSISTENCE_TOPICS: PersistenceTopic[] = [
  {
    id: 'jpa',
    title: 'JPA Specification',
    evidence: 'BUILT',
    summary: 'Standard Java ORM API defining `@Entity`, relationships, EntityManager, and transactional persistence contracts.',
    codeExcerpt: `@Entity @Table(name = "employees") public class Employee { ... }`,
  },
  {
    id: 'hibernate',
    title: 'Hibernate ORM',
    evidence: 'BUILT',
    summary: 'Default JPA provider in Spring Boot generating dialect-aware SQL, schema validation, and session dirty-checking.',
    codeExcerpt: `spring.jpa.hibernate.ddl-auto=validate`,
  },
  {
    id: 'entities',
    title: 'Entities & Mapping',
    evidence: 'BUILT',
    summary: 'Domain classes mapped to relational tables (`emas-backend`: Attendance, SalaryRecord, PolicySignature) or Mongo documents.',
    codeExcerpt: `@Id @GeneratedValue(strategy = IDENTITY) private Long id;`,
  },
  {
    id: 'repositories',
    title: 'Spring Data Repositories',
    evidence: 'BUILT',
    summary: 'Derived finder methods and `@Query` definitions proxied cleanly by Spring Data JPA / Mongo.',
    codeExcerpt: `Optional<Employee> findByEmailAndActiveTrue(String email);`,
  },
  {
    id: 'relationships',
    title: 'Entity Relationships',
    evidence: 'BUILT',
    summary: 'Models `@ManyToOne`, `@OneToMany`, and foreign-key ownership accurately so cascading writes remain predictable.',
    codeExcerpt: `@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "employee_id", nullable = false)
private Employee employee;`,
  },
  {
    id: 'lazy-eager',
    title: 'Lazy vs. Eager Loading',
    evidence: 'EXPLORING',
    summary: 'Prefer `LAZY` on associations and fetch explicitly via `JOIN FETCH` when needed instead of loading huge graphs.',
    codeExcerpt: `@Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id")`,
  },
  {
    id: 'transactions',
    title: 'ACID Transactions (@Transactional)',
    evidence: 'BUILT',
    summary: 'Ensures single-database multi-table operations satisfy Atomicity, Consistency, Isolation, and Durability.',
    codeExcerpt: `@Transactional(rollbackFor = Exception.class)`,
  },
  {
    id: 'optimistic-lock',
    title: 'Optimistic Locking (@Version)',
    evidence: 'EXPLORING',
    summary: 'Prevents lost concurrent updates cleanly using a `@Version` column checked in SQL `UPDATE ... WHERE version = ?`.',
    codeExcerpt: `@Version private Long version;`,
  },
  {
    id: 'n-plus-one',
    title: 'N+1 Query Problem',
    evidence: 'EXPLORING',
    summary: 'Fetching 1 parent list then lazily querying child rows N times inside a loop — solved with `JOIN FETCH` or `@EntityGraph`.',
    codeExcerpt: `@EntityGraph(attributePaths = {"department"})`,
  },
  {
    id: 'postgresql',
    title: 'PostgreSQL',
    evidence: 'BUILT',
    summary: 'ACID relational store used with Spring Data JPA & Docker Compose in `emas-backend`.',
    codeExcerpt: `jdbc:postgresql://localhost:5432/emas_db`,
  },
  {
    id: 'mysql',
    title: 'MySQL',
    evidence: 'BUILT',
    summary: 'Relational SQL store used in SafeGuardHer LAMP/web portal.',
    codeExcerpt: `CREATE INDEX idx_leave_student_status ON leaves(student_id, status);`,
  },
  {
    id: 'mongodb',
    title: 'MongoDB + GridFS',
    evidence: 'BUILT',
    summary: 'Flexible document storage + GridFS binary media storage verified in `IronWall-Backend` and `Trust-Match-A`.',
    codeExcerpt: `gridFsTemplate.store(file.getInputStream(), name, contentType);`,
  },
  {
    id: 'indexing',
    title: 'Database Indexing',
    evidence: 'EXPLORING',
    summary: 'B-Tree indexes turn full O(n) table scans into O(log n) lookups on hot WHERE / JOIN / FK columns.',
    codeExcerpt: `CREATE INDEX idx_attendance_emp_date ON attendance(employee_id, work_date);`,
  },
];

export const SQL_DEMO_PRESETS: SqlDemoPreset[] = [
  {
    id: 'active-employees',
    label: 'List Active Employees by Department',
    sql: `SELECT id, full_name, department, role
FROM demo_employees
WHERE active = TRUE
ORDER BY id ASC;`,
    explanation: 'Filtered relational scan returning active employee projection rows without sensitive hash columns.',
  },
  {
    id: 'join-orders',
    label: 'Join Employee Orders Summary',
    sql: `SELECT e.full_name, o.id AS order_id, o.product_name, o.quantity, o.status
FROM demo_orders o
JOIN demo_employees e ON e.id = o.user_id
ORDER BY o.id ASC;`,
    explanation: 'Equi-join matching order foreign keys (`user_id`) against primary employee rows cleanly in one round-trip.',
  },
  {
    id: 'low-stock',
    label: 'Check Inventory Thresholds',
    sql: `SELECT product_id, sku, available_stock
FROM demo_inventory
WHERE available_stock <= 10
ORDER BY available_stock ASC;`,
    explanation: 'Identifies constrained stock items before synchronous `@Transactional` checkout decrements fail.',
  },
];
