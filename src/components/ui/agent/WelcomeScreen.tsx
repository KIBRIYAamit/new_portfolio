"use client";

import { motion, useReducedMotion } from "framer-motion";

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
  onOpenRecruiter: () => void;
}

const SUGGESTED_CARDS = [
  {
    id: "about",
    icon: "person",
    title: "About Me",
    desc: "Learn about my background and development journey.",
    prompt: "Who is Kibriya Amit and what is his background?",
    action: "prompt" as const,
  },
  {
    id: "projects",
    icon: "folder_open",
    title: "Explore Projects",
    desc: "Discover my featured projects and technical work.",
    prompt: "Tell me about Kibriya Amit's featured projects.",
    action: "prompt" as const,
  },
  {
    id: "stack",
    icon: "terminal",
    title: "Tech Stack",
    desc: "Explore the technologies and tools I use.",
    prompt: "What technologies and tools does Kibriya Amit use?",
    action: "prompt" as const,
  },
  {
    id: "recruiter",
    icon: "work",
    title: "Recruiter Assistant",
    desc: "Find out how my experience and projects relate to a job opportunity.",
    prompt: "",
    action: "recruiter" as const,
  },
];

export function WelcomeScreen({
  onSelectPrompt,
  onOpenRecruiter,
}: WelcomeScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex flex-col justify-center min-h-full py-4 space-y-5">
      <div className="space-y-2 text-center px-2">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center shadow-[0_0_24px_rgba(155,202,255,0.18)]">
          <span className="material-symbols-outlined text-[26px]">auto_awesome</span>
        </div>
        <h3 className="font-headline-md text-lg font-bold text-on-surface">
          Meet My AI Representative
        </h3>
        <p className="text-xs sm:text-[13px] text-on-surface-variant leading-relaxed max-w-sm mx-auto">
          Explore my projects, technical skills, experience and development journey. Ask
          questions and discover what I&apos;ve built.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {SUGGESTED_CARDS.map((card) => (
          <motion.button
            key={card.id}
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            onClick={() =>
              card.action === "recruiter"
                ? onOpenRecruiter()
                : onSelectPrompt(card.prompt)
            }
            className="text-left p-3.5 rounded-xl bg-[#07142b]/80 hover:bg-[#0a1b38] border border-primary/15 hover:border-primary/40 transition-colors group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <span className="material-symbols-outlined text-[16px]">{card.icon}</span>
              </span>
              <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">
                {card.title}
              </span>
            </div>
            <p className="text-[11.5px] text-on-surface-variant leading-snug">
              {card.desc}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
