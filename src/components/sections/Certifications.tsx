"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const certificateSkills = [
  "HTML",
  "CSS",
  "JavaScript",
  "React.js",
  "Next.js",
  "Node.js",
  "Express.js",
  "MongoDB",
  "AI-Powered Development",
];

export function Certifications() {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  return (
    <section
      className="mt-section-gap scroll-mt-28 flex flex-col items-center w-full reveal-section"
      id="certifications"
    >
      {/* Section Heading */}
      <header className="text-center mb-stack-lg flex flex-col items-center">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2">
          Certifications
        </h2>
        <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
          Verified Credentials &amp; Excellence
        </p>
      </header>

      {/* Certificate Feature Card */}
      <div className="w-full max-w-5xl glass-card rounded-2xl p-6 md:p-8 border border-primary/15 hover:border-primary/40 transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Actual Certificate Preview */}
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group relative w-full rounded-xl overflow-hidden border border-primary/20 shadow-2xl transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 aspect-[1400/1082] bg-white"
              aria-label="Open full Programming Hero certificate"
            >
              <Image
                src="/programming-hero-certificate.png"
                alt="Programming Hero Certificate of Completion With Excellence awarded to Golam Kibriya Amit"
                fill
                className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />

              {/* Hover Zoom Prompt */}
              <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-sm font-semibold shadow-xl">
                  <span className="material-symbols-outlined text-[18px]">zoom_in</span>
                  View Full Certificate
                </span>
              </div>
            </button>
          </div>

          {/* Credential Details */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25">
                <span className="material-symbols-outlined text-[15px]">workspace_premium</span>
                With Excellence • Level 1
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface-container-high/60 text-on-surface-variant border border-outline-variant/40">
                Batch-13
              </span>
            </div>

            <div>
              <h3 className="font-headline-md text-2xl md:text-3xl font-bold text-on-surface leading-snug">
                Complete Web Development Course
              </h3>
              <p className="text-primary font-semibold text-sm md:text-base mt-1">
                Programming Hero • Instructed by Jhankar Mahbub
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-surface-container-low/50 border border-outline-variant/25 text-sm">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Awarded To
                </span>
                <span className="font-semibold text-on-surface">Golam Kibriya Amit</span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Certificate ID
                </span>
                <span className="font-semibold text-primary">WEB13-2508</span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Duration
                </span>
                <span className="font-semibold text-on-surface">Jan 01 – Jun 30, 2026</span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">
                  Issued By
                </span>
                <span className="font-semibold text-on-surface">Programming Hero</span>
              </div>
            </div>

            {/* Verified Skills */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-2.5">
                Skills Verified
              </p>
              <div className="flex flex-wrap gap-2">
                {certificateSkills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-surface-container-highest border border-outline-variant/50 text-primary font-label-sm text-xs px-3 py-1 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(155,202,255,0.3)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                View Certificate
              </button>

              <a
                href="/programming-hero-certificate.pdf"
                target="_blank"
                rel="noopener noreferrer"
                download="Golam_Kibriya_Amit_Programming_Hero_Certificate.pdf"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-primary/35 bg-primary/5 hover:bg-primary/15 text-on-surface hover:text-primary font-label-md font-semibold transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                Download PDF
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Certificate Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl"
            >
              <div className="flex items-center justify-end gap-2 mb-3">
                <a
                  href="/programming-hero-certificate.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="Golam_Kibriya_Amit_Programming_Hero_Certificate.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors shadow-lg"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close certificate preview"
                  className="w-9 h-9 rounded-full bg-surface-container-high/90 border border-primary/30 text-on-surface hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <div className="relative w-full aspect-[1400/1082] rounded-xl overflow-hidden shadow-2xl border border-primary/25 bg-white">
                <Image
                  src="/programming-hero-certificate.png"
                  alt="Programming Hero Certificate of Completion With Excellence awarded to Golam Kibriya Amit"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
