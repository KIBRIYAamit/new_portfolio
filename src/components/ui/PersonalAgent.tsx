"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ProjectItem } from "@/data/projects";
import { AgentLauncher } from "@/components/ui/agent/AgentLauncher";
import { AgentHeader } from "@/components/ui/agent/AgentHeader";
import { WelcomeScreen } from "@/components/ui/agent/WelcomeScreen";
import { MarkdownRenderer } from "@/components/ui/agent/MarkdownRenderer";
import { AgentProjectCards } from "@/components/ui/agent/AgentProjectCards";
import { RecruiterAssistantView } from "@/components/ui/agent/RecruiterAssistantView";
import { MessageComposer } from "@/components/ui/agent/MessageComposer";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  failedPrompt?: string;
  showContactForm?: boolean;
}

export function PersonalAgent({ projects = [] }: { projects?: ProjectItem[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showRecruiterInput, setShowRecruiterInput] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [requestPhase, setRequestPhase] = useState<"idle" | "connecting" | "streaming">("idle");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");

  const listRef = useRef<HTMLDivElement | null>(null);
  const idCounterRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const isGenerating = requestPhase !== "idle";

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom < 90;
  };

  useEffect(() => {
    if (!open || !shouldAutoScrollRef.current) return;
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, open, requestPhase, showRecruiterInput, prefersReducedMotion]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const getMatchedProjects = useCallback(
    (text: string): ProjectItem[] => {
      if (!text || projects.length === 0) return [];
      const lower = text.toLowerCase();
      return projects
        .filter(
          (p) =>
            lower.includes(p.shortTitle.toLowerCase()) ||
            lower.includes(p.slug.toLowerCase()) ||
            (p.github && lower.includes(p.github.toLowerCase()))
        )
        .slice(0, 3);
    },
    [projects]
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleInlineContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactSending(true);
    setContactError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          subject: "Sent via Kibriya Amit AI Representative",
          message: contactForm.message.trim(),
        }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setContactError(data.error || "Failed to send message.");
        return;
      }
      setContactSent(true);
      setContactForm({ name: "", email: "", message: "" });
    } catch {
      setContactError("Network error. Please try again.");
    } finally {
      setContactSending(false);
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setRequestPhase("idle");
  };

  const sendMessage = async (textToSend: string, priorHistoryOverride?: Message[]) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isGenerating) return;

    setShowRecruiterInput(false);
    shouldAutoScrollRef.current = true;

    const baseMessages = priorHistoryOverride ?? messages;

    idCounterRef.current += 1;
    const userMsg: Message = {
      id: `user-${idCounterRef.current}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...baseMessages, userMsg];
    setMessages(nextMessages);
    setInput("");

    if (/\b(hire|send.*message|message him|contact form)\b/i.test(trimmed)) {
      setContactSent(false);
      setContactError("");
      idCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${idCounterRef.current}`,
          role: "assistant",
          content:
            "Sure! Fill out this quick form and your message will be delivered directly to **Kibriya Amit**'s inbox:",
          showContactForm: true,
        },
      ]);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setRequestPhase("connecting");

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: baseMessages.slice(-6).map((m) => ({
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
            content: errData.error || "Unable to complete that request right now.",
            failedPrompt: trimmed,
          },
        ]);
        return;
      }

      idCounterRef.current += 1;
      const botId = `bot-${idCounterRef.current}`;
      setMessages((prev) => [...prev, { id: botId, role: "assistant", content: "" }]);
      setRequestPhase("streaming");

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const snapshot = accumulated;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, content: snapshot } : m))
        );
      }

      if (!accumulated.trim()) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  content: "No response received. Please try again.",
                  failedPrompt: trimmed,
                }
              : m
          )
        );
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        return;
      }
      idCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${idCounterRef.current}`,
          role: "assistant",
          content: "Connection error while contacting the AI representative.",
          failedPrompt: trimmed,
        },
      ]);
    } finally {
      abortControllerRef.current = null;
      setRequestPhase("idle");
    }
  };

  const handleRegenerate = (assistantIndex: number) => {
    if (isGenerating) return;
    const prevUser = [...messages.slice(0, assistantIndex)]
      .reverse()
      .find((m) => m.role === "user");
    if (!prevUser) return;

    const prior = messages.slice(0, assistantIndex - 1);
    void sendMessage(prevUser.content, prior);
  };

  const handleReset = () => {
    handleStop();
    setMessages([]);
    setShowRecruiterInput(false);
    setContactSent(false);
    setContactError("");
  };

  return (
    <div
      className={`fixed z-50 flex flex-col items-end gap-3 ${
        open
          ? "inset-0 sm:inset-auto sm:bottom-6 sm:right-6"
          : "bottom-5 right-5 sm:bottom-6 sm:right-6"
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Kibriya Amit AI Representative"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`w-full h-full sm:h-[600px] sm:max-h-[calc(100vh-7rem)] bg-[#050C1A]/95 backdrop-blur-2xl sm:rounded-2xl border border-primary/20 shadow-[0_24px_70px_-15px_rgba(2,132,199,0.28)] flex flex-col overflow-hidden transition-[width] duration-200 ${
              expanded ? "sm:w-[560px] sm:h-[660px]" : "sm:w-[420px]"
            }`}
          >
            <AgentHeader
              isGenerating={isGenerating}
              expanded={expanded}
              hasMessages={messages.length > 0}
              onToggleExpand={() => setExpanded((prev) => !prev)}
              onReset={handleReset}
              onClose={() => setOpen(false)}
            />

            {/* Scrollable Conversation Area */}
            <div
              ref={listRef}
              onScroll={handleScroll}
              data-lenis-prevent
              aria-live="polite"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4"
            >
              {messages.length === 0 && !showRecruiterInput ? (
                <WelcomeScreen
                  onSelectPrompt={(prompt) => void sendMessage(prompt)}
                  onOpenRecruiter={() => setShowRecruiterInput(true)}
                />
              ) : null}

              {messages.map((msg, idx) => {
                const isLatestAssistant =
                  msg.role === "assistant" && idx === messages.length - 1;
                const isStreamingThis = isLatestAssistant && requestPhase === "streaming";
                const matchedProjects =
                  msg.role === "assistant" && !isStreamingThis
                    ? getMatchedProjects(msg.content)
                    : [];

                return (
                  <motion.div
                    key={msg.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-primary/15 border border-primary/30 text-on-surface text-[13.5px] leading-relaxed">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="group/msg w-full space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-primary/15 border border-primary/30 text-primary flex items-center justify-center">
                              <span className="material-symbols-outlined text-[13px]">
                                auto_awesome
                              </span>
                            </span>
                            <span className="text-[11px] font-semibold tracking-wide text-on-surface/90">
                              Kibriya Amit
                            </span>
                          </div>

                          {!isStreamingThis && msg.content ? (
                            <div className="flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 focus-within:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => void handleCopy(msg.id, msg.content)}
                                title="Copy response"
                                aria-label="Copy response"
                                className="p-1 rounded text-on-surface-variant hover:text-primary cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  {copiedId === msg.id ? "check" : "content_copy"}
                                </span>
                              </button>
                              {isLatestAssistant && !msg.showContactForm ? (
                                <button
                                  type="button"
                                  onClick={() => handleRegenerate(idx)}
                                  title="Regenerate response"
                                  aria-label="Regenerate response"
                                  className="p-1 rounded text-on-surface-variant hover:text-primary cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[14px]">
                                    refresh
                                  </span>
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </div>

                        <div className="pl-7">
                          <MarkdownRenderer content={msg.content} />
                          {isStreamingThis ? (
                            <span
                              aria-hidden="true"
                              className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse"
                            />
                          ) : null}

                          {msg.failedPrompt ? (
                            <button
                              type="button"
                              onClick={() => {
                                const prior = messages.slice(0, idx - 1);
                                void sendMessage(msg.failedPrompt!, prior);
                              }}
                              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/10 border border-red-400/30 text-red-300 text-xs font-medium hover:bg-red-500/20 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[14px]">
                                refresh
                              </span>
                              Retry
                            </button>
                          ) : null}

                          {/* Inline Contact Form */}
                          {msg.showContactForm ? (
                            <div className="mt-3 rounded-xl bg-[#07142b]/90 border border-primary/20 p-3.5">
                              {contactSent ? (
                                <div className="text-xs text-emerald-300 flex items-center gap-2">
                                  <span className="material-symbols-outlined text-[18px]">
                                    check_circle
                                  </span>
                                  <span>Message delivered to Kibriya Amit&apos;s inbox!</span>
                                </div>
                              ) : (
                                <form onSubmit={handleInlineContactSubmit} className="space-y-2.5">
                                  <input
                                    type="text"
                                    required
                                    placeholder="Your Name"
                                    value={contactForm.name}
                                    onChange={(e) =>
                                      setContactForm((p) => ({ ...p, name: e.target.value }))
                                    }
                                    className="w-full rounded-lg bg-[#040c1b] border border-primary/20 px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                                  />
                                  <input
                                    type="email"
                                    required
                                    placeholder="Your Email"
                                    value={contactForm.email}
                                    onChange={(e) =>
                                      setContactForm((p) => ({ ...p, email: e.target.value }))
                                    }
                                    className="w-full rounded-lg bg-[#040c1b] border border-primary/20 px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                                  />
                                  <textarea
                                    rows={3}
                                    required
                                    placeholder="Your message or project idea..."
                                    value={contactForm.message}
                                    onChange={(e) =>
                                      setContactForm((p) => ({ ...p, message: e.target.value }))
                                    }
                                    className="w-full rounded-lg bg-[#040c1b] border border-primary/20 px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none resize-none"
                                  />
                                  {contactError ? (
                                    <p className="text-[11px] text-red-400">{contactError}</p>
                                  ) : null}
                                  <button
                                    type="submit"
                                    disabled={contactSending}
                                    className="w-full py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {contactSending ? "Sending..." : "Send to Kibriya"}
                                  </button>
                                </form>
                              )}
                            </div>
                          ) : null}

                          {/* Structured Project Cards */}
                          <AgentProjectCards
                            projects={matchedProjects}
                            onNavigate={() => setOpen(false)}
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {showRecruiterInput ? (
                <RecruiterAssistantView
                  onAnalyze={(jdPrompt) => void sendMessage(jdPrompt)}
                  onCancel={() => setShowRecruiterInput(false)}
                />
              ) : null}

              {/* Genuine Activity Indicator (Connecting / Waiting for first byte) */}
              {requestPhase === "connecting" ? (
                <div className="flex items-center gap-2.5 pl-7 text-xs text-primary/90">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span>Analyzing your question...</span>
                </div>
              ) : null}
            </div>

            <MessageComposer
              value={input}
              isGenerating={isGenerating}
              onChange={setInput}
              onSend={() => void sendMessage(input)}
              onStop={handleStop}
            />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Bottom-right Launcher (hidden on mobile when full-screen panel is open) */}
      <div className={open ? "hidden sm:block" : "block"}>
        <AgentLauncher open={open} onToggle={() => setOpen((prev) => !prev)} />
      </div>
    </div>
  );
}
