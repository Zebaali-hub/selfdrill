// ============================================================================
// Core shared types for selfdrill
// ============================================================================

/** A single "Built / Designed / Led / Optimized ..." style bullet extracted
 * from the experience section of a resume. */
export interface Achievement {
  id: string;
  raw: string;
  verb: string | null;
  techMentioned: string[];
  hasMetric: boolean;
  metrics: string[]; // the actual numeric/percentage tokens found, e.g. "40%", "5 billion rows"
  sourceCompany?: string;
}

/** A project pulled from a "Projects" section (or inferred from repo-style bullets). */
export interface ResumeProject {
  id: string;
  name: string;
  techStack: string[];
  description: string;
}

export type SeniorityTier = "junior" | "mid" | "mid-senior" | "senior" | "staff+";

export interface ResumeData {
  rawText: string;
  name?: string;
  skills: string[];
  yearsOfExperience: number | null;
  seniorityTier: SeniorityTier;
  companies: string[];
  education: string[];
  achievements: Achievement[];
  projects: ResumeProject[];
}

// ============================================================================
// Question generation engine types
// ============================================================================

export type Tier = "startup" | "mid" | "tier1";

export type RoundId =
  | "dsa"
  | "java-core"
  | "backend-fundamentals"
  | "sql"
  | "resume-defense"
  | "project-architecture"
  | "tech-tradeoffs"
  | "scaling-scenarios";

export type RoundKind = "static" | "dynamic";

export interface RoundMeta {
  id: RoundId;
  label: string;
  kind: RoundKind;
  description: string;
}

/** A fully-materialized question ready to be shown in the practice flow. */
export interface Question {
  id: string;
  round: RoundId;
  tier: Tier;
  technique: string; // technique name for dynamic Qs, or "static-bank" for static ones
  prompt: string;
  followUp?: string;
  answerNotes?: string;
  tags: string[];
  /** For dynamic questions: what part of the resume drove this question. */
  sourceContext?: string;
}

// ============================================================================
// Session log / dashboard types
// ============================================================================

export type Rating = "nailed-it" | "shaky" | "revisit";

export interface SessionLogEntry {
  id: string;
  date: string; // ISO date
  round: RoundId;
  tier: Tier;
  questionId: string;
  questionPrompt: string;
  rating: Rating;
  timeTakenSec?: number;
}
