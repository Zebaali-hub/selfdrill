// ============================================================================
// staticBanks/index.ts
//
// These four banks are maintained, NOT resume-driven — clearly separated
// from the dynamic engine/ techniques. "Reverse a linked list" doesn't
// depend on anyone's resume.
// ============================================================================

import type { Question, RoundId, Tier } from "../../types";
import type { StaticQuestionSeed } from "./types";
import { DSA_BANK } from "./dsa";
import { JAVA_CORE_BANK } from "./javaCore";
import { BACKEND_FUNDAMENTALS_BANK } from "./backendFundamentals";
import { SQL_BANK } from "./sql";

const BANKS: Partial<Record<RoundId, StaticQuestionSeed[]>> = {
  dsa: DSA_BANK,
  "java-core": JAVA_CORE_BANK,
  "backend-fundamentals": BACKEND_FUNDAMENTALS_BANK,
  sql: SQL_BANK,
};

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

export function getStaticBank(round: RoundId, tier: Tier): Question[] {
  const seeds = BANKS[round] ?? [];
  return seeds
    .filter((s) => s.tiers.includes(tier))
    .map((s): Question => ({
      id: nextId(round),
      round,
      tier,
      technique: "static-bank",
      prompt: s.prompt,
      followUp: s.followUp,
      answerNotes:
        s.answerNotes +
        (s.timeComplexity ? `\n\nTime: ${s.timeComplexity}` : "") +
        (s.spaceComplexity ? ` | Space: ${s.spaceComplexity}` : ""),
      tags: s.tags,
    }));
}
