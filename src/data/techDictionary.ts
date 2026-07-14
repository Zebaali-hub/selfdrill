// ============================================================================
// techDictionary.ts
//
// The single source of truth for "what counts as a technology/skill mention".
// This is intentionally large and organized by category so it's easy to
// extend — add a new tech by adding one entry to the right category array.
//
// Each entry has:
//   canonical  - the name we normalize matches to (used everywhere downstream)
//   aliases    - alternate spellings/forms found in real resumes
//   category   - used by the concept-depth-probe and UI grouping
// ============================================================================

export type TechCategory =
  | "language"
  | "backend-framework"
  | "frontend-framework"
  | "database"
  | "messaging-caching"
  | "cloud-devops"
  | "testing"
  | "observability"
  | "architecture-concept"
  | "mobile"
  | "data-ml";

export interface TechEntry {
  canonical: string;
  aliases: string[];
  category: TechCategory;
}

export const TECH_DICTIONARY: TechEntry[] = [
  // ---- Languages ----------------------------------------------------------
  { canonical: "Java", aliases: ["java 8", "java 11", "java 17", "java8", "java11", "java17", "jdk"], category: "language" },
  { canonical: "Python", aliases: ["python3", "python 3"], category: "language" },
  { canonical: "JavaScript", aliases: ["js", "es6", "ecmascript"], category: "language" },
  { canonical: "TypeScript", aliases: ["ts"], category: "language" },
  { canonical: "Go", aliases: ["golang"], category: "language" },
  { canonical: "C++", aliases: ["cpp", "c plus plus"], category: "language" },
  { canonical: "C#", aliases: ["c sharp", "dotnet", ".net"], category: "language" },
  { canonical: "C", aliases: [], category: "language" },
  { canonical: "Kotlin", aliases: [], category: "language" },
  { canonical: "Scala", aliases: [], category: "language" },
  { canonical: "Ruby", aliases: [], category: "language" },
  { canonical: "PHP", aliases: [], category: "language" },
  { canonical: "Rust", aliases: [], category: "language" },
  { canonical: "SQL", aliases: [], category: "language" },
  { canonical: "PL/SQL", aliases: ["plsql", "pl sql"], category: "language" },
  { canonical: "Shell Scripting", aliases: ["bash", "shell script", "shell scripting"], category: "language" },
  { canonical: "Swift", aliases: [], category: "language" },
  { canonical: "HTML", aliases: ["html5"], category: "language" },
  { canonical: "CSS", aliases: ["css3"], category: "language" },

  // ---- Backend frameworks --------------------------------------------------
  { canonical: "Spring Boot", aliases: ["springboot", "spring-boot"], category: "backend-framework" },
  { canonical: "Spring Security", aliases: [], category: "backend-framework" },
  { canonical: "Spring", aliases: ["spring framework"], category: "backend-framework" },
  { canonical: "Hibernate", aliases: [], category: "backend-framework" },
  { canonical: "JPA", aliases: ["java persistence api"], category: "backend-framework" },
  { canonical: "Django", aliases: [], category: "backend-framework" },
  { canonical: "Flask", aliases: [], category: "backend-framework" },
  { canonical: "FastAPI", aliases: ["fast api"], category: "backend-framework" },
  { canonical: "Express", aliases: ["express.js", "expressjs"], category: "backend-framework" },
  { canonical: "Node.js", aliases: ["nodejs", "node"], category: "backend-framework" },
  { canonical: "NestJS", aliases: ["nest.js"], category: "backend-framework" },
  { canonical: "ASP.NET", aliases: ["asp net"], category: "backend-framework" },
  { canonical: "gRPC", aliases: ["grpc"], category: "backend-framework" },
  { canonical: "GraphQL", aliases: ["graph ql"], category: "backend-framework" },
  { canonical: "REST API Design", aliases: ["rest api", "restful", "rest-style", "rest"], category: "backend-framework" },
  { canonical: "Microservices", aliases: ["micro-services", "microservice architecture"], category: "backend-framework" },
  { canonical: "JWT", aliases: ["json web token"], category: "backend-framework" },
  { canonical: "Maven", aliases: [], category: "backend-framework" },
  { canonical: "Gradle", aliases: [], category: "backend-framework" },
  { canonical: "JUnit", aliases: ["junit 5", "junit5"], category: "testing" },

  // ---- Frontend frameworks --------------------------------------------------
  { canonical: "React", aliases: ["react.js", "reactjs"], category: "frontend-framework" },
  { canonical: "Redux", aliases: ["redux toolkit"], category: "frontend-framework" },
  { canonical: "Next.js", aliases: ["nextjs", "next js"], category: "frontend-framework" },
  { canonical: "Vue", aliases: ["vue.js", "vuejs"], category: "frontend-framework" },
  { canonical: "Angular", aliases: ["angular.js", "angularjs"], category: "frontend-framework" },
  { canonical: "Svelte", aliases: [], category: "frontend-framework" },
  { canonical: "Tailwind CSS", aliases: ["tailwind", "tailwindcss"], category: "frontend-framework" },
  { canonical: "Webpack", aliases: [], category: "frontend-framework" },
  { canonical: "Vite", aliases: [], category: "frontend-framework" },
  { canonical: "Zustand", aliases: [], category: "frontend-framework" },
  { canonical: "React Query", aliases: ["tanstack query", "react-query"], category: "frontend-framework" },

  // ---- Databases ------------------------------------------------------------
  { canonical: "PostgreSQL", aliases: ["postgres", "psql"], category: "database" },
  { canonical: "MySQL", aliases: [], category: "database" },
  { canonical: "Oracle Database", aliases: ["oracle db", "oracle rdbms", "oracle"], category: "database" },
  { canonical: "MongoDB", aliases: ["mongo"], category: "database" },
  { canonical: "NoSQL", aliases: [], category: "database" },
  { canonical: "SQLite", aliases: [], category: "database" },
  { canonical: "Microsoft SQL Server", aliases: ["ms sql server", "sql server", "mssql"], category: "database" },
  { canonical: "Cassandra", aliases: [], category: "database" },
  { canonical: "DynamoDB", aliases: ["dynamo db"], category: "database" },
  { canonical: "Elasticsearch", aliases: ["elastic search"], category: "database" },
  { canonical: "pgvector", aliases: [], category: "database" },
  { canonical: "Firestore", aliases: ["firebase firestore"], category: "database" },
  { canonical: "CockroachDB", aliases: ["cockroach db"], category: "database" },

  // ---- Messaging & caching ----------------------------------------------------
  { canonical: "Apache Kafka", aliases: ["kafka"], category: "messaging-caching" },
  { canonical: "Redis", aliases: ["redis geo", "redis cache"], category: "messaging-caching" },
  { canonical: "RabbitMQ", aliases: ["rabbit mq"], category: "messaging-caching" },
  { canonical: "Memcached", aliases: [], category: "messaging-caching" },
  { canonical: "AWS SQS", aliases: ["sqs", "amazon sqs"], category: "messaging-caching" },
  { canonical: "AWS SNS", aliases: ["sns"], category: "messaging-caching" },
  { canonical: "ActiveMQ", aliases: [], category: "messaging-caching" },
  { canonical: "WebSocket", aliases: ["websockets", "web socket"], category: "messaging-caching" },

  // ---- Cloud & DevOps -----------------------------------------------------
  { canonical: "AWS", aliases: ["amazon web services"], category: "cloud-devops" },
  { canonical: "Azure", aliases: ["microsoft azure"], category: "cloud-devops" },
  { canonical: "GCP", aliases: ["google cloud", "google cloud platform"], category: "cloud-devops" },
  { canonical: "Docker", aliases: [], category: "cloud-devops" },
  { canonical: "Kubernetes", aliases: ["k8s"], category: "cloud-devops" },
  { canonical: "Terraform", aliases: [], category: "cloud-devops" },
  { canonical: "GitHub Actions", aliases: ["github actions ci/cd", "gha"], category: "cloud-devops" },
  { canonical: "Jenkins", aliases: [], category: "cloud-devops" },
  { canonical: "CI/CD", aliases: ["ci cd", "continuous integration", "continuous deployment"], category: "cloud-devops" },
  { canonical: "Linux", aliases: [], category: "cloud-devops" },
  { canonical: "Git", aliases: [], category: "cloud-devops" },
  { canonical: "Nginx", aliases: [], category: "cloud-devops" },
  { canonical: "Load Balancing", aliases: ["load balancer"], category: "cloud-devops" },
  { canonical: "Ansible", aliases: [], category: "cloud-devops" },
  { canonical: "Helm", aliases: [], category: "cloud-devops" },

  // ---- Testing -------------------------------------------------------------
  { canonical: "Jest", aliases: [], category: "testing" },
  { canonical: "Mockito", aliases: [], category: "testing" },
  { canonical: "Cypress", aliases: [], category: "testing" },
  { canonical: "Playwright", aliases: [], category: "testing" },
  { canonical: "Selenium", aliases: [], category: "testing" },
  { canonical: "Testing Library", aliases: ["react testing library", "rtl"], category: "testing" },

  // ---- Observability ---------------------------------------------------------
  { canonical: "Prometheus", aliases: [], category: "observability" },
  { canonical: "Grafana", aliases: [], category: "observability" },
  { canonical: "OpenTelemetry", aliases: ["otel"], category: "observability" },
  { canonical: "Micrometer", aliases: [], category: "observability" },
  { canonical: "Structured Logging", aliases: [], category: "observability" },
  { canonical: "ELK Stack", aliases: ["elk", "logstash", "kibana"], category: "observability" },
  { canonical: "Datadog", aliases: [], category: "observability" },
  { canonical: "New Relic", aliases: [], category: "observability" },

  // ---- Architecture / core CS concepts (matched for concept-depth-probe) ---
  { canonical: "Distributed Systems", aliases: [], category: "architecture-concept" },
  { canonical: "Event-Driven Architecture", aliases: ["event driven"], category: "architecture-concept" },
  { canonical: "Concurrency", aliases: ["multithreading", "multi-threading", "threading"], category: "architecture-concept" },
  { canonical: "System Design", aliases: [], category: "architecture-concept" },
  { canonical: "Data Structures & Algorithms", aliases: ["dsa", "data structures", "algorithms"], category: "architecture-concept" },
  { canonical: "Design Patterns", aliases: [], category: "architecture-concept" },
  { canonical: "MVCC", aliases: ["multi-version concurrency control"], category: "architecture-concept" },
  { canonical: "Indexing", aliases: ["b-tree indexing", "hash indexing", "b-tree & hash indexing"], category: "architecture-concept" },
  { canonical: "Connection Pooling", aliases: [], category: "architecture-concept" },
  { canonical: "Partitioning", aliases: ["sharding"], category: "architecture-concept" },
  { canonical: "Vector Indexing", aliases: ["hnsw", "ivf", "hnsw & ivf vector indexing"], category: "architecture-concept" },
  { canonical: "Query Optimization", aliases: ["explain plans", "execution plans"], category: "architecture-concept" },
  { canonical: "Saga Pattern", aliases: ["saga", "saga-based orchestration"], category: "architecture-concept" },
  { canonical: "Idempotency", aliases: ["idempotent consumers"], category: "architecture-concept" },
  { canonical: "Transactional Outbox", aliases: ["outbox pattern"], category: "architecture-concept" },
  { canonical: "Dead Letter Queue", aliases: ["dlq"], category: "architecture-concept" },
  { canonical: "State Management", aliases: [], category: "architecture-concept" },
  { canonical: "Virtual DOM", aliases: [], category: "architecture-concept" },
  { canonical: "Rendering Performance", aliases: ["render performance", "re-rendering"], category: "architecture-concept" },
  { canonical: "Accessibility", aliases: ["a11y"], category: "architecture-concept" },
  { canonical: "Agile", aliases: ["scrum", "agile/scrum"], category: "architecture-concept" },

  // ---- Mobile ---------------------------------------------------------------
  { canonical: "React Native", aliases: [], category: "mobile" },
  { canonical: "Flutter", aliases: [], category: "mobile" },
  { canonical: "Android", aliases: [], category: "mobile" },
  { canonical: "iOS", aliases: [], category: "mobile" },

  // ---- Data / ML --------------------------------------------------------------
  { canonical: "Pandas", aliases: [], category: "data-ml" },
  { canonical: "NumPy", aliases: [], category: "data-ml" },
  { canonical: "TensorFlow", aliases: [], category: "data-ml" },
  { canonical: "PyTorch", aliases: [], category: "data-ml" },
  { canonical: "Spark", aliases: ["apache spark"], category: "data-ml" },
  { canonical: "Airflow", aliases: ["apache airflow"], category: "data-ml" },
];

/** Build a flat lookup of (lowercased alias/canonical) -> canonical name, longest-first
 * so multi-word matches (e.g. "spring boot") win over partial ones (e.g. "spring"). */
export function buildTechLookup(): Array<{ pattern: string; canonical: string }> {
  const entries: Array<{ pattern: string; canonical: string }> = [];
  for (const entry of TECH_DICTIONARY) {
    entries.push({ pattern: entry.canonical.toLowerCase(), canonical: entry.canonical });
    for (const alias of entry.aliases) {
      entries.push({ pattern: alias.toLowerCase(), canonical: entry.canonical });
    }
  }
  // longest pattern first avoids "Java" matching inside "JavaScript" incorrectly etc.
  return entries.sort((a, b) => b.pattern.length - a.pattern.length);
}

export function getCategory(canonical: string): TechCategory | undefined {
  return TECH_DICTIONARY.find((t) => t.canonical === canonical)?.category;
}
