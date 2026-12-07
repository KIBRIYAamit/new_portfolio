"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface AgentLink {
  label: string;
  href: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: AgentLink[];
}

const QUICK_PROMPTS = [
  "Tell me about his projects",
  "What is his tech stack?",
  "Show his certificate",
  "How to contact him?",
];

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Kibriya's personal portfolio assistant. Ask me about his projects, tech stack, Programming Hero certificate, or availability!",
};

function renderInlineSegments(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300 break-all"
        >
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function renderFormattedText(text: string) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={blockIdx}
              className="rounded-lg bg-[#020814] border border-primary/20 p-3 font-mono text-[11.5px] text-cyan-300 overflow-x-auto leading-relaxed"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = block.split("\n");
        return (
          <div key={blockIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) {
                return <div key={lineIdx} className="h-1" />;
              }

              const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ");
              if (isBullet) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-0.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/80 shrink-0" />
                    <span className="flex-1">{renderInlineSegments(trimmed.slice(2))}</span>
                  </div>
                );
              }

              return (
                <p key={lineIdx} className="leading-relaxed">
                  {renderInlineSegments(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function PersonalAgent() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const idCounterRef = useRef(0);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    idCounterRef.current += 1;
    const userMsg: Message = {
      id: `user-${idCounterRef.current}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        idCounterRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${idCounterRef.current}`,
            role: "assistant",
            content: errData.error || "Sorry, I couldn't process that right now.",
          },
        ]);
        return;
      }

      idCounterRef.current += 1;
      const botId = `bot-${idCounterRef.current}`;
      setMessages((prev) => [...prev, { id: botId, role: "assistant", content: "" }]);

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
      }

      const finalText = fullText.trim()
        ? fullText
        : "I couldn't reach the AI model right now, please try asking again.";

      // Reveal word-by-word smoothly for terminal readability
      const tokens = finalText.split(/(\s+)/);
      let revealed = "";
      for (let i = 0; i < tokens.length; i++) {
        revealed += tokens[i];
        const snapshot = revealed;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, content: snapshot } : m))
        );
        if (tokens[i].trim()) {
          await new Promise((resolve) => setTimeout(resolve, 28));
        }
      }
    } catch {
      idCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${idCounterRef.current}`,
          role: "assistant",
          content: "Connection error. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="w-[calc(100vw-2rem)] sm:w-[390px] h-[510px] max-h-[75vh] glass-card rounded-2xl border border-primary/25 shadow-2xl flex flex-col overflow-hidden bg-background/95 dark:bg-[#061126]/95 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-primary/15 flex items-center justify-between bg-surface-container-lowest/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/30 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface leading-tight">
                    Kibriya Amit
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-500 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([INITIAL_MESSAGE])}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="w-8 h-8 rounded-full hover:bg-primary/10 text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Close assistant"
                  aria-label="Close assistant"
                  className="w-8 h-8 rounded-full hover:bg-primary/10 text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4 text-sm"
            >
              {messages.map((msg, idx) => {
                const isLatestStreaming =
                  loading && msg.role === "assistant" && idx === messages.length - 1;
                return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  {msg.role === "user" ? (
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-primary text-on-primary shadow-sm leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="group/msg w-full rounded-xl overflow-hidden bg-[#020814] border border-emerald-500/25 hover:border-emerald-400/45 transition-colors shadow-lg">
                      <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[#061126] border-b border-emerald-500/15">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-400/80" />
                            <span className="w-2 h-2 rounded-full bg-amber-400/80" />
                            <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-emerald-400">
                            kibriya@amit:~$
                          </span>
                        </div>

                        {msg.content ? (
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.content)}
                            title="Copy response"
                            aria-label="Copy response"
                            className="opacity-0 group-hover/msg:opacity-100 transition-opacity text-on-surface-variant hover:text-emerald-400 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {copiedId === msg.id ? "check" : "content_copy"}
                            </span>
                          </button>
                        ) : null}
                      </div>

                      <div className="font-mono text-[13.5px] leading-[1.7] text-slate-100 p-4 space-y-2.5">
                        {renderFormattedText(msg.content)}
                        {isLatestStreaming ? (
                          <span className="inline-block w-2 h-4 ml-1 align-middle bg-emerald-400 animate-pulse" />
                        ) : null}
                      </div>
                    </div>
                  )}

                  {msg.links && msg.links.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.links.map((link) => {
                        const isExternal =
                          link.href.startsWith("http") || link.href.startsWith("mailto:");
                        if (isExternal) {
                          return (
                            <a
                              key={link.label}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 transition-colors"
                            >
                              {link.label}
                              <span className="material-symbols-outlined text-[13px]">
                                open_in_new
                              </span>
                            </a>
                          );
                        }
                        return (
                          <Link
                            key={link.label}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 transition-colors"
                          >
                            {link.label}
                            <span className="material-symbols-outlined text-[13px]">
                              arrow_forward
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </motion.div>
                );
              })}

              {loading ? (
                <div className="flex items-start">
                  <div className="bg-surface-container-high/70 border border-primary/15 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-on-surface-variant flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Quick Prompts */}
            {messages.length <= 2 ? (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-surface-container/80 hover:bg-primary/15 border border-primary/15 hover:border-primary/40 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-primary/15 bg-surface-container-lowest/60 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, resume..."
                maxLength={500}
                className="flex-1 bg-surface-container/60 border border-primary/15 rounded-full px-4 py-2 text-xs sm:text-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close personal AI assistant" : "Open personal AI assistant"}
        className="group relative w-14 h-14 rounded-full bg-primary text-on-primary shadow-[0_0_25px_rgba(155,202,255,0.45)] hover:shadow-[0_0_32px_rgba(155,202,255,0.7)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
      >
        <span className="material-symbols-outlined text-[26px]">
          {open ? "close" : "smart_toy"}
        </span>
      </button>
    </div>
  );
}
