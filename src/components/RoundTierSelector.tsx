import { ROUNDS } from "../engine/engine";
import type { RoundId, Tier } from "../types";

interface Props {
  round: RoundId | null;
  tier: Tier;
  onRoundChange: (r: RoundId) => void;
  onTierChange: (t: Tier) => void;
  hasResume: boolean;
}

const TIERS: Array<{ id: Tier; label: string; desc: string }> = [
  { id: "startup", label: "Startup", desc: "Foundational depth, faster pace." },
  { id: "mid", label: "Mid-size product co.", desc: "Standard depth + one follow-up." },
  { id: "tier1", label: "Tier 1 (Adobe-level)", desc: "Deepest follow-ups, edge cases, tradeoff defense." },
];

export function RoundTierSelector({ round, tier, onRoundChange, onTierChange, hasResume }: Props) {
  return (
    <div className="card">
      <h2>Choose a round</h2>
      <div className="selector-grid">
        {ROUNDS.map((r) => {
          const disabled = r.kind === "dynamic" && !hasResume;
          return (
            <div
              key={r.id}
              className={`selector-card${round === r.id ? " selected" : ""}`}
              style={disabled ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
              onClick={() => !disabled && onRoundChange(r.id)}
            >
              <div className="name">
                {r.label}
                <span className={`badge ${r.kind}`}>{r.kind}</span>
              </div>
              <div className="desc">{r.description}</div>
            </div>
          );
        })}
      </div>

      <h3 style={{ marginTop: 20 }}>Tier</h3>
      <div className="selector-grid">
        {TIERS.map((t) => (
          <div
            key={t.id}
            className={`selector-card${tier === t.id ? " selected" : ""}`}
            onClick={() => onTierChange(t.id)}
          >
            <div className="name">{t.label}</div>
            <div className="desc">{t.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
