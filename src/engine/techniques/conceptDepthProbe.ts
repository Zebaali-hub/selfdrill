// ============================================================================
// Technique: concept-depth-probe
//
// Maintains a library of standard CS/backend/frontend concepts and fires a
// question IF the resume's skill list implies that concept should be known
// (e.g. "PostgreSQL" implies indexing questions, "React" implies rendering
// performance / state management questions).
// ============================================================================

import type { Technique } from "../types";
import { nextQuestionId } from "../types";
import { conceptsFor } from "../../data/conceptLibrary";
import type { Question } from "../../types";

export const conceptDepthProbe: Technique = {
  id: "concept-depth-probe",
  label: "Concept Depth Probe",
  round: "resume-defense",
  generate: (resume, tier) => {
    const concepts = conceptsFor(resume.skills);

    return concepts.map((c): Question => {
      const followUp = tier === "startup" ? undefined : c.tier1FollowUp;
      return {
        id: nextQuestionId("concept"),
        round: "resume-defense",
        tier,
        technique: "concept-depth-probe",
        prompt: c.question,
        followUp,
        answerNotes: c.answerNotes,
        tags: ["concept-depth", c.concept, ...c.triggerSkills.filter((s) => resume.skills.includes(s))],
        sourceContext: `Implied by skills: ${c.triggerSkills.filter((s) => resume.skills.includes(s)).join(", ")}`,
      };
    });
  },
};
