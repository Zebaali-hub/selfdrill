// ============================================================================
// Static bank: Java Core
// JVM internals, collections, concurrency primitives, language semantics.
// ============================================================================

import type { StaticQuestionSeed } from "./types";

export const JAVA_CORE_BANK: StaticQuestionSeed[] = [
  {
    prompt: "Explain the difference between == and .equals() for objects, and where String's string pool makes this confusing.",
    followUp: "Two Integer objects created via valueOf(100) vs new Integer(200) — does == behave the same for both? Why?",
    answerNotes:
      "== compares references (identity), .equals() compares logical value (unless unoverridden, where it falls back to Object's reference comparison). String literals are interned in the string pool, so two literal 'hello' assignments can share a reference and == happens to return true — this is an implementation detail people mistake for a guarantee. Integer caches values -128 to 127 (Integer.valueOf uses this cache), so Integer.valueOf(100) == Integer.valueOf(100) is true but Integer.valueOf(200) == Integer.valueOf(200) is false — same code pattern, different outcome, a classic 'gotcha' that tests whether you know autoboxing caching exists.",
    tags: ["equals-hashcode", "string-pool", "autoboxing"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "You override equals() on a class. What else MUST you override, and what breaks in production if you forget?",
    followUp: "Your class is used as a HashMap key and violates this contract. Describe the actual observable bug.",
    answerNotes:
      "Must also override hashCode() — the contract is: equal objects MUST have equal hash codes (the reverse isn't required). If you override only equals(), two 'equal' objects can land in different hash buckets, so a HashMap.get() with a logically-equal key can silently return null even though an 'equal' entry exists in the map. This is a genuinely nasty production bug because it's intermittent-looking (works when hashCodes coincidentally collide, breaks when they don't) and won't show up in a small test dataset.",
    tags: ["equals-hashcode", "collections", "hashmap"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "Walk through what happens on the heap when you do `new Object()` — generations, and when something gets promoted to old gen.",
    followUp: "What's a 'stop-the-world' pause and which GC algorithm minimizes it, at what cost?",
    answerNotes:
      "New objects allocate in Eden (young gen). Minor GC copies surviving objects between two Survivor spaces; after surviving enough minor GC cycles (tenuring threshold), an object gets promoted to old gen. Old gen fills up slower and triggers a (usually more expensive) major/full GC. Stop-the-world = all application threads pause during GC work. G1GC / ZGC / Shenandoah reduce pause time by doing more work concurrently with the application, at the cost of higher CPU overhead and (for G1) more complex tuning. Mentioning 'what tenuring threshold and generation sizes you'd tune for a specific workload' signals real production GC experience.",
    tags: ["jvm", "garbage-collection", "memory"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "What's the difference between synchronized, volatile, and ReentrantLock — and when would you reach for each?",
    followUp: "Can volatile alone make a check-then-act sequence (like incrementing a counter) thread-safe? Why or why not?",
    answerNotes:
      "volatile guarantees visibility (reads always see the latest write across threads) and prevents instruction reordering around it, but does NOT provide atomicity for compound operations. synchronized provides both mutual exclusion AND visibility, is JVM-managed (can't be interrupted, no tryLock), simplest to reason about. ReentrantLock gives you the same mutual exclusion but with extra control — tryLock with timeout, interruptible locking, fairness policy — at the cost of manually needing a try/finally to guarantee unlock(). volatile alone does NOT make 'read-modify-write' (like counter++) atomic — that's still a race condition; you need AtomicInteger or a lock for that specific pattern.",
    tags: ["concurrency", "synchronized", "volatile", "locks"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Explain the difference between checked and unchecked exceptions, and give your actual opinion on when a backend service should use each.",
    followUp: "Your team debates wrapping every checked exception into a RuntimeException at the boundary. What are you actually trading away by doing that?",
    answerNotes:
      "Checked exceptions (extend Exception, not RuntimeException) force callers to handle or declare them at compile time — good for genuinely recoverable conditions the caller can act on. Unchecked (extend RuntimeException) don't require declaration — better for programming errors or conditions the immediate caller usually can't meaningfully recover from. Wrapping every checked exception into unchecked at a service boundary trades compile-time visibility of failure modes for cleaner method signatures — the real cost is that callers can no longer tell from the signature what can go wrong, so failure handling has to be documented or discovered instead of enforced by the compiler. A defensible opinion here (either side, argued with tradeoffs) matters more than reciting the definition.",
    tags: ["exceptions", "api-design"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "HashMap vs TreeMap vs LinkedHashMap — walk through the internal structure of each and when ordering guarantees actually matter in a real API response.",
    followUp: "What's the time complexity difference for get()/put() across all three, and why does TreeMap pay that cost?",
    answerNotes:
      "HashMap: array of buckets (linked list or, since Java 8, a red-black tree once a bucket gets crowded) — O(1) average get/put, no ordering guarantee. LinkedHashMap: HashMap plus a doubly linked list threading through entries in insertion (or access) order — O(1) get/put, preserves order, useful for LRU-style eviction. TreeMap: red-black tree keyed by natural ordering or a Comparator — O(log n) get/put, but gives you sorted iteration and range queries (floorKey/ceilingKey) for free. Ordering matters in a real API when clients expect deterministic pagination or a naturally sorted response — returning HashMap's undefined order there is a real, reproducible bug users will file tickets about.",
    tags: ["collections", "hashmap", "treemap"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "What does the `final` keyword actually guarantee on a field, and does it make an object immutable?",
    followUp: "You have `final List<String> items = new ArrayList<>()`. Is this object thread-safe? What CAN and CAN'T you do?",
    answerNotes:
      "final on a reference field means the reference itself can't be reassigned after construction — it says nothing about the mutability of the object the reference POINTS to. `final List<String> items` still lets you call items.add()/remove() freely; only `items = someOtherList` is prevented. This is NOT thread-safe on its own — concurrent add()/remove() calls on a plain ArrayList from multiple threads can corrupt internal state or throw ConcurrentModificationException. True immutability requires the class itself to disallow mutation (e.g. List.of(), or wrapping in Collections.unmodifiableList — though that's a view, not a deep guarantee).",
    tags: ["immutability", "concurrency", "collections"],
    tiers: ["startup", "mid"],
  },
  {
    prompt: "Explain how Java's ExecutorService thread pools work, and what happens when the queue fills up under a fixed thread pool.",
    followUp: "Your service starts rejecting tasks under load with a RejectedExecutionException. What are your actual production options here?",
    answerNotes:
      "ExecutorService manages a pool of worker threads pulling tasks off an internal queue. With Executors.newFixedThreadPool, the queue is typically unbounded by default (LinkedBlockingQueue) unless you construct the ThreadPoolExecutor yourself with a bounded queue — an unbounded queue under sustained overload just delays the problem into an OOM instead of failing fast. RejectedExecutionException fires when using a BOUNDED queue that's full and the RejectionHandler is the default AbortPolicy. Production options: apply backpressure to callers (reject/retry with backoff), use CallerRunsPolicy to slow down the producer, or scale out — but the real answer interviewers want is recognizing that an unbounded queue isn't 'safer', it's just a slower-motion outage.",
    tags: ["concurrency", "thread-pools", "executors"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "What's the difference between an abstract class and an interface in modern Java (post default methods), and how do you actually decide between them in an API design?",
    followUp: "You need to add a new method to a public interface used by hundreds of external implementers without breaking them. How?",
    answerNotes:
      "Abstract classes can hold state (instance fields) and constructors; a class can extend only one. Interfaces (since Java 8) can have default and static methods but no instance state; a class can implement many. Decision heuristic: 'is-a' with shared state/behavior → abstract class; 'can-do'/contract across unrelated types → interface. Adding a method to a public interface without breaking implementers: add it as a `default` method with a sensible default implementation — this is literally why default methods were introduced (see java.util.Collection's stream() addition in Java 8).",
    tags: ["oop", "interfaces", "api-design"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Streams and lambdas — rewrite a manual for-loop that filters and transforms a list, then explain when you'd deliberately NOT use a stream.",
    followUp: "Is a parallelStream() call always faster? What can make it slower or even incorrect?",
    answerNotes:
      "Streams read declaratively (what, not how) and compose well, but add debugging friction (stack traces are less readable) and per-call overhead that matters in hot loops. Avoid streams for: performance-critical tight loops, code needing early-exit with complex state, or when a simple for-loop is genuinely more readable. parallelStream() splits work across the common ForkJoinPool — it can be SLOWER for small datasets (thread coordination overhead exceeds the work), and can be INCORRECT if the operations aren't stateless/side-effect-free (e.g. mutating shared external state inside the lambda) or the source isn't easily splittable (like a LinkedList).",
    tags: ["streams", "lambdas", "functional"],
    tiers: ["startup", "mid", "tier1"],
  },
];
