"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProjectItem } from "@/data/projects";

interface AgentProjectCardsProps {
  projects: ProjectItem[];
  onNavigate?: () => void;
}

export function AgentProjectCards({
  projects,
  onNavigate,
}: AgentProjectCardsProps) {
  if (projects.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-primary/15 space-y-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
        Referenced Projects
      </p>

      <div className="space-y-2.5">
        {projects.map((proj) => (
          <div
            key={proj.slug}
            className="rounded-xl bg-[#07142b]/85 border border-primary/20 hover:border-primary/40 transition-colors p-3 space-y-2.5"
          >
            <div className="flex items-start gap-3">
              {proj.image ? (
                <div className="w-16 h-12 relative rounded-lg overflow-hidden shrink-0 bg-surface-dim border border-primary/15">
                  <Image
                    src={proj.image}
                    alt={proj.shortTitle}
                    fill
                    unoptimized={
                      proj.image.startsWith("http") || proj.image.startsWith("/api/")
                    }
                    className="object-cover object-top"
                  />
                </div>
              ) : null}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-on-surface truncate">
                    {proj.shortTitle}
                  </h4>
                  {proj.status ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-400/25 shrink-0">
                      {proj.status}
                    </span>
                  ) : null}
                </div>
                <p className="text-[11px] text-on-surface-variant line-clamp-2 mt-0.5 leading-snug">
                  {proj.tagline || proj.desc}
                </p>
              </div>
            </div>

            {/* Tech Tags */}
            {proj.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {proj.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/15 text-primary text-[10px] font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            {/* Key Highlights */}
            {proj.highlights && proj.highlights.length > 0 ? (
              <ul className="space-y-1 text-[11px] text-on-surface-variant/90">
                {proj.highlights.slice(0, 2).map((h) => (
                  <li key={h.title} className="flex items-start gap-1.5">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-primary shrink-0" />
                    <span className="line-clamp-1">
                      <strong className="text-on-surface font-medium">{h.title}:</strong>{" "}
                      {h.description}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {/* Action Links */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <Link
                href={`/projects/${proj.slug}`}
                onClick={onNavigate}
                className="px-2.5 py-1 rounded-lg bg-primary text-on-primary text-[11px] font-semibold hover:bg-primary/90 transition-colors"
              >
                Case Study
              </Link>
              <a
                href={proj.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/25 text-primary text-[11px] font-semibold hover:bg-primary/20 transition-colors"
              >
                <span>Live Demo</span>
                <span className="material-symbols-outlined text-[12px]">open_in_new</span>
              </a>
              <a
                href={proj.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-high/60 border border-outline-variant/40 text-on-surface text-[11px] font-semibold hover:border-primary/40 transition-colors"
              >
                <span>{proj.githubBackend ? "Frontend" : "GitHub"}</span>
                <span className="material-symbols-outlined text-[12px]">code</span>
              </a>
              {proj.githubBackend ? (
                <a
                  href={proj.githubBackend}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-high/60 border border-outline-variant/40 text-on-surface text-[11px] font-semibold hover:border-primary/40 transition-colors"
                >
                  <span>Backend</span>
                  <span className="material-symbols-outlined text-[12px]">dns</span>
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
