// ============================================================================
// Technique: scenario-scaling-probe
//
// For any project, generates a "how would this scale to 10x load, what
// breaks first" question templated around the project's ACTUAL tech stack —
// not a generic system-design question.
// ============================================================================

import type { Technique } from "../types";
import { nextQuestionId } from "../types";
import type { Question, Tier } from "../../types";

function scaleFactor(tier: Tier): string {
  if (tier === "startup") return "10x";
  if (tier === "mid") return "50x";
  return "500x";
}

export const scenarioScalingProbe: Technique = {
  id: "scenario-scaling-probe",
  label: "Scenario Scaling Probe",
  round: "scaling-scenarios",
  generate: (resume, tier) => {
    return resume.projects.map((project): Question => {
      const stackStr = project.techStack.length > 0 ? project.techStack.join(", ") : "the stack you described";
      const factor = scaleFactor(tier);

      let prompt = `${project.name} currently handles some baseline load. If traffic grew ${factor} overnight, walk through what breaks FIRST, given it's built on ${stackStr} — and why that piece specifically.`;
      let followUp = `Once you fix that first bottleneck, what breaks second?`;

      if (tier === "tier1") {
        followUp =
          `Once you fix that first bottleneck, what breaks second — and is there a change you'd make NOW, at current scale, ` +
          `purely to make that future migration cheaper, even though it costs you something today?`;
      }

      return {
        id: nextQuestionId("scaling"),
        round: "scaling-scenarios",
        tier,
        technique: "scenario-scaling-probe",
        prompt,
        followUp,
        answerNotes:
          "Interviewer wants a specific bottleneck tied to the ACTUAL stack (a connection pool ceiling, a single-writer DB, a hot partition, a synchronous call chain) — not a generic 'add a load balancer and cache' answer. Strong candidates name the bottleneck before naming the fix.",
        tags: ["scaling", project.name, ...project.techStack],
        sourceContext: `Project: ${project.name} (${stackStr})`,
      };
    });
  },
};
