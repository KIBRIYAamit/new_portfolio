"use client";

import { useState } from "react";

interface AgentHeaderProps {
  isGenerating: boolean;
  expanded: boolean;
  hasMessages: boolean;
  onToggleExpand: () => void;
  onReset: () => void;
  onClose: () => void;
}

export function AgentHeader({
  isGenerating,
  expanded,
  hasMessages,
  onToggleExpand,
  onReset,
  onClose,
}: AgentHeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleResetClick = () => {
    if (!hasMessages) return;
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    setConfirmReset(false);
    onReset();
  };

  return (
    <header className="px-4 py-3 border-b border-primary/15 bg-[#040c1b]/95 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-9 h-9 rounded-xl bg-primary/10 border border-primary/30 text-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          <span
            aria-hidden="true"
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#040c1b] ${
              isGenerating ? "bg-cyan-400 animate-pulse" : "bg-emerald-400"
            }`}
          />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-on-surface leading-tight truncate">
            Kibriya Amit
          </h2>
          <p className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
            <span>{isGenerating ? "Responding..." : "AI Representative"}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {hasMessages ? (
          <button
            type="button"
            onClick={handleResetClick}
            title={confirmReset ? "Click again to confirm reset" : "New conversation"}
            aria-label={confirmReset ? "Confirm new conversation" : "Start new conversation"}
            className={`h-8 px-2 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              confirmReset
                ? "bg-amber-500/15 text-amber-300 border border-amber-400/30"
                : "text-on-surface-variant hover:text-primary hover:bg-primary/10"
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">
              {confirmReset ? "check" : "add_comment"}
            </span>
            {confirmReset ? <span>Reset?</span> : null}
          </button>
        ) : null}

        <button
          type="button"
          onClick={onToggleExpand}
          title={expanded ? "Collapse panel" : "Expand panel"}
          aria-label={expanded ? "Collapse chat panel" : "Expand chat panel"}
          className="hidden sm:flex w-8 h-8 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[18px]">
            {expanded ? "close_fullscreen" : "open_in_full"}
          </span>
        </button>

        <button
          type="button"
          onClick={onClose}
          title="Close assistant"
          aria-label="Close AI representative"
          className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </header>
  );
}
