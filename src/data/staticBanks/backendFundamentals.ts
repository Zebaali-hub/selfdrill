// ============================================================================
// Static bank: Spring / Backend Fundamentals
// REST design, Spring internals, transactions, API design judgment.
// ============================================================================

import type { StaticQuestionSeed } from "./types";

export const BACKEND_FUNDAMENTALS_BANK: StaticQuestionSeed[] = [
  {
    prompt: "Explain Spring's dependency injection and bean lifecycle — what actually happens between application startup and a @RestController being ready to serve traffic?",
    followUp: "Two beans depend on each other (circular dependency). What happens, and how does Spring sometimes resolve it anyway?",
    answerNotes:
      "Spring scans for components, builds a dependency graph, instantiates beans (constructor injection preferred over field injection for testability), runs BeanPostProcessors, calls @PostConstruct, then the context is refreshed and ready. Circular dependency with CONSTRUCTOR injection fails fast at startup (can't construct A without B and B without A). With FIELD/setter injection, Spring can sometimes resolve it via early bean references from its singleton cache — but this is usually a sign of a design problem, not something to lean on. A candidate who says 'I'd just switch to field injection to fix it' without recognizing the underlying design smell is a yellow flag.",
    tags: ["spring", "dependency-injection", "bean-lifecycle"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "What does @Transactional actually do under the hood, and what's the classic mistake that makes it silently not work?",
    followUp: "You call a @Transactional method from ANOTHER method in the same class. Does the transaction apply? Why or why not?",
    answerNotes:
      "@Transactional works via a proxy Spring wraps around the bean (JDK dynamic proxy or CGLIB) that opens a transaction before the method runs and commits/rolls back after. The classic failure: calling a @Transactional method from WITHIN the same class (self-invocation) bypasses the proxy entirely — you're calling the real object's method directly via `this`, not through the proxy, so no transaction boundary is applied. Fix: inject a self-reference/use AopContext, or refactor into a separate bean. This question reliably separates candidates who've actually debugged this in production from those who've only read about @Transactional.",
    tags: ["spring", "transactions", "aop-proxies"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Design a REST API for a resource with clear pagination, filtering, and versioning. Walk through your URL/response shape decisions.",
    followUp: "A client needs a breaking change to a response field. What are your actual options besides 'just change it'?",
    answerNotes:
      "Look for: plural nouns for collections, query params for filter/sort/paginate (not path segments), consistent envelope (data + pagination metadata like cursor/nextPage or total count), and a stated pagination strategy (offset vs cursor-based — cursor is better for large/changing datasets since offset pagination can skip/duplicate rows under concurrent writes). Versioning options: URL versioning (/v2/...), header-based versioning (Accept header), or additive-only changes with deprecation windows and field-level sunset headers — the strong answer names the tradeoff (URL versioning is simple but proliferates endpoints; header versioning is 'cleaner' but harder to test/debug/curl).",
    tags: ["rest-api", "pagination", "versioning"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "What's an N+1 query problem, concretely, and how do you detect it before it hits production?",
    followUp: "Your ORM's lazy-loading is the root cause. What are the two standard fixes, and what does each cost you?",
    answerNotes:
      "N+1: fetching a list of N parent entities with one query, then triggering one ADDITIONAL query per parent to lazily load a related entity/collection — 1 + N queries where 1 would often do. Detection: query logging/counting in tests (assert query count, not just correctness), or APM tools flagging repeated near-identical queries in a request trace. Fixes: (1) eager fetch via JOIN FETCH / a DTO projection query — fewer round trips but risks over-fetching or a cartesian-product blowup with multiple collections; (2) batch fetching (@BatchSize / hibernate.default_batch_fetch_size) — turns N+1 into roughly 1 + N/batchSize queries, a good middle ground when a single JOIN is impractical.",
    tags: ["orm", "hibernate", "n-plus-1", "performance"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "How do you design an API endpoint to be idempotent, and why does it matter for a payment or order-creation endpoint specifically?",
    followUp: "A client retries a POST /orders request after a timeout, but the FIRST request actually succeeded server-side. Walk through exactly what your idempotency mechanism does here.",
    answerNotes:
      "Idempotency = calling the same operation multiple times has the same effect as calling it once. For POST (normally non-idempotent), require an Idempotency-Key header from the client; server stores (key → result) the first time it processes that key, and on a retry with the same key, returns the STORED result without re-executing the side effect. This matters for payments/orders specifically because network timeouts are ambiguous — the client doesn't know if the request failed before or after the server-side effect happened, so blind retries without idempotency can double-charge a customer or create duplicate orders. The key detail interviewers listen for: the idempotency check has to happen atomically with the write (e.g. a unique constraint on the idempotency key), or you get a race between two concurrent retries.",
    tags: ["idempotency", "api-design", "reliability"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Compare synchronous request-response vs asynchronous/event-driven communication between two backend services. When do you actually reach for each?",
    followUp: "Your synchronous call chain is A → B → C → D, four hops deep. What's wrong with this even if each individual hop is fast?",
    answerNotes:
      "Synchronous: simpler to reason about and debug, but couples the caller's availability/latency to the callee's — if C is slow or down, that failure propagates straight back up to A. Async/event-driven: better fault isolation and independent scaling, but adds eventual consistency, harder debugging (distributed tracing becomes mandatory, not optional), and message-ordering/dedup concerns. Four synchronous hops deep compounds tail latency multiplicatively (p99 of the whole chain is worse than any single hop's p99) and means ANY hop's outage takes down the whole chain — a strong answer proposes breaking some hops into async where the caller doesn't need an immediate answer.",
    tags: ["microservices", "sync-vs-async", "system-design"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "Explain how a JWT-based auth flow works end to end, and name a real security mistake teams make when implementing it.",
    followUp: "How do you actually revoke a JWT before it expires, given it's stateless by design?",
    answerNotes:
      "Flow: client authenticates, server issues a signed JWT (header.payload.signature) containing claims; client sends it in the Authorization header on subsequent requests; server verifies the signature (not a DB lookup) to trust the claims. Common mistakes: storing sensitive data unencrypted in the payload (it's base64, NOT encrypted — anyone can decode it), not validating the `alg` header (the classic 'alg:none' or algorithm-confusion attack), or absurdly long expiry times. Revocation is the real gotcha: JWTs are stateless BY DESIGN, so 'true' revocation requires either short expiry + refresh tokens (with the refresh token itself revocable server-side), or maintaining a server-side blocklist/allowlist — which partially defeats the statelessness that was the point of using JWTs in the first place. A good answer names this tension explicitly.",
    tags: ["auth", "jwt", "security"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "How would you implement rate limiting for a public API? Compare token bucket vs fixed window vs sliding window.",
    followUp: "Where do you actually store the rate-limit counters in a multi-instance deployment, and what race condition do you need to guard against?",
    answerNotes:
      "Fixed window: simple counter reset every N seconds — but allows up to 2x the limit in a burst straddling the window boundary. Sliding window (log or counter-based): smooths this out at the cost of more memory/computation. Token bucket: tokens refill at a steady rate, requests consume tokens, naturally allows brief bursts up to the bucket size while enforcing a long-run average rate — generally the production-favorite for its burst tolerance. In a multi-instance deployment, counters must live in a SHARED store (Redis, typically) not in-process memory, or each instance enforces its own independent limit; the race condition to guard against is two concurrent requests both reading 'count=9, limit=10' and both incrementing, so you need an atomic INCR (or a Lua script in Redis) rather than a read-then-write.",
    tags: ["rate-limiting", "redis", "distributed-systems"],
    tiers: ["mid", "tier1"],
  },
];
