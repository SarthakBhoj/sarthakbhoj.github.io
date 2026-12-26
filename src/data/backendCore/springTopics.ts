import type { EvidenceTag } from './javaTopics';

export interface SpringTopic {
  id: string;
  title: string;
  evidence: EvidenceTag;
  summary: string;
  detail: string;
  codeExcerpt: string;
}

export interface DiNodeSpec {
  id: 'controller' | 'interface' | 'impl' | 'container';
  title: string;
  stereotype: string;
  createdBy: string;
  dependsOn: string[];
  responsibility: string;
  code: string;
}

export const DI_SIMULATION_NODES: Record<DiNodeSpec['id'], DiNodeSpec> = {
  interface: {
    id: 'interface',
    title: 'NotificationService',
    stereotype: 'Java Interface Contract',
    createdBy: 'Compile-time contract (not instantiated directly)',
    dependsOn: [],
    responsibility:
      'Defines the stable `send(String message)` contract so callers do not couple to any concrete delivery provider.',
    code: `public interface NotificationService {
    void send(String message);
}`,
  },
  impl: {
    id: 'impl',
    title: 'EmailNotificationService',
    stereotype: '@Service Singleton Bean',
    createdBy: 'Instantiated & registered by Spring ApplicationContext',
    dependsOn: ['Implements NotificationService'],
    responsibility:
      'Concrete Spring-managed bean discovered during component scanning implementing email delivery.',
    code: `@Service
public class EmailNotificationService
        implements NotificationService {

    @Override
    public void send(String message) {
        System.out.println(message);
    }
}`,
  },
  controller: {
    id: 'controller',
    title: 'NotificationController',
    stereotype: '@RestController Singleton Bean',
    createdBy: 'Spring ApplicationContext via Constructor Injection',
    dependsOn: ['Requires NotificationService bean'],
    responsibility:
      'Handles incoming web requests and delegates notification delivery through its immutable constructor-injected dependency.',
    code: `@RestController
public class NotificationController {

    private final NotificationService service;

    public NotificationController(
            NotificationService service) {
        this.service = service;
    }
}`,
  },
  container: {
    id: 'container',
    title: 'Spring ApplicationContext',
    stereotype: 'IoC Container & Bean Factory',
    createdBy: 'Bootstrapped at startup by SpringApplication.run()',
    dependsOn: ['Reads @ComponentScan packages & bean graph'],
    responsibility:
      'Discovers annotated classes, resolves topological dependency order (`EmailNotificationService` before `NotificationController`), instantiates beans, and injects dependencies.',
    code: `// Educational conceptual view of IoC container resolution:
1. Scan @Service / @RestController definitions
2. Instantiate EmailNotificationService -> register under NotificationService
3. Invoke NotificationController(emailService)`,
  },
};

export const SPRING_TOPICS: SpringTopic[] = [
  {
    id: 'ioc',
    title: 'Inversion of Control (IoC)',
    evidence: 'BUILT',
    summary:
      'Transfers object creation and wiring control from application `new` calls to the Spring container.',
    detail:
      'Instead of a controller constructing its own repositories and clients, Spring creates and wires objects automatically.',
    codeExcerpt: `// Anti-pattern: new EmailNotificationService() inside controller
// IoC: Container supplies required NotificationService`,
  },
  {
    id: 'di',
    title: 'Dependency Injection (DI)',
    evidence: 'BUILT',
    summary:
      'Injects collaborator beans into a class via constructor parameters when Spring instantiates the bean.',
    detail:
      'Used across controllers and services in emas-backend and IronWall-Backend to keep layers testable.',
    codeExcerpt: `public NotificationController(NotificationService service) {
    this.service = service;
}`,
  },
  {
    id: 'beans',
    title: 'Spring Beans',
    evidence: 'BUILT',
    summary:
      'Objects instantiated, assembled, and lifecycle-managed by the Spring IoC container (default singleton scope).',
    detail:
      'Marked via `@Service`, `@Repository`, `@RestController`, `@Component`, or `@Bean` factory methods.',
    codeExcerpt: `@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}`,
  },
  {
    id: 'app-context',
    title: 'ApplicationContext',
    evidence: 'BUILT',
    summary:
      'Central Spring container holding bean definitions, resolving dependencies, publishing events, and binding properties.',
    detail:
      'Wraps the lower-level BeanFactory with environment profiles, internationalization, and web server wiring.',
    codeExcerpt: `ConfigurableApplicationContext ctx = SpringApplication.run(App.class, args);`,
  },
  {
    id: 'lifecycle',
    title: 'Bean Lifecycle',
    evidence: 'EXPLORING',
    summary:
      'Follows Instantiate -> Populate Properties -> BeanPostProcessor (Proxies/@Transactional) -> `@PostConstruct` -> Ready -> `@PreDestroy`.',
    detail:
      'Dynamic proxies for `@Transactional` and security checks wrap target beans during BeanPostProcessor initialization.',
    codeExcerpt: `@PostConstruct
void warmUp() { /* runs once after DI completes */ }`,
  },
  {
    id: 'component-scan',
    title: 'Component Scanning',
    evidence: 'BUILT',
    summary:
      'Discovers `@Component`, `@Service`, `@Repository`, and `@RestController` under the `@SpringBootApplication` root package.',
    detail:
      'Keeps registration declarative without XML configuration files.',
    codeExcerpt: `@SpringBootApplication // triggers @ComponentScan from root package`,
  },
  {
    id: 'configuration',
    title: 'Configuration & Properties',
    evidence: 'BUILT',
    summary:
      'Externalizes DB URLs, JWT secrets, and thresholds via `@Configuration`, `@ConfigurationProperties`, and `application.yml`.',
    detail:
      'Verified in emas-backend & Trust-Match-A environment/Docker configurations.',
    codeExcerpt: `@Value("\${app.jwt.expiration-ms}")
private long jwtExpirationMs;`,
  },
  {
    id: 'constructor-injection',
    title: 'Constructor Injection',
    evidence: 'BUILT',
    summary:
      'Preferred DI mechanism: enables `final` immutable fields, fails fast on startup cycles, and supports plain JUnit instantiation.',
    detail:
      'Avoids fragile field injection (`@Autowired` on private fields) that hides required dependencies.',
    codeExcerpt: `private final OrderRepository repo;
public OrderService(OrderRepository repo) { this.repo = repo; }`,
  },
  {
    id: 'profiles',
    title: 'Spring Profiles',
    evidence: 'EXPLORING',
    summary:
      'Activates environment-specific beans or property overrides (`dev`, `docker`, `test`, `prod`).',
    detail:
      'Separates local dev PostgreSQL/H2 settings from containerized deployment settings safely.',
    codeExcerpt: `@Profile("docker")
@Configuration
public class DockerStorageConfig {}`,
  },
];
