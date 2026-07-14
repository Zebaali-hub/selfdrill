// ============================================================================
// nlpExtractor.ts
//
// Lightweight NLP (compromise) layer on top of the raw resume text:
//   - reconstructs whole bullets from PDF-wrapped lines (a single bullet is
//     often split across 2-3 physical lines by the PDF text layer), then
//     keeps the ones that read like achievements (start with an action verb)
//   - detects metrics (%, numbers, "billion", "x", "ms", etc.) in a sentence
//   - parses a "Projects" section into {name, techStack, description}
// ============================================================================

import nlp from "compromise";
import { extractSkills } from "./keywordExtractor";
import type { Achievement, ResumeProject } from "../types";

// A broad, extensible list of achievement-style action verbs recruiters/
// interviewers recognize as "ownership" language.
export const ACHIEVEMENT_VERBS = [
  "built", "designed", "led", "optimized", "reduced", "improved", "implemented",
  "architected", "developed", "created", "launched", "shipped", "owned",
  "migrated", "automated", "scaled", "engineered", "resolved", "debugged",
  "hardened", "diagnosed", "delivered", "drove", "spearheaded", "pioneered",
  "refactored", "streamlined", "increased", "decreased", "cut", "accelerated",
  "coordinated", "mentored", "established", "integrated", "deployed",
  "configured", "authored",
];

const METRIC_RE =
  /(\d[\d,]*(\.\d+)?\s?(%|percent|x|ms|s\b|seconds|minutes|billion|million|thousand|k\b|rows|requests\/s|rps|qps))|(\$\s?\d)|(\b\d+\+?\s?(users|customers|servers|instances|services|features|schemas|fixes|defects|incidents)\b)/i;

const BULLET_GLYPH_RE = /^[●•▪◦‣∙]\s*/;
// A role/company header line, e.g. "Software Engineer Intern | Wabtec Corporation | Jan 2022 – Jul 2022".
// These separate jobs within the experience section and must NOT be merged
// into the previous bullet as a continuation line, even though they don't
// start with a bullet glyph either.
const ROLE_HEADER_RE = /\d{4}\s*(?:-|–|—|to)\s*(?:\d{4}|present|current)/i;

/** Reconstruct whole bullets from raw section text. A PDF text layer often
 * wraps one logical bullet across multiple physical lines with no glyph on
 * the continuation lines — so we merge any line that doesn't start a new
 * bullet into the bullet above it, UNLESS that line is itself a new role
 * header (which ends the current bullet without becoming part of it). */
function reconstructBullets(text: string): string[] {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const bullets: string[] = [];
  let current = "";

  for (const line of lines) {
    if (BULLET_GLYPH_RE.test(line)) {
      if (current) bullets.push(current.trim());
      current = line.replace(BULLET_GLYPH_RE, "");
    } else if (ROLE_HEADER_RE.test(line) && line.includes("|")) {
      // New job/role header — flush whatever bullet we were building, but
      // don't fold this header line into it.
      if (current) bullets.push(current.trim());
      current = "";
    } else if (current) {
      current += " " + line;
    } else {
      // No bullet glyph seen yet (e.g. a role/company header line before the
      // first bullet) — skip until we hit an actual bullet.
      continue;
    }
  }
  if (current) bullets.push(current.trim());
  return bullets;
}

let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function extractAchievements(experienceText: string, companyForSection?: string): Achievement[] {
  const bullets = reconstructBullets(experienceText);
  const achievements: Achievement[] = [];

  for (const bullet of bullets) {
    if (bullet.length < 30) continue;

    const firstWord = bullet.split(/\s+/)[0]?.replace(/[^a-zA-Z]/g, "").toLowerCase();
    const doc = nlp(bullet);
    const startsWithVerb = ACHIEVEMENT_VERBS.includes(firstWord) || doc.match("^#Verb").found;
    if (!startsWithVerb) continue;

    const metricMatches = bullet.match(new RegExp(METRIC_RE, "gi")) || [];
    const techMentioned = extractSkills(bullet);

    achievements.push({
      id: nextId("ach"),
      raw: bullet,
      verb: firstWord ?? null,
      techMentioned,
      hasMetric: metricMatches.length > 0,
      metrics: metricMatches.map((s) => s.trim()),
      sourceCompany: companyForSection,
    });
  }

  return achievements;
}

/** Parse a "Projects" section into structured project entries.
 * Expected loose format (very common in resumes):
 *   ProjectName — Description | Tech, Tech, Tech | github.com/...
 *   ● bullet description line(s)...
 * Continuation lines (PDF-wrapped) are merged the same way as achievements. */
export function extractProjects(projectsText: string): ResumeProject[] {
  if (!projectsText.trim()) return [];

  const rawLines = projectsText.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  // First pass: merge wrapped lines into logical lines, tagging each as
  // "title" (a new project header) or "body" (bullet/continuation content).
  // Crucially, the title-line test only ever runs on lines that are NOT
  // bullets — bullet prose often starts with a capital letter and contains
  // an em-dash within the first 50 chars too, which would otherwise be
  // mistaken for a new project header.
  const titleLineRe = /^[A-Z][A-Za-z0-9 ./'-]{2,50}?\s+(?:—|-|\|)/;
  type Logical = { type: "title" | "body"; text: string };
  const merged: Logical[] = [];

  for (const line of rawLines) {
    const isBullet = BULLET_GLYPH_RE.test(line);
    const stripped = line.replace(BULLET_GLYPH_RE, "");
    const isTitle = !isBullet && titleLineRe.test(stripped);

    if (isBullet) {
      merged.push({ type: "body", text: stripped });
    } else if (isTitle) {
      merged.push({ type: "title", text: stripped });
    } else if (merged.length > 0) {
      // continuation of whatever the previous logical line was
      merged[merged.length - 1].text += " " + stripped;
    } else {
      merged.push({ type: "body", text: stripped });
    }
  }

  const projects: ResumeProject[] = [];
  let current: ResumeProject | null = null;

  for (const entry of merged) {
    if (entry.type === "title" && entry.text.length < 260) {
      if (current) projects.push(current);
      const titleMatch = titleLineRe.exec(entry.text);
      const name = (titleMatch ? titleMatch[0] : entry.text).replace(/[—|-]\s*$/, "").trim();
      const techStack = extractSkills(entry.text);
      current = { id: nextId("proj"), name, techStack, description: entry.text };
    } else if (current) {
      current.description += " " + entry.text;
      const moreTech = extractSkills(entry.text);
      for (const t of moreTech) {
        if (!current.techStack.includes(t)) current.techStack.push(t);
      }
    }
  }
  if (current) projects.push(current);

  return projects;
}
