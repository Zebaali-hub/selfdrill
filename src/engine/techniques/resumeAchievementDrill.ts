// ============================================================================
// Technique: resume-achievement-drill
//
// appliesWhen: achievement.hasMetric === true
// Turns any bullet with a metric/claim into a "walk me through your specific
// contribution" question. This is the technique that makes the tool feel
// like it actually read the resume, not just pattern-matched keywords.
// ============================================================================

import type { Technique } from "../types";
import { nextQuestionId } from "../types";
import type { Question, Tier, Achievement } from "../../types";

function buildQuestion(a: Achievement, tier: Tier): Question {
  const metric = a.metrics[0] ?? "the number you cited";

  let prompt = `You mentioned: "${a.raw}" Walk me through what YOUR specific contribution was versus the team's, and how you arrived at the ${metric} figure.`;
  let followUp = `What would you have done differently if the ${metric} target hadn't been hit?`;

  if (tier === "startup") {
    prompt = `You wrote: "${a.raw}" In one or two sentences — what part of this did you personally build, and how did you measure ${metric}?`;
  }

  if (tier === "tier1") {
    followUp =
      `What would you have done differently if ${metric} hadn't been hit — and separately, ` +
      `how do you know ${metric} is actually the right metric here? What's a way this number could look good while the underlying system is actually worse off?`;
  }

  return {
    id: nextQuestionId("ach"),
    round: "resume-defense",
    tier,
    technique: "resume-achievement-drill",
    prompt,
    followUp,
    answerNotes:
      "Interviewer is listening for: precise scope of personal ownership (not 'we'), a believable measurement method for the metric (not just a number recited), and honest engineering tradeoffs. Vague 'I helped the team' answers are an immediate red flag at this stage.",
    tags: ["resume", "ownership", ...a.techMentioned],
    sourceContext: a.raw,
  };
}

export const resumeAchievementDrill: Technique = {
  id: "resume-achievement-drill",
  label: "Resume Achievement Drill",
  round: "resume-defense",
  generate: (resume, tier) => {
    const metricAchievements = resume.achievements.filter((a) => a.hasMetric);

    // Fallback: if the resume genuinely has no metric-bearing bullets, don't
    // leave the round empty — fall back to strong ownership-verb bullets so
    // the technique still generalizes to lighter/early-career resumes.
    const source =
      metricAchievements.length > 0
        ? metricAchievements
        : resume.achievements.filter((a) =>
            ["built", "designed", "led", "architected", "owned", "shipped"].includes(a.verb ?? "")
          );

    return source.slice(0, 6).map((a) => buildQuestion(a, tier));
  },
};
