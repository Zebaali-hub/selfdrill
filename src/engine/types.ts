import type { ResumeData, Question, Tier, RoundId } from "../types";

export interface Technique {
  id: string;
  label: string;
  round: RoundId;
  /** Generate zero or more questions for this resume at this tier.
   * Returning [] is normal — not every resume triggers every technique. */
  generate: (resume: ResumeData, tier: Tier) => Question[];
}

let counter = 0;
export function nextQuestionId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}-${Date.now().toString(36)}`;
}
