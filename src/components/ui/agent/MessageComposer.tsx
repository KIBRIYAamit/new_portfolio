"use client";

import { useRef } from "react";

interface MessageComposerProps {
  value: string;
  isGenerating: boolean;
  onChange: (val: string) => void;
  onSend: () => void;
  onStop: () => void;
}

export function MessageComposer({
  value,
  isGenerating,
  onChange,
  onSend,
  onStop,
}: MessageComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && value.trim()) {
        onSend();
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || !value.trim()) return;
    onSend();
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-primary/15 bg-[#040c1b]/95 shrink-0"
    >
      <div className="flex items-end gap-2 rounded-2xl bg-[#07142b] border border-primary/20 focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/30 px-3.5 py-2 transition-all">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={isGenerating}
          maxLength={1000}
          placeholder="Ask about projects, skills, experience..."
          aria-label="Message Kibriya Amit's AI representative"
          className="flex-1 bg-transparent text-xs sm:text-sm text-on-surface placeholder:text-on-surface-variant/70 resize-none max-h-[120px] py-1 focus:outline-none disabled:opacity-60"
        />

        {isGenerating ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop generating"
            title="Stop generating"
            className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-400/35 text-red-400 hover:bg-red-500/25 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <span className="material-symbols-outlined text-[18px]">stop</span>
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Send message"
            title="Send message"
            className="w-9 h-9 rounded-xl bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        )}
      </div>
    </form>
  );
}
