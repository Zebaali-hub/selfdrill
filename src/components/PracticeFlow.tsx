import { useEffect, useMemo, useRef, useState } from "react";
import { getQuestionsForRound, roundMeta } from "../engine/engine";
import { appendSessionLog } from "../lib/storage";
import type { Question, RoundId, Tier, ResumeData, Rating } from "../types";

interface Props {
  resume: ResumeData | null;
  round: RoundId;
  tier: Tier;
  onExit: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PracticeFlow({ resume, round, tier, onExit }: Props) {
  const questions = useMemo<Question[]>(() => getQuestionsForRound(resume, round, tier), [resume, round, tier]);
  const meta = roundMeta(round);

  const [index, setIndex] = useState(0);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const startRef = useRef<number>(Date.now());

  const current = questions[index];

  useEffect(() => {
    setShowFollowUp(false);
    setShowNotes(false);
    setElapsed(0);
    startRef.current = Date.now();
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, round, tier]);

  if (questions.length === 0) {
    return (
      <div className="card empty-state">
        <p>
          No questions generated for <strong>{meta?.label}</strong> at this tier — this round is resume-driven and
          your resume didn't have enough signal for it (e.g. no achievements with a listed tech, or no projects with
          a 3+ item tech stack). Try a different round, or go back and add more detail to your resume data.
        </p>
        <button className="secondary" onClick={onExit}>
          Back
        </button>
      </div>
    );
  }

  const rate = (rating: Rating) => {
    appendSessionLog({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
      round,
      tier,
      questionId: current.id,
      questionPrompt: current.prompt,
      rating,
      timeTakenSec: elapsed,
    });
    setCompletedCount((c) => c + 1);
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else {
      setIndex(0);
    }
  };

  return (
    <div className="card">
      <div className="practice-header">
        <span>
          {meta?.label} · {tier} · Question {index + 1} / {questions.length} · {completedCount} rated this session
        </span>
        <span className="timer">{formatTime(elapsed)}</span>
      </div>

      <div className="question-prompt">{current.prompt}</div>

      <div className="tag-list" style={{ marginBottom: 14 }}>
        {current.tags.slice(0, 6).map((t) => (
          <span className="tag-chip" key={t}>
            {t}
          </span>
        ))}
      </div>

      <div className="actions-row">
        {current.followUp && (
          <button className="secondary" onClick={() => setShowFollowUp((v) => !v)}>
            {showFollowUp ? "Hide follow-up" : "Show follow-up"}
          </button>
        )}
        {current.answerNotes && (
          <button className="secondary" onClick={() => setShowNotes((v) => !v)}>
            {showNotes ? "Hide answer notes" : "Reveal answer notes"}
          </button>
        )}
        <button className="ghost" onClick={onExit}>
          Exit to menu
        </button>
      </div>

      {showFollowUp && current.followUp && <div className="reveal-box">↳ Follow-up: {current.followUp}</div>}
      {showNotes && current.answerNotes && <div className="reveal-box">{current.answerNotes}</div>}

      <div className="rating-row">
        <button className="rating-btn nailed" onClick={() => rate("nailed-it")}>
          ✓ Nailed it
        </button>
        <button className="rating-btn shaky" onClick={() => rate("shaky")}>
          ~ Shaky
        </button>
        <button className="rating-btn revisit" onClick={() => rate("revisit")}>
          ↻ Need to revisit
        </button>
      </div>
    </div>
  );
}
