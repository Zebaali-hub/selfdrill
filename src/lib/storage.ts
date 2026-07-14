// ============================================================================
// storage.ts
//
// Everything selfdrill persists lives in localStorage — no backend, no
// accounts. Two keys: the last-parsed (and user-confirmed) resume, and the
// practice session log used to power the dashboard.
// ============================================================================

import type { ResumeData, SessionLogEntry } from "../types";

const RESUME_KEY = "selfdrill:resume:v1";
const LOG_KEY = "selfdrill:sessionLog:v1";

export function loadResume(): ResumeData | null {
  try {
    const raw = localStorage.getItem(RESUME_KEY);
    return raw ? (JSON.parse(raw) as ResumeData) : null;
  } catch {
    return null;
  }
}

export function saveResume(resume: ResumeData): void {
  localStorage.setItem(RESUME_KEY, JSON.stringify(resume));
}

export function clearResume(): void {
  localStorage.removeItem(RESUME_KEY);
}

export function loadSessionLog(): SessionLogEntry[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? (JSON.parse(raw) as SessionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendSessionLog(entry: SessionLogEntry): SessionLogEntry[] {
  const log = loadSessionLog();
  const updated = [...log, entry];
  localStorage.setItem(LOG_KEY, JSON.stringify(updated));
  return updated;
}

export function clearSessionLog(): void {
  localStorage.removeItem(LOG_KEY);
}
