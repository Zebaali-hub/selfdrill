// ============================================================================
// seniority.ts
//
// Derives a rough seniority tier from years of experience + title keywords
// found in the resume text. This is intentionally simple/transparent (not a
// black box) so the "confirm extracted data" screen can show *why*.
// ============================================================================

import type { SeniorityTier } from "../types";

// Note: deliberately requires "staff engineer" (not bare "staff") so titles
// like "Member of Technical Staff" (a common IC-level title at large companies)
// don't get misread as Staff-engineer seniority.
const STAFF_TITLES = /\b(staff engineer|principal engineer|principal|distinguished engineer|architect|lead engineer|engineering manager|director)\b/i;
const SENIOR_TITLES = /\b(senior|sr\.?\s|mts|member of technical staff|ic3|ic4)\b/i;
const JUNIOR_TITLES = /\b(intern|junior|jr\.?\s|associate engineer|new grad|graduate engineer)\b/i;

export function deriveSeniority(yearsOfExperience: number | null, resumeText: string): SeniorityTier {
  if (STAFF_TITLES.test(resumeText)) return "staff+";
  if (JUNIOR_TITLES.test(resumeText) && (yearsOfExperience ?? 0) < 2) return "junior";

  const years = yearsOfExperience ?? 0;
  const hasSeniorTitle = SENIOR_TITLES.test(resumeText);

  if (years >= 8) return "staff+";
  if (years >= 5 || (years >= 3.5 && hasSeniorTitle)) return "senior";
  if (years >= 3) return "mid-senior";
  if (years >= 1) return "mid";
  return "junior";
}
