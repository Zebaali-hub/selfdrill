import { useMemo } from "react";
import { loadSessionLog } from "../lib/storage";
import { roundMeta } from "../engine/engine";
import type { SessionLogEntry } from "../types";

function isThisWeek(dateIso: string): boolean {
  const d = new Date(dateIso);
  const now = new Date();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  return now.getTime() - d.getTime() < weekMs;
}

export function Dashboard() {
  const log = useMemo<SessionLogEntry[]>(() => loadSessionLog(), []);

  const thisWeek = log.filter((e) => isThisWeek(e.date));
  const nailedCount = log.filter((e) => e.rating === "nailed-it").length;
  const shakyCount = log.filter((e) => e.rating === "shaky").length;
  const revisitCount = log.filter((e) => e.rating === "revisit").length;

  const byRound: Record<string, number> = {};
  for (const e of log) byRound[e.round] = (byRound[e.round] ?? 0) + 1;

  const revisitQueue = log
    .filter((e) => e.rating === "revisit")
    .slice(-15)
    .reverse();

  if (log.length === 0) {
    return (
      <div className="card empty-state">
        <p>No practice sessions logged yet. Answer a few questions and your activity will show up here.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>This week</h2>
        <div className="stat-grid">
          <div className="stat-box">
            <div className="num">{thisWeek.length}</div>
            <div className="label">Questions this week</div>
          </div>
          <div className="stat-box">
            <div className="num">{nailedCount}</div>
            <div className="label">Nailed it (all time)</div>
          </div>
          <div className="stat-box">
            <div className="num">{shakyCount}</div>
            <div className="label">Shaky (all time)</div>
          </div>
          <div className="stat-box">
            <div className="num">{revisitCount}</div>
            <div className="label">Needs revisit (all time)</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Breakdown by round</h2>
        {Object.entries(byRound).map(([round, count]) => (
          <div key={round} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
              <span>{roundMeta(round as any)?.label ?? round}</span>
              <span className="hint">{count}</span>
            </div>
            <div style={{ background: "var(--bg-elevated)", borderRadius: 6, height: 6 }}>
              <div
                style={{
                  width: `${Math.min(100, (count / log.length) * 100)}%`,
                  background: "var(--accent)",
                  height: 6,
                  borderRadius: 6,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Needs-revisit queue</h2>
        {revisitQueue.length === 0 ? (
          <p className="hint">Nothing flagged for revisit — nice.</p>
        ) : (
          <table className="log-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Round</th>
                <th>Question</th>
              </tr>
            </thead>
            <tbody>
              {revisitQueue.map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.date).toLocaleDateString()}</td>
                  <td>{roundMeta(e.round)?.label ?? e.round}</td>
                  <td style={{ maxWidth: 420 }}>{e.questionPrompt.slice(0, 110)}…</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Full session log</h2>
        <table className="log-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Round</th>
              <th>Tier</th>
              <th>Rating</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {log
              .slice()
              .reverse()
              .slice(0, 30)
              .map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.date).toLocaleString()}</td>
                  <td>{roundMeta(e.round)?.label ?? e.round}</td>
                  <td>{e.tier}</td>
                  <td>
                    <span className={`rating-pill ${e.rating}`}>{e.rating}</span>
                  </td>
                  <td>{e.timeTakenSec ? `${e.timeTakenSec}s` : "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
