// ============================================================================
// alternativesMap.ts
//
// Powers the "tech-tradeoff-probe" technique: for a given tech the resume
// mentions, what's the natural "X vs Y" the interviewer would ask about?
// Extend by adding one line. A tech can have multiple plausible alternatives;
// the engine will pick the first one deterministically (or all, at tier1).
// ============================================================================

export interface TradeoffEntry {
  /** Short, interview-natural framing of what dimension is being traded off. */
  dimension: string;
  alternatives: string[];
}

export const ALTERNATIVES_MAP: Record<string, TradeoffEntry> = {
  "Apache Kafka": { dimension: "messaging backbone", alternatives: ["RabbitMQ", "AWS SQS"] },
  RabbitMQ: { dimension: "messaging backbone", alternatives: ["Apache Kafka"] },
  Redis: { dimension: "caching layer", alternatives: ["Memcached"] },
  Memcached: { dimension: "caching layer", alternatives: ["Redis"] },
  PostgreSQL: { dimension: "primary datastore", alternatives: ["MongoDB", "MySQL"] },
  MySQL: { dimension: "primary datastore", alternatives: ["PostgreSQL"] },
  MongoDB: { dimension: "primary datastore", alternatives: ["PostgreSQL"] },
  "Oracle Database": { dimension: "primary datastore", alternatives: ["PostgreSQL"] },
  NoSQL: { dimension: "data model", alternatives: ["a relational (SQL) store"] },
  SQL: { dimension: "data model", alternatives: ["a NoSQL document store"] },
  "REST API Design": { dimension: "API paradigm", alternatives: ["GraphQL", "gRPC"] },
  GraphQL: { dimension: "API paradigm", alternatives: ["REST API Design"] },
  gRPC: { dimension: "API paradigm", alternatives: ["REST API Design"] },
  Microservices: { dimension: "service topology", alternatives: ["a monolith"] },
  Docker: { dimension: "deployment unit", alternatives: ["a traditional VM"] },
  Kubernetes: { dimension: "orchestration platform", alternatives: ["AWS ECS", "a simple Docker Compose setup"] },
  DynamoDB: { dimension: "primary datastore", alternatives: ["PostgreSQL", "MongoDB"] },
  Cassandra: { dimension: "primary datastore", alternatives: ["DynamoDB"] },
  Elasticsearch: { dimension: "search/query engine", alternatives: ["PostgreSQL full-text search"] },
  "Load Balancing": { dimension: "traffic distribution strategy", alternatives: ["client-side load balancing (e.g. via service mesh)"] },
  WebSocket: { dimension: "real-time transport", alternatives: ["long-polling / Server-Sent Events"] },
  "Saga Pattern": { dimension: "distributed transaction strategy", alternatives: ["two-phase commit (2PC)"] },
  Hibernate: { dimension: "data access approach", alternatives: ["hand-written JDBC / a lighter query mapper like MyBatis"] },
  JPA: { dimension: "data access approach", alternatives: ["hand-written JDBC / a lighter query mapper like MyBatis"] },
  "Spring Boot": { dimension: "backend framework", alternatives: ["a lighter framework like Javalin/Micronaut"] },
  "Node.js": { dimension: "backend runtime", alternatives: ["a JVM-based backend (Java/Spring)"] },
  Python: { dimension: "backend language", alternatives: ["Java/JVM for CPU-heavy services"] },
  React: { dimension: "frontend framework", alternatives: ["Vue", "Svelte"] },
  Vue: { dimension: "frontend framework", alternatives: ["React"] },
  Redux: { dimension: "state management", alternatives: ["React Context + useReducer", "Zustand"] },
  Zustand: { dimension: "state management", alternatives: ["Redux"] },
  "Next.js": { dimension: "rendering strategy", alternatives: ["a client-rendered SPA (plain React + Vite)"] },
  "React Native": { dimension: "mobile strategy", alternatives: ["native iOS/Android"] },
  Flutter: { dimension: "mobile strategy", alternatives: ["React Native"] },
  Terraform: { dimension: "infra provisioning", alternatives: ["cloud-native IaC (CloudFormation/Pulumi)"] },
  Jenkins: { dimension: "CI/CD tooling", alternatives: ["GitHub Actions"] },
  "GitHub Actions": { dimension: "CI/CD tooling", alternatives: ["Jenkins"] },
  Prometheus: { dimension: "metrics stack", alternatives: ["a managed APM like Datadog/New Relic"] },
  AWS: { dimension: "cloud provider", alternatives: ["GCP", "Azure"] },
  GCP: { dimension: "cloud provider", alternatives: ["AWS"] },
  Azure: { dimension: "cloud provider", alternatives: ["AWS"] },
  "Dead Letter Queue": { dimension: "failure-handling strategy", alternatives: ["synchronous retries with backoff and no DLQ"] },
  "Vector Indexing": { dimension: "vector search strategy", alternatives: ["a brute-force / flat index"] },
};

export function getTradeoff(canonicalTech: string): TradeoffEntry | undefined {
  return ALTERNATIVES_MAP[canonicalTech];
}
