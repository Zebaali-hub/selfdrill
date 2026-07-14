// ============================================================================
// Static bank: DSA
// Not resume-specific by design — "reverse a linked list" doesn't depend on
// anyone's resume. Organized by pattern recognition, not by exact problem,
// since interview readiness comes from recognizing the shape of a problem.
// ============================================================================

import type { StaticQuestionSeed } from "./types";

export const DSA_BANK: StaticQuestionSeed[] = [
  {
    prompt: "Given a sorted array, find two numbers that add up to a target. Solve it brute force first, then optimize.",
    followUp: "Now the array is unsorted — does your optimized approach still work? What changes?",
    answerNotes:
      "Brute force: nested loop, O(n²) time, O(1) space. Optimized (sorted): two pointers from both ends, moving based on sum vs target — O(n) time, O(1) space, works BECAUSE sorted order guarantees monotonic sum changes. Unsorted: two-pointer no longer applies directly; use a hash map of value→index instead, O(n) time, O(n) space. The interviewer is testing whether you understand WHY two-pointer needs sorted input, not just that you memorized the pattern.",
    tags: ["arrays", "two-pointers", "hashmap"],
    tiers: ["startup", "mid", "tier1"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) sorted / O(n) unsorted",
  },
  {
    prompt: "Find the longest substring without repeating characters. Walk through your sliding window logic with a dry run on 'abcabcbb'.",
    followUp: "What data structure do you use to track the window, and why that one specifically (not a different one)?",
    answerNotes:
      "Sliding window with a hash map storing last-seen index of each char. When a repeat is found INSIDE the current window, move the left pointer to (lastSeenIndex + 1) — not back to 0, and not just +1 unconditionally (common bug: shrinking window one step at a time instead of jumping). Dry run 'abcabcbb': window grows to 'abc' (len 3), hits repeat 'a' at index 3, left jumps to index 1, window becomes 'bca'... continues, max stays 3. O(n) time since each char visited at most twice, O(min(n, charset)) space.",
    tags: ["strings", "sliding-window", "hashmap"],
    tiers: ["startup", "mid", "tier1"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(min(n, charset))",
  },
  {
    prompt: "Reverse a singly linked list — iteratively. Then do it recursively and explain the return flow.",
    followUp: "What breaks if the list has a cycle, and how would you detect one first?",
    answerNotes:
      "Iterative: three pointers (prev, curr, next), rewire curr.next = prev each step, O(n) time O(1) space. Recursive: recurse to the end first, then on the way BACK UP the call stack, set curr.next.next = curr and curr.next = null — the classic mistake is doing this on the way DOWN instead of on unwind. Draw the call stack for a 3-node list to see the unwind order. O(n) time, O(n) space (call stack). Cycle detection: Floyd's tortoise-and-hare, O(n) time O(1) space — mention it unprompted, it signals real understanding of linked-list edge cases.",
    tags: ["linked-list", "recursion", "two-pointers"],
    tiers: ["startup", "mid", "tier1"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1) iterative / O(n) recursive",
  },
  {
    prompt: "Given a binary tree, determine if it's balanced (height difference between subtrees never exceeds 1 at any node).",
    followUp: "Your first instinct is probably O(n²) — what makes it quadratic, and how do you get to O(n)?",
    answerNotes:
      "Naive: compute height(node) separately for every node — each height() call re-walks its subtree, so total work is O(n²) in the worst case (skewed tree). Optimized: compute height and balance in ONE bottom-up traversal, returning -1 as a sentinel the moment imbalance is detected anywhere below, short-circuiting further computation. This 'return -1 to signal failure up the recursion' pattern is common in tree problems — recognize it as a family, not a one-off trick.",
    tags: ["trees", "recursion", "dfs"],
    tiers: ["mid", "tier1"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(h) recursion stack",
  },
  {
    prompt: "You have a stream of numbers and need the median at any point. Design the data structure.",
    followUp: "Why two heaps instead of one sorted array or a single heap?",
    answerNotes:
      "Two heaps: a max-heap for the lower half, a min-heap for the upper half, kept balanced in size (differ by at most 1). Insert: O(log n) to push/pop between heaps to maintain balance. Median: O(1) — either the max-heap's top, or the average of both tops. A single sorted array gives O(1) median but O(n) insert (shifting elements) — the heap approach trades that for O(log n) insert. A single heap can't give you O(1) access to the MIDDLE element, only the min or max.",
    tags: ["heaps", "design", "streaming"],
    tiers: ["mid", "tier1"],
    timeComplexity: "O(log n) insert, O(1) median",
    spaceComplexity: "O(n)",
  },
  {
    prompt: "Given a grid of 1s (land) and 0s (water), count the number of islands.",
    followUp: "What's the difference in behavior between DFS and BFS here, and does it matter for correctness or just style?",
    answerNotes:
      "Standard flood-fill: for each unvisited land cell, DFS/BFS outward marking connected land as visited, incrementing island count once per unvisited start. Correctness is identical either way — DFS uses the call stack (or an explicit stack) and can hit stack overflow on huge grids with recursion; BFS uses an explicit queue and has more predictable memory behavior. Mention the recursion-depth risk unprompted for a 'production-safe' answer. O(rows*cols) time and space.",
    tags: ["graphs", "dfs", "bfs", "matrix"],
    tiers: ["startup", "mid", "tier1"],
    timeComplexity: "O(rows × cols)",
    spaceComplexity: "O(rows × cols)",
  },
  {
    prompt: "Classic 0/1 knapsack: given item weights/values and a capacity, maximize value. Start from brute force recursion, then show where memoization slots in, then the bottom-up table.",
    followUp: "Can you reduce the 2D DP table to 1D? What ordering constraint does that introduce and why?",
    answerNotes:
      "Brute force recursion: for each item, branch into include/exclude, O(2^n). Memoization: cache on (index, remainingCapacity) since that pair fully determines the subproblem — turns it into O(n × capacity). Bottom-up: build a table dp[i][w]. 1D reduction: iterate capacity in REVERSE when updating in place, because forward iteration would let an item be counted twice (turns 0/1 knapsack into unbounded knapsack by accident) — this reversal detail is exactly what separates candidates who memorized the table from those who understand it.",
    tags: ["dynamic-programming", "knapsack", "recursion"],
    tiers: ["mid", "tier1"],
    timeComplexity: "O(n × capacity)",
    spaceComplexity: "O(capacity) with 1D reduction",
  },
  {
    prompt: "Detect a cycle in a directed graph (used all the time for dependency resolution / build systems).",
    followUp: "How is this different from cycle detection in an UNDIRECTED graph — what breaks if you reuse that approach here?",
    answerNotes:
      "DFS with three states per node: unvisited, in-progress (on current recursion stack), done. A back-edge to an in-progress node means a cycle. Just tracking 'visited' (two-state, like undirected cycle detection) gives false positives in directed graphs, because reaching an already-fully-processed node via a DIFFERENT path is fine — it's only a cycle if you reach a node that's still on your current path. This exact pattern is topological sort's cycle check.",
    tags: ["graphs", "dfs", "topological-sort"],
    tiers: ["mid", "tier1"],
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
  },
  {
    prompt: "Find the kth largest element in an unsorted array without fully sorting.",
    followUp: "Compare the average-case and worst-case complexity of your approach against a full sort, and when quickselect's worst case actually bites you.",
    answerNotes:
      "Quickselect: partition like quicksort, but only recurse into the side that contains the kth index — average O(n), because each partition step roughly halves the search space and you only ever recurse one side. Worst case O(n²) with a bad pivot (e.g. already-sorted input with a naive first-element pivot) — mitigate with random pivot selection or median-of-three. Alternative: a min-heap of size k, O(n log k), safer worst-case bound, better when k is small relative to n or when you need this to run reliably in production (not just an interview).",
    tags: ["heaps", "quickselect", "sorting"],
    tiers: ["startup", "mid", "tier1"],
    timeComplexity: "O(n) avg / O(n²) worst (quickselect)",
    spaceComplexity: "O(1) in-place",
  },
  {
    prompt: "Design an LRU cache with O(1) get and put.",
    followUp: "Walk through exactly what happens, pointer by pointer, on a put() that evicts the least-recently-used item.",
    answerNotes:
      "Hash map (key → node pointer) + doubly linked list (ordered by recency). get(): hash lookup for the node, then unlink it and re-insert at the head — O(1) because doubly linked list lets you unlink a node in O(1) given a pointer to it (a singly linked list can't do this without a full traversal). put(): if at capacity, evict the tail's previous node (least recently used), remove it from the hash map too. The doubly-linked-list requirement is the detail that trips people up when they reach for a singly linked list out of habit.",
    tags: ["design", "linked-list", "hashmap", "caching"],
    tiers: ["mid", "tier1"],
    timeComplexity: "O(1) get/put",
    spaceComplexity: "O(capacity)",
  },
  {
    prompt: "Merge k sorted lists into one sorted list.",
    followUp: "Compare a naive pairwise merge against a heap-based approach — what's the actual complexity difference and why?",
    answerNotes:
      "Naive: merge lists two at a time sequentially — O(kn) total where n is total elements, because early lists get re-traversed repeatedly as they're merged into a growing result. Heap-based: push the head of all k lists into a min-heap, repeatedly pop the min and push its successor — O(n log k), because each of the n elements does one O(log k) heap operation. The gap between kn and n log k is exactly why this is asked — it tests whether you reach for a heap when 'merge many sorted things' shows up, not just when the word 'heap' is in the prompt.",
    tags: ["heaps", "linked-list", "divide-and-conquer"],
    tiers: ["tier1"],
    timeComplexity: "O(n log k)",
    spaceComplexity: "O(k)",
  },
  {
    prompt: "Given a matrix, rotate it 90 degrees in place (no extra matrix allocation).",
    followUp: "What's the two-step transformation trick (transpose + reverse), and why does composing those two operations equal a rotation?",
    answerNotes:
      "In-place rotation = transpose (swap matrix[i][j] with matrix[j][i] along the diagonal) followed by reversing each row. Geometrically: transpose flips across the main diagonal, then a row-reversal flips left-right — the composition of those two reflections is exactly a 90° rotation. Recognizing rotation as 'a composition of two simpler in-place operations' is the generalizable insight, not the specific index math.",
    tags: ["arrays", "matrix", "in-place"],
    tiers: ["startup", "mid"],
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
  },
];
