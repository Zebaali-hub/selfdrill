// ============================================================================
// Technique: tech-tradeoff-probe
//
// appliesWhen: skills.includes(<tech with a maintained alternative>)
// For any tech mentioned, generates a "why X over Y" question using the
// alternatives map. Tier1 goes further: asks for a scenario where the
// "wrong" choice would actually be right.
// ============================================================================

import type { Technique } from "../types";
import { nextQuestionId } from "../types";
import { ALTERNATIVES_MAP } from "../../data/alternativesMap";
import type { Question } from "../../types";

export const techTradeoffProbe: Technique = {
  id: "tech-tradeoff-probe",
  label: "Tech Tradeoff Probe",
  round: "tech-tradeoffs",
  generate: (resume, tier) => {
    const questions: Question[] = [];

    for (const skill of resume.skills) {
      const entry = ALTERNATIVES_MAP[skill];
      if (!entry) continue;

      const primaryAlt = entry.alternatives[0];
      let prompt = `You've used ${skill} — when would you choose ${skill} over ${primaryAlt} for a ${entry.dimension}, and what's the actual tradeoff (not the marketing-page answer)?`;
      let followUp = `Name one real project where picking ${skill} was actually the wrong call, in hindsight or in general.`;

      if (tier === "startup") {
        prompt = `${skill} vs ${primaryAlt} for a ${entry.dimension} — which do you reach for by default, and why?`;
      }

      if (tier === "tier1") {
        const secondAlt = entry.alternatives[1];
        prompt =
          `You've used ${skill} — when would you choose ${skill} over ${primaryAlt} for a ${entry.dimension}, and what's the actual tradeoff?` +
          (secondAlt ? ` Now argue the other side: describe a scenario where ${primaryAlt} (the "wrong" choice here) would actually be the better engineering decision.` : "");
        followUp = `At what scale or failure mode does ${skill} start to hurt you, and what would you migrate to?`;
      }

      questions.push({
        id: nextQuestionId("tradeoff"),
        round: "tech-tradeoffs",
        tier,
        technique: "tech-tradeoff-probe",
        prompt,
        followUp,
        answerNotes: `Interviewer is listening for: genuine tradeoff reasoning (throughput vs latency, consistency vs availability, operational complexity, team familiarity) rather than a feature checklist. A candidate who can only say why ${skill} is good — never where it's the wrong tool — hasn't operated it in production long enough to have scar tissue.`,
        tags: ["tradeoff", skill, ...entry.alternatives],
        sourceContext: `Resume lists: ${skill}`,
      });
    }

    return questions;
  },
};
