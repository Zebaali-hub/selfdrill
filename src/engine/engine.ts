// ============================================================================
// engine.ts
//
// Public entry point for question generation. Combines:
//   - the 5 dynamic, resume-driven techniques (for dynamic rounds)
//   - the static question banks (for DSA / Java Core / Backend Fundamentals / SQL)
// Dynamic rounds are clearly separated from static ones — see data/staticBanks/.
// ============================================================================

import type { ResumeData, Question, Tier, RoundId, RoundMeta } from "../types";
import { resumeAchievementDrill } from "./techniques/resumeAchievementDrill";
import { techTradeoffProbe } from "./techniques/techTradeoffProbe";
import { projectArchitectureDefense } from "./techniques/projectArchitectureDefense";
import { conceptDepthProbe } from "./techniques/conceptDepthProbe";
import { scenarioScalingProbe } from "./techniques/scenarioScalingProbe";
import type { Technique } from "./types";
import { getStaticBank } from "../data/staticBanks";

export const ROUNDS: RoundMeta[] = [
  { id: "dsa", label: "DSA", kind: "static", description: "Data structures & algorithms — pattern recognition, not competitive programming." },
  { id: "java-core", label: "Java Core", kind: "static", description: "JVM internals, collections, concurrency primitives, language semantics." },
  { id: "backend-fundamentals", label: "Spring / Backend Fundamentals", kind: "static", description: "REST design, Spring internals, transactions, API design judgment." },
  { id: "sql", label: "Database / SQL", kind: "static", description: "Query writing, indexing, execution plans, schema design." },
  { id: "resume-defense", label: "Resume Defense", kind: "dynamic", description: "Drills into YOUR bullets and the concepts your skills imply." },
  { id: "project-architecture", label: "Project Architecture", kind: "dynamic", description: "Defends the design decisions in YOUR listed projects." },
  { id: "tech-tradeoffs", label: "Tech Tradeoffs", kind: "dynamic", description: "Why X over Y, for every technology on YOUR resume." },
  { id: "scaling-scenarios", label: "Scaling Scenarios", kind: "dynamic", description: "10x/50x/500x load questions built on YOUR actual project stacks." },
];

const DYNAMIC_TECHNIQUES: Technique[] = [
  resumeAchievementDrill,
  conceptDepthProbe,
  techTradeoffProbe,
  projectArchitectureDefense,
  scenarioScalingProbe,
];

/** Generate all dynamic questions for a resume at a given tier, across every
 * dynamic technique. Used to build the full question set once per resume. */
export function generateDynamicQuestions(resume: ResumeData, tier: Tier): Question[] {
  return DYNAMIC_TECHNIQUES.flatMap((t) => t.generate(resume, tier));
}

/** Get the question set for one specific round + tier. Dispatches to either
 * the dynamic engine (filtered to that round) or a static bank. */
export function getQuestionsForRound(resume: ResumeData | null, round: RoundId, tier: Tier): Question[] {
  const meta = ROUNDS.find((r) => r.id === round);
  if (!meta) return [];

  if (meta.kind === "static") {
    return getStaticBank(round, tier);
  }

  if (!resume) return [];
  return DYNAMIC_TECHNIQUES.filter((t) => t.round === round).flatMap((t) => t.generate(resume, tier));
}

export function roundMeta(id: RoundId): RoundMeta | undefined {
  return ROUNDS.find((r) => r.id === id);
}
