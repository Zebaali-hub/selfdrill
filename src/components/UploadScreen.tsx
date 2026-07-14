import { useState, useCallback } from "react";
import { extractTextFromPdf } from "../parser/pdfExtract";
import { parseResume } from "../parser/index";
import type { ResumeData } from "../types";

interface Props {
  onParsed: (resume: ResumeData) => void;
}

export function UploadScreen({ onParsed }: Props) {
  const [pastedText, setPastedText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setBusy(true);
      setFileName(file.name);
      try {
        if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
          const text = await extractTextFromPdf(file);
          if (!text.trim()) {
            setError("Couldn't extract text from that PDF — it may be a scanned image. Try pasting the text instead.");
            setBusy(false);
            return;
          }
          const resume = parseResume(text);
          onParsed(resume);
        } else {
          const text = await file.text();
          const resume = parseResume(text);
          onParsed(resume);
        }
      } catch (e) {
        setError(`Couldn't parse that file: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        setBusy(false);
      }
    },
    [onParsed]
  );

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handlePasteSubmit = () => {
    if (!pastedText.trim()) return;
    setBusy(true);
    try {
      const resume = parseResume(pastedText);
      onParsed(resume);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="card">
        <h2>Upload your resume</h2>
        <p className="hint">
          Runs entirely in your browser — nothing is uploaded anywhere. Drop a PDF, or paste the raw text below.
          You'll get a chance to review and correct what selfdrill extracted before any questions are generated.
        </p>

        <div
          className="dropzone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => document.getElementById("resume-file-input")?.click()}
        >
          <input
            id="resume-file-input"
            type="file"
            accept=".pdf,.txt"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {busy ? "Parsing…" : fileName ? `Selected: ${fileName} — click to choose a different file` : "Drop a PDF here, or click to browse"}
        </div>

        {error && <p style={{ color: "var(--bad)", fontSize: 13 }}>{error}</p>}
      </div>

      <div className="card">
        <h3>Or paste resume text</h3>
        <textarea
          value={pastedText}
          onChange={(e) => setPastedText(e.target.value)}
          placeholder="Paste your resume text here…"
        />
        <div className="actions-row">
          <button className="primary" disabled={busy || !pastedText.trim()} onClick={handlePasteSubmit}>
            Parse pasted text
          </button>
        </div>
      </div>
    </div>
  );
}
