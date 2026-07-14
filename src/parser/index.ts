// ============================================================================
// parser/index.ts
//
// Orchestrates the full resume -> ResumeData pipeline:
//   1. sectionize the raw text (SUMMARY / SKILLS / EXPERIENCE / PROJECTS / EDUCATION)
//   2. run keyword extraction (skills, years, companies, education)
//   3. run NLP extraction (achievements, projects) scoped to the right sections
//   4. derive seniority
// This is the single function the UI calls after getting raw text (from a
// pasted textarea OR from pdfExtract.ts).
// ============================================================================

import { extractSkills, extractYearsOfExperience, extractCompanies, extractEducation, extractName } from "./keywordExtractor";
import { extractAchievements, extractProjects } from "./nlpExtractor";
import { deriveSeniority } from "./seniority";
import type { ResumeData } from "../types";

interface Sections {
  summary: string;
  skills: string;
  experience: string;
  projects: string;
  education: string;
  rest: string;
}

const SECTION_HEADERS: Array<{ key: keyof Sections; patterns: RegExp[] }> = [
  { key: "summary", patterns: [/^summary$/i, /^profile$/i, /^objective$/i] },
  { key: "skills", patterns: [/^technical skills$/i, /^skills$/i, /^core competencies$/i] },
  { key: "experience", patterns: [/^professional experience$/i, /^experience$/i, /^work experience$/i, /^employment history$/i] },
  { key: "projects", patterns: [/^projects$/i, /^personal projects$/i, /^key projects$/i] },
  { key: "education", patterns: [/^education$/i, /^academic background$/i] },
];

/** Split the resume into rough sections by matching ALL-CAPS-ish header lines. */
function sectionize(text: string): Sections {
  const lines = text.split(/\n/);
  const sections: Sections = { summary: "", skills: "", experience: "", projects: "", education: "", rest: "" };
  let currentKey: keyof Sections = "rest";

  for (const line of lines) {
    const trimmed = line.trim();
    const matchedHeader = SECTION_HEADERS.find((h) => h.patterns.some((p) => p.test(trimmed)));
    if (matchedHeader && trimmed.length < 40) {
      currentKey = matchedHeader.key;
      continue; // don't include the header line itself
    }
    sections[currentKey] += line + "\n";
  }
  return sections;
}

export function parseResume(rawText: string): ResumeData {
  const sections = sectionize(rawText);

  // Skills: union of explicit skills section + anything mentioned anywhere
  // (achievements/projects often mention tech not listed in the SKILLS block).
  const skills = Array.from(new Set([...extractSkills(sections.skills), ...extractSkills(rawText)]));

  const yearsOfExperience = extractYearsOfExperience(sections.experience || rawText);
  const companies = extractCompanies(sections.experience || rawText);
  const education = extractEducation(sections.education || rawText);
  const name = extractName(rawText);

  const experienceSource = sections.experience.trim() ? sections.experience : rawText;
  const achievements = extractAchievements(experienceSource);

  const projectsSource = sections.projects.trim() ? sections.projects : "";
  const projects = extractProjects(projectsSource);

  const seniorityTier = deriveSeniority(yearsOfExperience, rawText);

  return {
    rawText,
    name,
    skills,
    yearsOfExperience,
    seniorityTier,
    companies,
    education,
    achievements,
    projects,
  };
}
