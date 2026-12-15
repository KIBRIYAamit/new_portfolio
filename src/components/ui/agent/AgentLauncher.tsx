"use client";

import { motion, useReducedMotion } from "framer-motion";

interface AgentLauncherProps {
  open: boolean;
  onToggle: () => void;
}

export function AgentLauncher({ open, onToggle }: AgentLauncherProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative group flex items-center justify-end">
      {/* Hover Tooltip (Desktop) */}
      {!open ? (
        <span
          role="tooltip"
          className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 mr-3 px-3 py-1.5 rounded-full text-xs font-medium bg-[#061126]/95 text-on-surface border border-primary/25 shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          Chat with my AI representative
        </span>
      ) : null}

      <motion.button
        type="button"
        onClick={onToggle}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
        aria-label={open ? "Close AI representative" : "Chat with my AI representative"}
        aria-expanded={open}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-primary to-cyan-400 text-slate-950 shadow-[0_8px_30px_rgba(155,202,255,0.35)] hover:shadow-[0_10px_36px_rgba(155,202,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-shadow duration-200 flex items-center justify-center cursor-pointer"
      >
        {/* Subtle ambient ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full bg-primary/20 blur-md opacity-60 group-hover:opacity-95 transition-opacity"
        />
        <span className="relative z-10 material-symbols-outlined text-[26px] transition-transform duration-200">
          {open ? "close" : "smart_toy"}
        </span>
      </motion.button>
    </div>
  );
}
