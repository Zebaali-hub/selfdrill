// ============================================================================
// conceptLibrary.ts
//
// Powers "concept-depth-probe": maintains standard CS/backend/frontend
// concepts, and which resume skills imply that concept should be known.
// If ANY of a concept's triggerSkills appears in the candidate's skill list,
// the concept-depth-probe technique is eligible to fire for that concept.
// ============================================================================

export interface ConceptEntry {
  concept: string;
  triggerSkills: string[]; // canonical tech names from techDictionary.ts
  question: string;
  tier1FollowUp: string;
  answerNotes: string;
}

export const CONCEPT_LIBRARY: ConceptEntry[] = [
  {
    concept: "Indexing",
    triggerSkills: ["PostgreSQL", "MySQL", "Oracle Database", "Indexing", "Microsoft SQL Server"],
    question:
      "Walk me through how a B-Tree index actually speeds up a query — and describe a query pattern in your own work where an index would NOT help.",
    tier1FollowUp:
      "You have a composite index on (a, b, c). Which queries can still use it, and which can't? Why does column order matter?",
    answerNotes:
      "Look for: index = sorted structure enabling O(log n) lookup vs full scan; leftmost-prefix rule for composite indexes; index doesn't help on leading wildcard LIKE, low-selectivity columns, or when the optimizer estimates a full scan is cheaper; write-amplification cost of indexes.",
  },
  {
    concept: "ACID / Transactions",
    triggerSkills: ["PostgreSQL", "MySQL", "Oracle Database", "MVCC", "Microsoft SQL Server"],
    question:
      "Explain what each letter in ACID actually guarantees, using a concrete example from a system you've worked on where losing one of those guarantees would cause a real bug.",
    tier1FollowUp:
      "Your service uses READ COMMITTED isolation. Describe a concrete race condition that can still occur, and how you'd fix it without going all the way to SERIALIZABLE.",
    answerNotes:
      "Look for: isolation levels (read uncommitted/committed, repeatable read, serializable), phantom reads vs non-repeatable reads vs dirty reads, and a practical fix like SELECT FOR UPDATE or optimistic locking with a version column.",
  },
  {
    concept: "MVCC",
    triggerSkills: ["MVCC", "PostgreSQL", "Oracle Database"],
    question:
      "How does MVCC let readers avoid blocking writers? What's the tradeoff it introduces that you have to manage operationally?",
    tier1FollowUp:
      "What causes table/index bloat under MVCC, and how would you detect and mitigate it in production?",
    answerNotes:
      "Look for: multiple row versions instead of locks, snapshot isolation, vacuum/garbage collection of dead tuples, bloat from long-running transactions holding old snapshots alive.",
  },
  {
    concept: "Caching Strategy",
    triggerSkills: ["Redis", "Memcached"],
    question:
      "You've used a cache-aside pattern — describe what happens on a cache miss, a write, and how you avoid serving stale data after an update.",
    tier1FollowUp:
      "Under high write throughput, cache-aside can cause a stampede on invalidation. How would you prevent a thundering herd against the DB the moment a hot key expires?",
    answerNotes:
      "Look for: cache-aside vs write-through vs write-behind, TTL + explicit invalidation, stampede protection (locking, request coalescing, jittered TTLs, stale-while-revalidate).",
  },
  {
    concept: "Concurrency & Locking",
    triggerSkills: ["Concurrency", "Distributed Systems", "Java", "Multithreading"],
    question:
      "Describe a real concurrency bug you've hit (deadlock, race condition, or lost update) — what made it hard to reproduce, and how did you actually fix it?",
    tier1FollowUp:
      "Two threads each hold one lock and want the other's lock — walk me through the four Coffman conditions for deadlock and which one you'd break first in production code.",
    answerNotes:
      "Look for: mutual exclusion, hold-and-wait, no preemption, circular wait; practical fixes like consistent lock ordering, timeouts, optimistic concurrency instead of locks.",
  },
  {
    concept: "Event-Driven Architecture",
    triggerSkills: ["Event-Driven Architecture", "Apache Kafka", "RabbitMQ"],
    question:
      "In an event-driven system, how do you guarantee a consumer doesn't process the same message twice — and why can't you just rely on 'exactly-once delivery'?",
    tier1FollowUp:
      "Your consumer commits its offset before finishing processing, then crashes mid-processing. Walk through exactly what happens on restart and how idempotency keys prevent a duplicate side effect.",
    answerNotes:
      "Look for: at-least-once is the realistic guarantee, idempotency keys / dedup tables, offset-commit-after-processing vs before, outbox pattern for atomicity between DB write and event publish.",
  },
  {
    concept: "Partitioning / Sharding",
    triggerSkills: ["Partitioning", "Distributed Systems", "Apache Kafka", "Cassandra", "DynamoDB"],
    question:
      "How would you choose a partition key for a table or topic that's growing past what one node can handle — and what goes wrong if you pick a bad one?",
    tier1FollowUp:
      "Your partition key created a hot partition receiving 80% of traffic. Walk me through how you'd detect that in production and two different ways to fix it without a full re-shard.",
    answerNotes:
      "Look for: high cardinality + even distribution as goals, hot partitions/hot keys, composite keys, consistent hashing, the cost of resharding and how to avoid needing it (virtual/logical shards).",
  },
  {
    concept: "Query Optimization",
    triggerSkills: ["Query Optimization", "PostgreSQL", "MySQL", "Oracle Database"],
    question:
      "Walk me through how you'd debug a query that suddenly got slow in production, using EXPLAIN output — what are the first three things you look at?",
    tier1FollowUp:
      "EXPLAIN shows the planner chose a sequential scan over an existing index. Give two legitimate reasons that could be correct, and one reason it might be a stale-statistics bug.",
    answerNotes:
      "Look for: estimated vs actual rows, seq scan vs index scan choice driven by selectivity/statistics, ANALYZE/stale stats, N+1 query patterns from ORMs.",
  },
  {
    concept: "Load Balancing & Scaling",
    triggerSkills: ["Load Balancing", "Kubernetes", "Microservices", "System Design"],
    question:
      "When you horizontally scale a stateless service behind a load balancer, what state (if any) becomes a problem, and how do you handle it?",
    tier1FollowUp:
      "Your load balancer uses round-robin and one instance is on much beefier hardware than the others. What load-balancing algorithm change fixes the imbalance, and what's the tradeoff?",
    answerNotes:
      "Look for: session affinity/stickiness issues, externalizing state (Redis/DB) so any instance can serve any request, weighted round-robin / least-connections algorithms.",
  },
  {
    concept: "Design Patterns in Production Code",
    triggerSkills: ["Design Patterns", "Java", "Spring Boot"],
    question:
      "Name a design pattern you used deliberately (not just because a framework forced it on you) — what problem did it solve, and what would the code look like without it?",
    tier1FollowUp:
      "Where has a design pattern been over-applied in code you've reviewed, adding indirection without real benefit? How do you tell the difference in a code review?",
    answerNotes:
      "Look for: genuine understanding of intent (not just naming Singleton/Factory), ability to articulate the problem it solves, awareness that patterns can be over-engineering.",
  },
  {
    concept: "State Management (Frontend)",
    triggerSkills: ["React", "Redux", "Vue", "State Management", "Zustand"],
    question:
      "How do you decide what goes into global state versus component-local state versus server-cache state (e.g. React Query)? Give a concrete example of getting this wrong.",
    tier1FollowUp:
      "A deeply nested component needs a piece of state that's also used by a sibling three levels up. Walk through two different solutions and the tradeoff between them (lift state vs context vs external store).",
    answerNotes:
      "Look for: distinguishing UI state, server/cache state, and global app state; prop drilling vs context re-render cost; awareness that not everything belongs in Redux/global store.",
  },
  {
    concept: "Rendering Performance",
    triggerSkills: ["React", "Virtual DOM", "Rendering Performance", "Vue"],
    question:
      "Explain what actually happens in the browser when React re-renders a component — and describe a real performance problem you diagnosed that came from unnecessary re-renders.",
    tier1FollowUp:
      "You add React.memo to a component and it still re-renders every time its parent updates. What are two reasons memo can fail to help here?",
    answerNotes:
      "Look for: virtual DOM diffing, reconciliation, key-based list diffing; memo failing due to new object/function references passed as props (needs useMemo/useCallback), or children prop changing identity.",
  },
  {
    concept: "Accessibility",
    triggerSkills: ["Accessibility", "React", "HTML"],
    question:
      "Walk me through how you'd make a custom dropdown component (not a native <select>) accessible to a screen reader and keyboard-only user.",
    tier1FollowUp:
      "Your team ships fast and accessibility keeps slipping. What would you put in place (process, not just code) to make it stick without slowing every PR down?",
    answerNotes:
      "Look for: ARIA roles/attributes, keyboard focus management, semantic HTML preference over ARIA when possible; process answer: linting (eslint-plugin-jsx-a11y), automated audits in CI, not just manual QA.",
  },
  {
    concept: "Vector Search / Approximate Nearest Neighbor",
    triggerSkills: ["Vector Indexing", "pgvector"],
    question:
      "Why would you choose an approximate nearest neighbor index (HNSW/IVF) over an exact brute-force search for vector similarity, and what do you give up?",
    tier1FollowUp:
      "You need to tune recall@k versus p99 latency for an HNSW index. Which two parameters would you tune first, and what's the tradeoff each one controls?",
    answerNotes:
      "Look for: brute force is O(n) per query and exact; ANN trades a small accuracy loss for huge speedup at scale; HNSW params like ef_search/M control the recall-latency tradeoff; IVF's nprobe/nlist do similarly.",
  },
];

export function conceptsFor(skills: string[]): ConceptEntry[] {
  const skillSet = new Set(skills);
  return CONCEPT_LIBRARY.filter((c) => c.triggerSkills.some((s) => skillSet.has(s)));
}
