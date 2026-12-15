"use client";

import { useState } from "react";

interface RecruiterAssistantViewProps {
  onAnalyze: (jobDescription: string) => void;
  onCancel: () => void;
}

export function RecruiterAssistantView({
  onAnalyze,
  onCancel,
}: RecruiterAssistantViewProps) {
  const [jdText, setJdText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = jdText.trim();
    if (!trimmed) return;
    onAnalyze(
      `Please evaluate Kibriya Amit's portfolio against this job requirement / description and highlight strong matches, relevant projects, and any unverified requirements:\n\n${trimmed}`
    );
  };

  return (
    <div className="rounded-xl bg-[#07142b]/90 border border-primary/25 p-4 space-y-3 my-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/30 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">work</span>
          </span>
          <div>
            <h4 className="text-xs font-bold text-on-surface">Recruiter Assistant</h4>
            <p className="text-[11px] text-on-surface-variant">
              Paste a job description or required tech stack
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close recruiter assistant"
          className="text-on-surface-variant hover:text-primary cursor-pointer p-1"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <textarea
          rows={4}
          required
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="e.g. Junior Full-Stack Developer — React, Next.js, TypeScript, Node.js, MongoDB..."
          className="w-full rounded-lg bg-[#040c1b] border border-primary/20 px-3 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none resize-none"
        />

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!jdText.trim()}
            className="px-4 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 disabled:opacity-40 transition-colors cursor-pointer"
          >
            Analyze Fit
          </button>
        </div>
      </form>
    </div>
  );
}
