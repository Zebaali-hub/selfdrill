import type { Tier } from "../../types";

/** A static bank entry. `tiers` controls which tier selections surface this
 * question — e.g. a question tagged only ["tier1"] won't show up when the
 * user is practicing at "startup" difficulty. */
export interface StaticQuestionSeed {
  prompt: string;
  followUp?: string;
  answerNotes: string;
  tags: string[];
  tiers: Tier[];
  timeComplexity?: string;
  spaceComplexity?: string;
}
