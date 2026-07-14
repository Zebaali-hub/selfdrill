// ============================================================================
// Technique: project-architecture-defense
//
// appliesWhen: project.techStack.length >= 3
// For any project with a real tech stack, generates "why this tool specifically,
// what would break without it" questions, plus one whole-architecture question.
// ============================================================================

import type { Technique } from "../types";
import { nextQuestionId } from "../types";
import type { Question, Tier, ResumeProject } from "../../types";

function techQuestions(project: ResumeProject, tier: Tier): Question[] {
  // Cap to the 3 most "interesting" (non-language) technologies per project
  // so a practice round doesn't turn into 15 near-duplicate questions.
  const GENERIC = new Set(["Java", "Python", "JavaScript", "TypeScript", "SQL", "HTML", "CSS"]);
  const interesting = project.techStack.filter((t) => !GENERIC.has(t)).slice(0, 3);

  return interesting.map((tech) => {
    let prompt = `In ${project.name}, why did you choose ${tech} specifically? What would break — concretely — if you removed it?`;
    let followUp = `What's the simplest version of ${project.name} that works WITHOUT ${tech}? What do you lose?`;

    if (tier === "startup") {
      prompt = `In ${project.name}, what does ${tech} actually do for you? Explain it like you're onboarding a new teammate.`;
    }
    if (tier === "tier1") {
      followUp = `If you were code-reviewing this project and didn't know you wrote it, what's the first thing about the ${tech} usage you'd push back on?`;
    }

    return {
      id: nextQuestionId("proj-arch"),
      round: "project-architecture",
      tier,
      technique: "project-architecture-defense",
      prompt,
      followUp,
      answerNotes: `Interviewer wants a specific, mechanistic answer (what problem ${tech} solves in THIS project's data/traffic pattern), not a generic definition of what ${tech} is. Bonus points for naming the cost/complexity ${tech} adds.`,
      tags: ["project-architecture", project.name, tech],
      sourceContext: `Project: ${project.name} (${project.techStack.join(", ")})`,
    } satisfies Question;
  });
}

function wholeArchitectureQuestion(project: ResumeProject, tier: Tier): Question {
  let prompt = `Walk me through the architecture of ${project.name} end to end — what talks to what, and why did you draw the service/module boundaries where you did?`;
  let followUp = `Which single component in ${project.name} is the biggest single point of failure right now?`;

  if (tier === "tier1") {
    followUp = `If you had to cut ${project.name}'s infrastructure cost by 70% while keeping correctness, what's the first architectural thing you'd change, and what would you accept losing?`;
  }

  return {
    id: nextQuestionId("proj-arch-whole"),
    round: "project-architecture",
    tier,
    technique: "project-architecture-defense",
    prompt,
    followUp,
    answerNotes:
      "Interviewer wants to see the candidate can reason about the WHOLE system, not just recite the tech list — service boundaries, data flow, failure domains, and what they'd change with hindsight.",
    tags: ["project-architecture", project.name, "whole-system"],
    sourceContext: `Project: ${project.name}`,
  };
}

export const projectArchitectureDefense: Technique = {
  id: "project-architecture-defense",
  label: "Project Architecture Defense",
  round: "project-architecture",
  generate: (resume, tier) => {
    const eligible = resume.projects.filter((p) => p.techStack.length >= 3);
    const questions: Question[] = [];
    for (const project of eligible) {
      questions.push(wholeArchitectureQuestion(project, tier));
      questions.push(...techQuestions(project, tier));
    }
    return questions;
  },
};
