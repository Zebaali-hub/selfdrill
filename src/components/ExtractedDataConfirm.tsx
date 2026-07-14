import { useState } from "react";
import type { ResumeData, SeniorityTier, Achievement, ResumeProject } from "../types";
import { TagList } from "./TagList";

interface Props {
  initial: ResumeData;
  onConfirm: (resume: ResumeData) => void;
  onStartOver: () => void;
}

const SENIORITY_OPTIONS: SeniorityTier[] = ["junior", "mid", "mid-senior", "senior", "staff+"];

let localIdCounter = 0;
function newId(prefix: string) {
  localIdCounter += 1;
  return `${prefix}-new-${localIdCounter}`;
}

export function ExtractedDataConfirm({ initial, onConfirm, onStartOver }: Props) {
  const [resume, setResume] = useState<ResumeData>(initial);

  const update = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    setResume((r) => ({ ...r, [key]: value }));
  };

  const updateAchievement = (id: string, patch: Partial<Achievement>) => {
    setResume((r) => ({
      ...r,
      achievements: r.achievements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const removeAchievement = (id: string) => {
    setResume((r) => ({ ...r, achievements: r.achievements.filter((a) => a.id !== id) }));
  };

  const addAchievement = () => {
    setResume((r) => ({
      ...r,
      achievements: [
        ...r.achievements,
        { id: newId("ach"), raw: "", verb: null, techMentioned: [], hasMetric: false, metrics: [] },
      ],
    }));
  };

  const updateProject = (id: string, patch: Partial<ResumeProject>) => {
    setResume((r) => ({
      ...r,
      projects: r.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const removeProject = (id: string) => {
    setResume((r) => ({ ...r, projects: r.projects.filter((p) => p.id !== id) }));
  };

  const addProject = () => {
    setResume((r) => ({
      ...r,
      projects: [...r.projects, { id: newId("proj"), name: "New Project", techStack: [], description: "" }],
    }));
  };

  return (
    <div>
      <div className="card">
        <h2>Here's what selfdrill found in your resume</h2>
        <p className="hint">
          Parsers aren't perfect. Fix anything that's wrong or missing below — the question engine only generates
          questions from what's confirmed here, so accuracy here means relevant questions later.
        </p>

        <h3>Basics</h3>
        <div className="field-row">
          <label>Name</label>
          <input type="text" value={resume.name ?? ""} onChange={(e) => update("name", e.target.value)} />
        </div>
        <div className="field-row">
          <label>Years of experience</label>
          <input
            type="number"
            step="0.1"
            value={resume.yearsOfExperience ?? ""}
            onChange={(e) => update("yearsOfExperience", e.target.value === "" ? null : parseFloat(e.target.value))}
          />
        </div>
        <div className="field-row">
          <label>Seniority tier</label>
          <select
            value={resume.seniorityTier}
            onChange={(e) => update("seniorityTier", e.target.value as SeniorityTier)}
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              color: "var(--text)",
              padding: "8px 10px",
              fontSize: 14,
            }}
          >
            {SENIORITY_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <h3>Skills / Technologies ({resume.skills.length})</h3>
        <TagList items={resume.skills} onChange={(items) => update("skills", items)} placeholder="Add a skill…" />

        <h3>Companies</h3>
        <TagList items={resume.companies} onChange={(items) => update("companies", items)} placeholder="Add a company…" />

        <h3>Education</h3>
        <TagList items={resume.education} onChange={(items) => update("education", items)} placeholder="Add a line…" />
      </div>

      <div className="card">
        <h2>
          Achievements ({resume.achievements.length}){" "}
          <span className="hint" style={{ fontWeight: 400 }}>
            — powers the "Resume Defense" round
          </span>
        </h2>
        {resume.achievements.map((a) => (
          <div className="achievement-row" key={a.id}>
            <textarea
              value={a.raw}
              onChange={(e) => updateAchievement(a.id, { raw: e.target.value })}
              placeholder="e.g. Reduced checkout latency by 30% by introducing a Redis cache layer…"
            />
            <div className="row-meta">
              <label>
                <input
                  type="checkbox"
                  checked={a.hasMetric}
                  onChange={(e) => updateAchievement(a.id, { hasMetric: e.target.checked })}
                />{" "}
                Has a metric/number
              </label>
              <span className="badge">{a.techMentioned.join(", ") || "no tech detected"}</span>
              <button className="ghost" onClick={() => removeAchievement(a.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
        <button className="secondary" onClick={addAchievement}>
          + Add achievement
        </button>
      </div>

      <div className="card">
        <h2>
          Projects ({resume.projects.length}){" "}
          <span className="hint" style={{ fontWeight: 400 }}>
            — powers "Project Architecture" and "Scaling Scenarios"
          </span>
        </h2>
        {resume.projects.map((p) => (
          <div className="project-row" key={p.id}>
            <div className="field-row" style={{ gridTemplateColumns: "80px 1fr" }}>
              <label>Name</label>
              <input type="text" value={p.name} onChange={(e) => updateProject(p.id, { name: e.target.value })} />
            </div>
            <textarea
              value={p.description}
              onChange={(e) => updateProject(p.id, { description: e.target.value })}
              placeholder="What does this project do?"
            />
            <div style={{ marginTop: 8 }}>
              <TagList
                items={p.techStack}
                onChange={(items) => updateProject(p.id, { techStack: items })}
                placeholder="Add a technology…"
              />
            </div>
            <div className="row-meta">
              <button className="ghost" onClick={() => removeProject(p.id)}>
                Remove project
              </button>
            </div>
          </div>
        ))}
        <button className="secondary" onClick={addProject}>
          + Add project
        </button>
      </div>

      <div className="actions-row">
        <button className="primary" onClick={() => onConfirm(resume)}>
          Looks good — generate my questions
        </button>
        <button className="secondary" onClick={onStartOver}>
          Start over with a different resume
        </button>
      </div>
    </div>
  );
}
