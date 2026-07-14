// ============================================================================
// keywordExtractor.ts
//
// Regex/keyword-based extraction: skills (via techDictionary lookup table),
// years of experience (date-range math), company names, education lines.
// ============================================================================

import { buildTechLookup } from "../data/techDictionary";

const TECH_LOOKUP = buildTechLookup();

/** Scan arbitrary text and return the set of canonical tech names it mentions. */
export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const { pattern, canonical } of TECH_LOOKUP) {
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
    if (re.test(lower)) {
      found.add(canonical);
    }
  }
  return Array.from(found);
}

const MONTH_TO_NUM: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};
const MONTHS = Object.keys(MONTH_TO_NUM).join("|");

/** Find date ranges like "July 2022 - April 2026" / "2019 - Present" and sum durations.
 * Captures the actual month (not just year) on both ends when present, so a
 * "Jul 2022 - Apr 2026" range doesn't get rounded up to a full Dec-to-Dec span. */
export function extractYearsOfExperience(text: string): number | null {
  const rangeRe = new RegExp(
    `(?:(${MONTHS})[a-z]*\\.?\\s+)?(\\d{4})\\s*(?:-|–|—|to)\\s*(?:(${MONTHS})[a-z]*\\.?\\s+)?(\\d{4}|present|current)`,
    "gi"
  );
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const ranges: Array<{ startMonths: number; endMonths: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = rangeRe.exec(text)) !== null) {
    const startMonthName = m[1]?.toLowerCase();
    const startYear = parseInt(m[2], 10);
    const endMonthName = m[3]?.toLowerCase();
    const endRaw = m[4].toLowerCase();

    const startMonth = startMonthName ? MONTH_TO_NUM[startMonthName] ?? 1 : 1;
    const isPresent = endRaw === "present" || endRaw === "current";
    const endYear = isPresent ? currentYear : parseInt(endRaw, 10);
    const endMonth = isPresent ? currentMonth : endMonthName ? MONTH_TO_NUM[endMonthName] ?? 12 : 12;

    const startAbs = startYear * 12 + startMonth;
    const endAbs = endYear * 12 + endMonth;
    if (endAbs > startAbs && endAbs - startAbs < 40 * 12) {
      ranges.push({ startMonths: startAbs, endMonths: endAbs });
    }
  }
  if (ranges.length === 0) return null;

  // Merge overlapping ranges so concurrent roles aren't double-counted, then sum.
  ranges.sort((a, b) => a.startMonths - b.startMonths);
  let totalMonths = 0;
  let curStart = ranges[0].startMonths;
  let curEnd = ranges[0].endMonths;
  for (let i = 1; i < ranges.length; i++) {
    const r = ranges[i];
    if (r.startMonths <= curEnd) {
      curEnd = Math.max(curEnd, r.endMonths);
    } else {
      totalMonths += curEnd - curStart;
      curStart = r.startMonths;
      curEnd = r.endMonths;
    }
  }
  totalMonths += curEnd - curStart;

  return Math.round((totalMonths / 12) * 10) / 10;
}

const ROLE_TITLE_RE = /\b(engineer|developer|manager|intern|staff|lead|architect|scientist|analyst|consultant|director|designer|specialist)\b/i;

/** Company names: prefer the classic "Title | Company | Date range" resume line
 * format (take the segment that isn't the title and isn't the date range),
 * falling back to a company-suffix heuristic for other formats. */
export function extractCompanies(text: string): string[] {
  const companies = new Set<string>();
  const lines = text.split(/\n+/);
  const suffixRe = /\b(inc\.?|corp\.?|corporation|llc|ltd\.?|pvt\.?\s*ltd\.?|technologies|labs|systems|solutions)\b/i;
  const dateRangeRe = new RegExp(
    `(?:(?:${MONTHS})[a-z]*\\.?\\s+)?\\d{4}\\s*(?:-|–|—|to)\\s*(?:(?:${MONTHS})[a-z]*\\.?\\s+)?(?:\\d{4}|present|current)`,
    "i"
  );

  for (const line of lines) {
    const pipeParts = line.split("|").map((p) => p.trim()).filter(Boolean);
    if (pipeParts.length >= 2) {
      const dateIdx = pipeParts.findIndex((p) => dateRangeRe.test(p));
      if (dateIdx !== -1) {
        // Classic 3-part "Title | Company | Dates" line: company is the segment
        // right before the date segment, as long as it doesn't read like a title.
        const candidate = pipeParts[dateIdx - 1];
        if (candidate && candidate.length < 60 && !ROLE_TITLE_RE.test(candidate)) {
          companies.add(candidate.replace(/\s+/g, " ").trim());
        }
      }
      // NOTE: intentionally no generic suffix fallback for multi-pipe lines
      // without a date — those are almost always sub-header/context lines
      // (team | department | location), not a distinct company mention.
    } else if (suffixRe.test(line) && line.length < 80 && !/^[•●\-*]/.test(line.trim()) && !ROLE_TITLE_RE.test(line)) {
      companies.add(line.trim());
    }
  }
  return Array.from(companies).slice(0, 10);
}

/** Education lines: look for degree keywords. */
export function extractEducation(text: string): string[] {
  const degreeRe = /\b(bachelor|master|b\.?tech|m\.?tech|b\.?e\.?|m\.?s\.?|ph\.?d|bsc|msc|mba)\b/i;
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => degreeRe.test(l) && l.length < 150);
}

/** Heuristic: pull a name from the first non-empty line if it looks like a
 * short "First Last" line (all-caps or title-case, no digits, short). */
export function extractName(text: string): string | undefined {
  const firstLines = text.split(/\n+/).slice(0, 3);
  for (const line of firstLines) {
    const t = line.trim();
    if (t.length > 0 && t.length < 40 && !/\d/.test(t) && !t.includes("@") && /^[A-Za-z .]+$/.test(t)) {
      return t;
    }
  }
  return undefined;
}
