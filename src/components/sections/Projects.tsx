"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useProjectAnimation } from "@/hooks/useProjectAnimation";
import { motion, AnimatePresence } from "framer-motion";
import { projects, type ProjectItem } from "@/data/projects";

function ProjectCard({ project }: { project: ProjectItem }) {
  const cardRef = useProjectAnimation() as React.RefObject<HTMLDivElement | null>;

  return (
    <div
      ref={cardRef}
      className="reveal-card group relative h-full rounded-xl p-[1.5px] bg-primary/15 overflow-hidden hover:-translate-y-2 hover:shadow-[0_24px_55px_-12px_rgba(155,202,255,0.28),0_0_28px_-8px_rgba(168,85,247,0.18)] flex flex-col transition-all duration-300 ease-out"
    >
      {/* Animated Conic Border Beam revealed on hover */}
      <div
        className="pointer-events-none absolute -inset-[100%] opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-[spin_4.5s_linear_infinite]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 225deg, #06b6d4 270deg, #9bcaff 305deg, #a855f7 335deg, transparent 360deg)",
        }}
      />

      {/* Inner Card Surface */}
      <div className="relative z-10 flex flex-col flex-grow rounded-[10.5px] overflow-hidden bg-surface/90 dark:bg-[#061126]/95 backdrop-blur-xl">
        {/* Cursor-Tracking Aurora Spotlight */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(380px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(155, 202, 255, 0.18), rgba(168, 85, 247, 0.08) 45%, transparent 75%)",
          }}
        />

        {/* Project Preview Stage */}
        <Link
          href={`/projects/${project.slug}`}
          className="block w-full aspect-video bg-surface-dim relative overflow-hidden z-10"
        >
          <Image
            alt={project.title}
            className="object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-108 transition-all duration-600 ease-out"
            src={project.image}
            fill
            unoptimized={project.image.startsWith("http") || project.image.startsWith("/api/")}
          />

          {/* Aurora Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050C1A]/85 via-[#050C1A]/15 to-transparent opacity-45 group-hover:opacity-85 transition-opacity duration-400" />

          {/* Diagonal Glass Shine Sweep */}
          <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 -translate-x-[120%] group-hover:translate-x-[360%] transition-transform duration-1000 ease-out" />

          {/* Floating Category Pill */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-background/75 backdrop-blur-md text-on-surface border border-primary/25 -translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            {project.category}
          </span>

          {/* Sliding Case Study Badge */}
          <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary text-on-primary shadow-[0_0_20px_rgba(155,202,255,0.5)] translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-1">
            Explore Case Study
            <span className="material-symbols-outlined text-[15px] transition-transform duration-300 group-hover:translate-x-0.5">
              arrow_forward
            </span>
          </span>
        </Link>

        {/* Description details */}
        <div className="p-stack-md flex flex-col flex-grow relative z-10">
          <div className="flex flex-wrap gap-2 mb-stack-sm min-h-[2.25rem] content-start">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="bg-surface-container-highest border border-outline-variant/50 text-primary font-label-sm text-label-sm px-3 py-1 rounded-full transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary/10"
              >
                {tag}
              </span>
            ))}
          </div>

          <Link href={`/projects/${project.slug}`} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
            <h3 className="font-headline-md text-headline-md text-on-surface group-hover:text-primary transition-colors duration-300 mb-2 line-clamp-2 min-h-[3.5rem]">
              {project.title}
            </h3>
          </Link>

          <p className="font-body-md text-body-md text-on-surface-variant mb-stack-lg flex-grow line-clamp-3">
            {project.desc}
          </p>

          {/* Action button links */}
          <div className="flex flex-col gap-2.5 mt-auto">
            <Link
              href={`/projects/${project.slug}`}
              className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary/90 font-label-md text-label-md py-2.5 px-4 rounded-lg transition-all shadow-sm group-hover:shadow-[0_0_18px_rgba(155,202,255,0.35)]"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Project Details
            </Link>
            <div className="flex items-center gap-3">
              <a
                className="flex-1 flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-highest border border-outline-variant text-on-surface font-label-md text-label-md py-2.5 px-4 rounded-lg transition-colors"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="material-symbols-outlined text-[18px]">code</span>
                GitHub
              </a>
              {project.githubBackend ? (
                <a
                  className="flex-1 flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-highest border border-outline-variant text-on-surface font-label-md text-label-md py-2.5 px-4 rounded-lg transition-colors"
                  href={project.githubBackend}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="material-symbols-outlined text-[18px]">dns</span>
                  Backend
                </a>
              ) : null}
              <a
                className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-label-md text-label-md py-2.5 px-4 rounded-lg transition-all"
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                Live Demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects({ items }: { items?: ProjectItem[] }) {
  const projectList = items ?? projects;
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6;

  const totalPages = Math.ceil(projectList.length / projectsPerPage);

  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = projectList.slice(indexOfFirstProject, indexOfLastProject);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    const element = document.getElementById("projects");
    if (element) {
      // Find its position and scroll to it with some offset
      const topOffset = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: "smooth" });
    }
  };

  return (
    <section className="mt-section-gap scroll-mt-28 flex flex-col items-center w-full reveal-section" id="projects">
      <header className="text-center mb-stack-lg flex flex-col items-center">
        <h2 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-on-surface mb-stack-sm">
          Projects
        </h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          Recent Works & Case Studies
        </p>
      </header>

      {/* Projects Grid Container with ScrollTrigger class */}
      <div className="w-full min-h-[600px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter w-full reveal-cards-container"
          >
            {currentProjects.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-12 select-none">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold tracking-wider uppercase text-on-surface-variant hover:text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors duration-200 cursor-pointer"
          >
            ← Prev
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-bold transition-all duration-300 cursor-pointer ${currentPage === pageNumber
                  ? "bg-primary text-on-primary shadow-[0_0_15px_rgba(155,202,255,0.3)] scale-105"
                  : "text-on-surface-variant hover:text-primary hover:bg-surface-container-high/40"
                  }`}
              >
                {pageNumber}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold tracking-wider uppercase text-on-surface-variant hover:text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors duration-200 cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}
    </section>
  );
}
