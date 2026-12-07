import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-6">
      <div className="glass-card rounded-2xl p-8 md:p-12 max-w-md w-full text-center border border-primary/15">
        <span className="material-symbols-outlined text-6xl text-primary/70 mb-4">
          folder_off
        </span>
        <h1 className="font-headline-lg text-2xl md:text-3xl font-bold text-on-surface mb-2">
          Project Not Found
        </h1>
        <p className="font-body-md text-on-surface-variant mb-6">
          The project you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-full font-label-md font-semibold hover:bg-primary/90 transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Projects
        </Link>
      </div>
    </div>
  );
}
