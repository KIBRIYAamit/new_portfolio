import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-50">
        <div className="absolute top-[20%] left-[15%] w-72 h-72 rounded-full bg-primary/15 blur-[110px]" />
        <div className="absolute bottom-[20%] right-[15%] w-72 h-72 rounded-full bg-violet-500/15 blur-[110px]" />
      </div>

      <div className="glass-card rounded-2xl p-8 md:p-12 max-w-lg w-full text-center border border-primary/20 shadow-2xl">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-4xl">search_off</span>
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase bg-primary/10 text-primary border border-primary/25 mb-3">
          Error 404
        </span>

        <h1 className="font-headline-lg text-2xl md:text-4xl font-bold text-on-surface mb-3">
          Page Not Found
        </h1>

        <p className="font-body-md text-on-surface-variant mb-8 leading-relaxed">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/90 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            Back to Home
          </Link>
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/15 text-on-surface hover:text-primary font-label-md font-semibold transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">folder_open</span>
            Browse Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
