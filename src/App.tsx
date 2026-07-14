import { useState } from "react";
import { UploadScreen } from "./components/UploadScreen";
import { ExtractedDataConfirm } from "./components/ExtractedDataConfirm";
import { RoundTierSelector } from "./components/RoundTierSelector";
import { PracticeFlow } from "./components/PracticeFlow";
import { Dashboard } from "./components/Dashboard";
import { loadResume, saveResume, clearResume } from "./lib/storage";
import type { ResumeData, RoundId, Tier } from "./types";

type View = "upload" | "confirm" | "home" | "practice" | "dashboard";

export default function App() {
  const [resume, setResume] = useState<ResumeData | null>(() => loadResume());
  const [pendingResume, setPendingResume] = useState<ResumeData | null>(null);
  const [view, setView] = useState<View>(() => (loadResume() ? "home" : "upload"));
  const [round, setRound] = useState<RoundId | null>(null);
  const [tier, setTier] = useState<Tier>("mid");

  const handleParsed = (r: ResumeData) => {
    setPendingResume(r);
    setView("confirm");
  };

  const handleConfirm = (r: ResumeData) => {
    saveResume(r);
    setResume(r);
    setPendingResume(null);
    setView("home");
  };

  const handleStartOver = () => {
    setPendingResume(null);
    setView("upload");
  };

  const handleReupload = () => {
    clearResume();
    setResume(null);
    setView("upload");
  };

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <h1>selfdrill</h1>
          <span className="tag">resume-driven interview prep engine</span>
        </div>
        <div className="nav">
          <button className={view === "home" || view === "practice" ? "active" : ""} onClick={() => setView("home")}>
            Practice
          </button>
          <button className={view === "dashboard" ? "active" : ""} onClick={() => setView("dashboard")}>
            Dashboard
          </button>
          {resume && (
            <button onClick={handleReupload} title="Upload a different resume">
              Re-upload resume
            </button>
          )}
        </div>
      </div>

      {view === "upload" && <UploadScreen onParsed={handleParsed} />}

      {view === "confirm" && pendingResume && (
        <ExtractedDataConfirm initial={pendingResume} onConfirm={handleConfirm} onStartOver={handleStartOver} />
      )}

      {view === "home" && (
        <>
          <RoundTierSelector
            round={round}
            tier={tier}
            onRoundChange={setRound}
            onTierChange={setTier}
            hasResume={!!resume}
          />
          <div className="actions-row">
            <button className="primary" disabled={!round} onClick={() => setView("practice")}>
              Start practice
            </button>
          </div>
        </>
      )}

      {view === "practice" && round && (
        <PracticeFlow resume={resume} round={round} tier={tier} onExit={() => setView("home")} />
      )}

      {view === "dashboard" && <Dashboard />}
    </div>
  );
}
