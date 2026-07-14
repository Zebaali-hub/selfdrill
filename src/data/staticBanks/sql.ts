// ============================================================================
// Static bank: Database / SQL
// Query writing, indexing, execution plans, schema design, transactions.
// ============================================================================

import type { StaticQuestionSeed } from "./types";

export const SQL_BANK: StaticQuestionSeed[] = [
  {
    prompt: "Write a query to find the second-highest salary per department, without using a hardcoded LIMIT/OFFSET trick.",
    followUp: "What happens to your query if two employees in a department are tied for highest salary?",
    answerNotes:
      "Use a window function: DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC), then filter WHERE rank = 2 in an outer query/CTE. DENSE_RANK (not RANK) handles ties correctly for 'second highest' semantics — with RANK, a tie for 1st skips rank 2 entirely (both get rank 1, next gets rank 3), so 'second highest value' would be missed. With DENSE_RANK, a tie for 1st still lets the next distinct value correctly be rank 2. This is the detail that separates 'knows window functions exist' from 'has actually used them correctly.'",
    tags: ["window-functions", "ranking", "ties"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "Explain the difference between INNER JOIN, LEFT JOIN, and a correlated subquery for the same logical question — when do you reach for each?",
    followUp: "Your LEFT JOIN has a WHERE clause filtering the right table's column. Why does this silently turn it into an INNER JOIN, and how do you avoid it?",
    answerNotes:
      "INNER JOIN: only matching rows from both sides. LEFT JOIN: all rows from the left, NULLs for unmatched right-side columns — used when you need 'does this exist or not' semantics. Correlated subqueries can express the same logic but re-execute per outer row, which is often (not always — modern optimizers can rewrite some into joins) slower. The WHERE-clause gotcha: filtering on a LEFT JOIN's right-table column in the WHERE clause (e.g. WHERE right.status = 'active') eliminates the NULL rows the LEFT JOIN was supposed to preserve, silently behaving like an INNER JOIN — the fix is moving that condition into the ON clause instead of WHERE.",
    tags: ["joins", "left-join", "subqueries"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "You have a table with 50 million rows and a query filtering on a low-cardinality column (e.g. a 'status' with 4 possible values) is slow. Would an index help? Why or why not?",
    followUp: "What WOULD actually help here, if not a plain index on that column?",
    answerNotes:
      "A plain B-Tree index on a low-cardinality column often does NOT help much — if 25% of 50 million rows match 'status = active', the optimizer will likely (correctly) choose a sequential scan anyway, since randomly jumping via an index to fetch 12.5 million scattered rows is slower than one sequential pass. This is exactly the kind of 'index everything' misconception interviewers probe for. What actually helps: a composite index leading with a HIGH-cardinality column that also happens to be filtered (index elimination via selectivity), a partial/filtered index if you mostly query one specific status value, or a covering index if the query only needs a few extra columns.",
    tags: ["indexing", "cardinality", "query-optimization"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Explain normalization (up to 3NF) with a concrete schema example, and then argue for when you'd deliberately denormalize.",
    followUp: "You denormalize by duplicating a customer's name into every order row for read performance. What does this cost you on writes, and how do you keep it consistent?",
    answerNotes:
      "1NF: atomic columns, no repeating groups. 2NF: no partial dependency on a composite key. 3NF: no transitive dependency (non-key columns depend only on the key, not on other non-key columns). Denormalization tradeoff: fewer joins on reads (often the hot path) at the cost of update anomalies — if a customer changes their name, you now have to update it everywhere it was duplicated, or accept staleness. Consistency options: a background job/trigger to propagate updates, accepting eventual consistency with an explicit staleness window, or treating the denormalized copy as a point-in-time snapshot (valid for order history, since 'what was the customer's name AT THE TIME of the order' is often the actually-correct semantic anyway).",
    tags: ["normalization", "schema-design", "denormalization"],
    tiers: ["startup", "mid", "tier1"],
  },
  {
    prompt: "Walk through the four transaction isolation levels and a concrete anomaly (dirty read, non-repeatable read, phantom read) each one prevents or allows.",
    followUp: "Your production default is READ COMMITTED. Give a real bug this can cause in a 'check inventory, then decrement' flow under concurrency.",
    answerNotes:
      "READ UNCOMMITTED: allows dirty reads (seeing another transaction's uncommitted changes). READ COMMITTED: prevents dirty reads, but allows non-repeatable reads (re-reading the same row twice in one transaction can see different committed values) — this is most DBs' default. REPEATABLE READ: prevents non-repeatable reads too, but can still allow phantom reads (a re-run range query can see NEW rows inserted by another transaction) in some databases. SERIALIZABLE: prevents all three, fully isolated, at the highest cost to concurrency. The inventory bug: two concurrent transactions both SELECT stock=1 (both see 1, since neither has committed a change yet under READ COMMITTED), both decide to proceed with the decrement, both commit — stock goes to -1 or gets double-sold. Fix: SELECT FOR UPDATE (pessimistic) or a compare-and-swap style UPDATE ... WHERE stock > 0 (optimistic), not just relying on isolation level alone.",
    tags: ["transactions", "isolation-levels", "concurrency"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "How do you design a schema for a many-to-many relationship (e.g. students and courses), and what goes in the join table besides the two foreign keys?",
    followUp: "You need to track WHEN a student enrolled and their grade. Does that change your design?",
    answerNotes:
      "Many-to-many needs a junction/associative table with foreign keys to both sides, typically with a composite primary key (or a surrogate key + a unique constraint on the pair) to prevent duplicate links. When the relationship itself has attributes (enrollment date, grade) — this is the tell that the junction table isn't just a link, it's actually a first-class entity (an 'Enrollment') with its own attributes, which some schema designs would even promote to having its own surrogate primary key rather than a composite one, especially if OTHER tables need to reference a specific enrollment.",
    tags: ["schema-design", "many-to-many", "junction-tables"],
    tiers: ["startup", "mid"],
  },
  {
    prompt: "Explain what an EXPLAIN (or EXPLAIN ANALYZE) plan tells you, and the first three things you check when a query is unexpectedly slow.",
    followUp: "The plan shows the estimated row count is wildly different from the actual row count. What does that usually mean, and how do you fix it?",
    answerNotes:
      "EXPLAIN shows the planner's chosen execution strategy (scan types, join order/algorithm, estimated cost/rows) WITHOUT running the query; EXPLAIN ANALYZE actually runs it and shows real timing/row counts alongside estimates. First checks: (1) seq scan vs index scan on a large table — is an available index being ignored? (2) estimated vs actual row counts — a big gap signals stale statistics; (3) join order and join algorithm (nested loop vs hash join vs merge join) — a nested loop join on two large unfiltered tables is a common accidental-cartesian-product-adjacent disaster. Estimate/actual mismatch usually means stale table statistics (ANALYZE hasn't run recently after a big data change) — the fix is literally running ANALYZE (or checking autovacuum/auto-analyze settings), not necessarily adding an index.",
    tags: ["explain-plans", "query-optimization", "statistics"],
    tiers: ["mid", "tier1"],
  },
  {
    prompt: "Design an efficient pagination strategy for an API returning millions of rows, sorted by created_at.",
    followUp: "Your users can sort by ANY column, not just created_at. Does cursor-based pagination still work cleanly?",
    answerNotes:
      "OFFSET/LIMIT pagination degrades badly at scale — the database still has to scan and discard `offset` rows before returning the page, so page 10,000 is far slower than page 1, and concurrent inserts/deletes can cause rows to be skipped or duplicated across pages. Cursor-based (keyset) pagination instead uses WHERE created_at < :lastSeenValue ORDER BY created_at DESC LIMIT :pageSize — consistently fast because it's an index seek, not a scan-and-discard. With arbitrary sort columns, keyset pagination still works but needs a TIE-BREAKER column (usually a unique id) in both the ORDER BY and the WHERE clause, because the sort column alone might not be unique — without the tie-breaker, rows with duplicate sort values can be skipped or repeated across pages.",
    tags: ["pagination", "cursor-based", "performance"],
    tiers: ["mid", "tier1"],
  },
];
