"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { ProjectItem } from "@/data/projects";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { Spotlight } from "@/components/ui/Spotlight";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { PersonalAgent } from "@/components/ui/PersonalAgent";
import { Footer } from "@/components/sections/Footer";

function subscribeToDarkClass(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getDarkSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerDarkSnapshot() {
  return true;
}

const tagColorClasses = [
  "bg-sky-500/10 border-sky-500/30 text-sky-600 dark:text-sky-300",
  "bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-300",
  "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-300",
  "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300",
  "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300",
];

const highlightColorClasses = [
  {
    iconBox: "bg-sky-500/10 border-sky-500/25 text-sky-600 dark:text-sky-400",
    hoverBorder: "hover:border-sky-400/45",
  },
  {
    iconBox: "bg-violet-500/10 border-violet-500/25 text-violet-600 dark:text-violet-400",
    hoverBorder: "hover:border-violet-400/45",
  },
  {
    iconBox: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
    hoverBorder: "hover:border-emerald-400/45",
  },
  {
    iconBox: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
    hoverBorder: "hover:border-amber-400/45",
  },
];

interface ProjectDetailViewProps {
  project: ProjectItem;
  projectIndex: number;
  totalProjects: number;
  prevProject: ProjectItem | null;
  nextProject: ProjectItem | null;
}

export function ProjectDetailView({
  project,
  projectIndex,
  totalProjects,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const darkMode = useSyncExternalStore(
    subscribeToDarkClass,
    getDarkSnapshot,
    getServerDarkSnapshot
  );

  const toggleTheme = () => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
    }
  };

  const formattedIndex = String(projectIndex + 1).padStart(2, "0");
  const formattedTotal = String(totalProjects).padStart(2, "0");

  return (
    <SmoothScroll>
      <CustomCursor />
      <Spotlight />

      {/* Top Floating Navigation */}
      <header className="fixed top-6 w-full z-50 px-margin-mobile md:px-margin-desktop">
        <div className="max-w-container-max mx-auto flex justify-between items-center h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex items-center justify-center h-7 transition-all duration-300 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] group-hover:drop-shadow-[0_0_20px_rgba(59,130,246,0.85)] group-hover:scale-105">
              <Image
                src="/logo.jpg"
                alt="Kibriya Amit Logo"
                width={80}
                height={80}
                priority
                className="object-contain h-full w-auto"
              />
            </div>
            <span className="text-lg font-bold font-headline-md text-on-surface group-hover:text-primary transition-colors hidden sm:inline-block">
              Kibriya Amit
            </span>
          </Link>

          {/* Center Pill */}
          <nav className="bg-background/65 dark:bg-surface-container-lowest/70 backdrop-blur-xl border border-primary/15 rounded-full px-3 sm:px-4 py-1.5 flex items-center gap-2 shadow-2xl">
            <Link
              href="/#projects"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs md:text-sm font-semibold text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Projects</span>
            </Link>
            <span className="text-outline-variant/60 text-xs">/</span>
            <span className="px-2 py-1 text-xs md:text-sm font-semibold text-primary truncate max-w-[140px] sm:max-w-[240px]">
              {project.shortTitle}
            </span>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary font-semibold text-xs md:text-sm transition-all"
            >
              <span>Live Demo</span>
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            </a>

            <button
              onClick={toggleTheme}
              className="w-10 h-10 rounded-full border border-primary/15 bg-background/45 dark:bg-surface-container-lowest/45 backdrop-blur-md flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-primary/45 hover:bg-primary/5 transition-all shadow-lg cursor-pointer"
              aria-label="Toggle dark mode"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>
                {darkMode ? "light_mode" : "dark_mode"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative pt-32 pb-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto overflow-hidden">
        {/* Soft Ambient Color Blobs */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] -z-10 overflow-hidden opacity-60">
          <div className="absolute top-10 left-[8%] w-72 h-72 rounded-full bg-cyan-500/15 blur-[110px]" />
          <div className="absolute top-24 right-[10%] w-80 h-80 rounded-full bg-violet-500/15 blur-[120px]" />
          <div className="absolute top-52 left-[40%] w-72 h-72 rounded-full bg-primary/15 blur-[110px]" />
        </div>

        {/* Hero Header */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col gap-6 mb-10"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              {project.category}
            </span>
            <span className="text-xs font-semibold tracking-widest uppercase text-violet-600 dark:text-violet-300 bg-violet-500/10 border border-violet-500/25 px-3 py-1 rounded-full">
              Project {formattedIndex} / {formattedTotal}
            </span>
          </div>

          <h1 className="font-headline-xl text-3xl sm:text-4xl md:text-5xl text-on-surface font-bold leading-tight max-w-4xl">
            {project.title}
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
            {project.tagline}
          </p>

          {/* Tech Tags & Primary CTAs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-2">
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, index) => (
                <span
                  key={tag}
                  className={`border font-label-sm text-label-sm px-3.5 py-1.5 rounded-full ${
                    tagColorClasses[index % tagColorClasses.length]
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-full font-label-md font-semibold hover:bg-primary/90 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                Live Demo
              </a>
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/20 text-on-surface hover:text-violet-600 dark:hover:text-violet-300 px-6 py-3 rounded-full font-label-md font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[18px]">code</span>
                {project.githubBackend ? "Frontend Repo" : "View Source"}
              </a>
              {project.githubBackend ? (
                <a
                  href={project.githubBackend}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-on-surface hover:text-emerald-600 dark:hover:text-emerald-300 px-6 py-3 rounded-full font-label-md font-semibold transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">dns</span>
                  Backend Repo
                </a>
              ) : null}
            </div>
          </div>
        </motion.section>

        {/* Showcase Preview Frame */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="relative glass-card rounded-2xl overflow-hidden border border-primary/25 shadow-[0_20px_60px_-20px_rgba(56,189,248,0.25)] mb-14"
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-primary to-violet-400" />
          {/* Browser Chrome Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-surface-container-lowest/80 border-b border-primary/10">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-400/80" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-on-surface-variant hover:text-primary transition-colors bg-surface-container/70 px-3 py-1 rounded-full border border-outline-variant/30 truncate max-w-[220px] sm:max-w-md"
            >
              {project.live}
            </a>
            <div className="w-12 hidden sm:block" />
          </div>

          <div className="relative w-full aspect-video bg-surface-dim">
            <Image
              src={project.image}
              alt={project.title}
              fill
              priority
              unoptimized={project.image.startsWith("http") || project.image.startsWith("/api/")}
              className="object-cover object-top"
            />
          </div>
        </motion.section>

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Overview */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="glass-card rounded-2xl p-6 md:p-8 border border-primary/15"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/25 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">article</span>
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Project Overview
                </h2>
              </div>
              <p className="font-body-lg text-on-surface-variant leading-relaxed mb-4">
                {project.overview}
              </p>
              <p className="font-body-md text-on-surface-variant/85 leading-relaxed">
                {project.desc}
              </p>
            </motion.section>

            {/* Key Highlights */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Key Features & Highlights
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.highlights.map((item, index) => {
                  const palette = highlightColorClasses[index % highlightColorClasses.length];
                  return (
                    <div
                      key={item.title}
                      className={`glass-card rounded-xl p-5 border border-primary/10 ${palette.hoverBorder} transition-all flex flex-col gap-2.5`}
                    >
                      <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${palette.iconBox}`}>
                        <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                      </div>
                      <h3 className="font-headline-md text-lg text-on-surface font-semibold">
                        {item.title}
                      </h3>
                      <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.section>

            {/* Tech Breakdown */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="glass-card rounded-2xl p-6 md:p-8 border border-primary/15"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-9 h-9 rounded-lg bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">layers</span>
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Architecture & Stack Breakdown
                </h2>
              </div>

              <div className="divide-y divide-outline-variant/25">
                {project.techDetails.map((tech, index) => (
                  <div
                    key={tech.name}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <span
                      className={`inline-flex items-center w-fit text-xs md:text-sm font-semibold px-3 py-1 rounded-full border ${
                        tagColorClasses[index % tagColorClasses.length]
                      }`}
                    >
                      {tech.name}
                    </span>
                    <span className="font-body-md text-sm text-on-surface-variant flex-1 sm:pl-4">
                      {tech.role}
                    </span>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-28">
            <div className="glass-card rounded-2xl p-6 border border-primary/15 flex flex-col gap-5">
              <h3 className="font-headline-md text-xl text-on-surface font-bold">
                Project Details
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                  <span className="text-on-surface-variant">Category</span>
                  <span className="font-semibold text-on-surface">{project.category}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                  <span className="text-on-surface-variant">Role</span>
                  <span className="font-semibold text-on-surface">Design & Development</span>
                </div>
                <div className="flex flex-col gap-2 pb-3 border-b border-outline-variant/20">
                  <span className="text-on-surface-variant">Technologies</span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag, index) => (
                      <span
                        key={tag}
                        className={`text-xs px-2.5 py-1 rounded-md border ${
                          tagColorClasses[index % tagColorClasses.length]
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1">
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary py-3 px-4 rounded-xl font-label-md font-semibold hover:bg-primary/90 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                  Open Live Demo
                </a>
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-highest border border-outline-variant text-on-surface py-3 px-4 rounded-xl font-label-md font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">code</span>
                  {project.githubBackend ? "Inspect Frontend Repo" : "Inspect GitHub Repo"}
                </a>
                {project.githubBackend ? (
                  <a
                    href={project.githubBackend}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-highest border border-outline-variant text-on-surface py-3 px-4 rounded-xl font-label-md font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">dns</span>
                    Inspect Backend Repo
                  </a>
                ) : null}
              </div>
            </div>

            {/* Contact Callout */}
            <div className="glass-card rounded-2xl p-6 border border-emerald-500/25 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                <span className="material-symbols-outlined text-[20px]">bolt</span>
                <span>Have a project in mind?</span>
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Looking to build a scalable web application or modern interface like {project.shortTitle}? Let&apos;s connect.
              </p>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline mt-1"
              >
                Get in touch
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          </aside>
        </div>

        {/* Previous / Next Project Navigation */}
        <section className="mt-16 pt-10 border-t border-outline-variant/20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-headline-md text-xl text-on-surface font-bold">
              Explore More Projects
            </h2>
            <Link
              href="/#projects"
              className="text-sm font-semibold text-primary hover:underline flex items-center gap-1"
            >
              View all
              <span className="material-symbols-outlined text-[16px]">grid_view</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {prevProject && (
              <Link
                href={`/projects/${prevProject.slug}`}
                className="glass-card rounded-xl p-5 border border-primary/10 hover:border-primary/40 transition-all flex items-center gap-4 group"
              >
                <div className="w-20 h-14 relative rounded-lg overflow-hidden shrink-0 bg-surface-dim">
                  <Image
                    src={prevProject.image}
                    alt={prevProject.shortTitle}
                    fill
                    unoptimized={prevProject.image.startsWith("http") || prevProject.image.startsWith("/api/")}
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                    Previous Project
                  </span>
                  <h3 className="font-headline-md text-base text-on-surface font-bold truncate group-hover:text-primary transition-colors mt-0.5">
                    {prevProject.title}
                  </h3>
                </div>
              </Link>
            )}

            {nextProject && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="glass-card rounded-xl p-5 border border-primary/10 hover:border-primary/40 transition-all flex items-center justify-between gap-4 group text-right"
              >
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant inline-flex items-center gap-1 justify-end">
                    Next Project
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </span>
                  <h3 className="font-headline-md text-base text-on-surface font-bold truncate group-hover:text-primary transition-colors mt-0.5">
                    {nextProject.title}
                  </h3>
                </div>
                <div className="w-20 h-14 relative rounded-lg overflow-hidden shrink-0 bg-surface-dim">
                  <Image
                    src={nextProject.image}
                    alt={nextProject.shortTitle}
                    fill
                    unoptimized={nextProject.image.startsWith("http") || nextProject.image.startsWith("/api/")}
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <PersonalAgent projects={[project]} />
    </SmoothScroll>
  );
}
