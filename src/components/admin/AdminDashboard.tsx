"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TechLogo } from "@/components/ui/TechLogo";
import type {
  ContactMessageEntry,
  CustomTechnology,
  StoredProject,
  TechCategory,
} from "@/lib/portfolioData";

interface AdminDashboardProps {
  initialProjects: StoredProject[];
  initialTechnologies: CustomTechnology[];
  initialMessages: ContactMessageEntry[];
  dbConfigured: boolean;
}

const TECH_CATEGORIES: TechCategory[] = [
  "Frontend",
  "Backend",
  "Database",
  "Tools",
  "AI & Prompts",
];

const ICON_OPTIONS = [
  { key: "code", label: "Code", symbol: "code" },
  { key: "terminal", label: "Terminal", symbol: "terminal" },
  { key: "database", label: "Database", symbol: "database" },
  { key: "cloud", label: "Cloud", symbol: "cloud" },
  { key: "layers", label: "Layers", symbol: "layers" },
  { key: "cpu", label: "Chip / Runtime", symbol: "memory" },
  { key: "globe", label: "Web / API", symbol: "public" },
  { key: "sparkles", label: "AI / Magic", symbol: "auto_awesome" },
  { key: "server", label: "Server", symbol: "dns" },
  { key: "wrench", label: "Tooling", symbol: "build" },
];

export function AdminDashboard({
  initialProjects,
  initialTechnologies,
  initialMessages,
  dbConfigured,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"projects" | "technologies" | "messages">("projects");
  const [projects, setProjects] = useState<StoredProject[]>(initialProjects);
  const [technologies, setTechnologies] = useState<CustomTechnology[]>(initialTechnologies);
  const [messages, setMessages] = useState<ContactMessageEntry[]>(initialMessages);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [draggedProjectIndex, setDraggedProjectIndex] = useState<number | null>(null);
  const [dragOverProjectIndex, setDragOverProjectIndex] = useState<number | null>(null);
  const [draggedTechIndex, setDraggedTechIndex] = useState<number | null>(null);
  const [dragOverTechIndex, setDragOverTechIndex] = useState<number | null>(null);

  // Project Form State
  const [projectForm, setProjectForm] = useState({
    title: "",
    shortTitle: "",
    category: "Full-Stack Web App",
    tagline: "",
    tags: "",
    desc: "",
    overview: "",
    image: "/logo.jpg",
    github: "",
    githubBackend: "",
    live: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [projectStatus, setProjectStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [savingProject, setSavingProject] = useState(false);

  // Technology Form State
  const [techForm, setTechForm] = useState({
    name: "",
    category: "Frontend" as TechCategory,
    color: "#38BDF8",
    iconKey: "code",
    iconUrl: "",
  });
  const [techIconFile, setTechIconFile] = useState<File | null>(null);
  const [techIconPreview, setTechIconPreview] = useState<string>("");
  const [techStatus, setTechStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [savingTech, setSavingTech] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.refresh();
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProject(true);
    setProjectStatus(null);

    try {
      let res: Response;
      if (imageFile) {
        const formData = new FormData();
        Object.entries(projectForm).forEach(([key, val]) => {
          formData.append(key, val);
        });
        formData.append("imageFile", imageFile);
        res = await fetch("/api/admin/projects", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/admin/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(projectForm),
        });
      }

      const data = (await res.json()) as {
        success?: boolean;
        data?: StoredProject;
        error?: string;
      };

      if (!res.ok || !data.success || !data.data) {
        setProjectStatus({ type: "err", msg: data.error || "Failed to add project." });
        return;
      }

      setProjects((prev) => [data.data!, ...prev]);
      setProjectForm({
        title: "",
        shortTitle: "",
        category: "Full-Stack Web App",
        tagline: "",
        tags: "",
        desc: "",
        overview: "",
        image: "/logo.jpg",
        github: "",
        githubBackend: "",
        live: "",
      });
      setImageFile(null);
      setProjectStatus({ type: "ok", msg: `Added "${data.data.shortTitle}" to MongoDB.` });
    } catch {
      setProjectStatus({ type: "err", msg: "Network error while saving project." });
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id?: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProjects((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // Ignore transient error
    }
  };

  const persistProjectOrder = async (reordered: StoredProject[]) => {
    setProjects(reordered);
    const orderedIds = reordered.map((p) => p.id).filter((id): id is string => Boolean(id));
    if (orderedIds.length === 0) return;

    try {
      const res = await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });
      if (!res.ok) {
        setProjectStatus({ type: "err", msg: "Failed to save new project order." });
      }
    } catch {
      setProjectStatus({ type: "err", msg: "Network error while saving project order." });
    }
  };

  const handleMoveProject = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    await persistProjectOrder(reordered);
  };

  const handleDropProject = async (dropIndex: number) => {
    if (draggedProjectIndex === null || draggedProjectIndex === dropIndex) {
      setDraggedProjectIndex(null);
      setDragOverProjectIndex(null);
      return;
    }

    const reordered = [...projects];
    const [moved] = reordered.splice(draggedProjectIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    setDraggedProjectIndex(null);
    setDragOverProjectIndex(null);
    await persistProjectOrder(reordered);
  };

  const handleAddTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTech(true);
    setTechStatus(null);

    try {
      let res: Response;
      if (techIconFile) {
        const formData = new FormData();
        formData.append("name", techForm.name);
        formData.append("category", techForm.category);
        formData.append("color", techForm.color);
        formData.append("iconKey", techForm.iconKey);
        if (techForm.iconUrl) formData.append("iconUrl", techForm.iconUrl);
        formData.append("iconFile", techIconFile);
        res = await fetch("/api/admin/technologies", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/admin/technologies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(techForm),
        });
      }
      const data = (await res.json()) as {
        success?: boolean;
        data?: CustomTechnology;
        error?: string;
      };

      if (!res.ok || !data.success || !data.data) {
        setTechStatus({ type: "err", msg: data.error || "Failed to add technology." });
        return;
      }

      setTechnologies((prev) => [data.data!, ...prev]);
      setTechForm({
        name: "",
        category: "Frontend",
        color: "#38BDF8",
        iconKey: "code",
        iconUrl: "",
      });
      if (techIconPreview) URL.revokeObjectURL(techIconPreview);
      setTechIconFile(null);
      setTechIconPreview("");
      setTechStatus({ type: "ok", msg: `Added "${data.data.name}" to your tech stack.` });
    } catch {
      setTechStatus({ type: "err", msg: "Network error while saving technology." });
    } finally {
      setSavingTech(false);
    }
  };

  const handleDeleteTech = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/technologies?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTechnologies((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // Ignore transient error
    }
  };

  const persistTechOrder = async (reordered: CustomTechnology[]) => {
    setTechnologies(reordered);
    try {
      const res = await fetch("/api/admin/technologies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((t) => t.id) }),
      });
      if (!res.ok) {
        setTechStatus({ type: "err", msg: "Failed to save new technology order." });
      }
    } catch {
      setTechStatus({ type: "err", msg: "Network error while saving technology order." });
    }
  };

  const handleMoveTech = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= technologies.length) return;

    const reordered = [...technologies];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    await persistTechOrder(reordered);
  };

  const handleDropTech = async (dropIndex: number) => {
    if (draggedTechIndex === null || draggedTechIndex === dropIndex) {
      setDraggedTechIndex(null);
      setDragOverTechIndex(null);
      return;
    }

    const reordered = [...technologies];
    const [moved] = reordered.splice(draggedTechIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    setDraggedTechIndex(null);
    setDragOverTechIndex(null);
    await persistTechOrder(reordered);
  };

  const handleDeleteMessage = async (id: string) => {
    setDeletingMessageId(id);
    try {
      const res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // Ignore transient error
    } finally {
      setDeletingMessageId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-primary/15">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              Private Owner Studio
            </span>
            <h1 className="font-headline-lg text-2xl md:text-3xl font-bold text-on-surface">
              Manage Projects &amp; Tech Stack
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary text-sm font-semibold transition-all"
            >
              <span className="material-symbols-outlined text-[17px]">open_in_new</span>
              View Portfolio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-semibold transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">logout</span>
              Sign Out
            </button>
          </div>
        </header>

        {!dbConfigured ? (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 text-sm text-amber-600 dark:text-amber-300">
            <strong>Database not connected:</strong> Set{" "}
            <code className="px-1.5 py-0.5 rounded bg-black/20">MONGODB_URI</code> in your{" "}
            <code className="px-1.5 py-0.5 rounded bg-black/20">.env</code> file to persist new projects and technologies.
          </div>
        ) : null}

        {/* Mode Switch Tabs */}
        <div className="inline-flex gap-2 p-1.5 rounded-full bg-surface-container/40 border border-primary/15">
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "projects"
                ? "bg-primary text-on-primary shadow"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">folder_open</span>
            Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("technologies")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "technologies"
                ? "bg-primary text-on-primary shadow"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">terminal</span>
            Technologies ({technologies.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("messages")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "messages"
                ? "bg-primary text-on-primary shadow"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">mail</span>
            Messages ({messages.length})
          </button>
        </div>

        {/* Projects Tab */}
        {activeTab === "projects" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddProject}
              className="lg:col-span-7 glass-card rounded-2xl p-6 md:p-8 border border-primary/15 space-y-4"
            >
              <h2 className="font-headline-md text-xl font-bold text-on-surface">
                Add New Project
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Full Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="My App: Modern Platform"
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Short Title (for slug/nav)
                  </label>
                  <input
                    type="text"
                    value={projectForm.shortTitle}
                    onChange={(e) => setProjectForm((p) => ({ ...p, shortTitle: e.target.value }))}
                    placeholder="My App"
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={projectForm.category}
                    onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Full-Stack Web App"
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Tech Tags (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.tags}
                    onChange={(e) => setProjectForm((p) => ({ ...p, tags: e.target.value }))}
                    placeholder="Next.js, TypeScript, MongoDB"
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  value={projectForm.tagline}
                  onChange={(e) => setProjectForm((p) => ({ ...p, tagline: e.target.value }))}
                  placeholder="Short one-line summary shown on the detail page"
                  className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Card Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={projectForm.desc}
                  onChange={(e) => setProjectForm((p) => ({ ...p, desc: e.target.value }))}
                  placeholder="Describe what the project does and its main features..."
                  className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Extended Overview (for detail page)
                </label>
                <textarea
                  rows={3}
                  value={projectForm.overview}
                  onChange={(e) => setProjectForm((p) => ({ ...p, overview: e.target.value }))}
                  placeholder="Optional longer story about architecture and goals..."
                  className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Upload Preview Image (saved to MongoDB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-on-surface-variant file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/15 file:text-primary file:font-semibold hover:file:bg-primary/25 cursor-pointer"
                  />
                  {imageFile ? (
                    <p className="text-xs text-emerald-500 mt-1">
                      Selected: {imageFile.name} ({Math.round(imageFile.size / 1024)} KB)
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Or Fallback Image Path / URL {imageFile ? "(optional)" : "*"}
                  </label>
                  <input
                    type="text"
                    required={!imageFile}
                    value={projectForm.image}
                    onChange={(e) => setProjectForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="/my-project.png or https://..."
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    GitHub URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={projectForm.github}
                    onChange={(e) => setProjectForm((p) => ({ ...p, github: e.target.value }))}
                    placeholder="https://github.com/..."
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Live Demo URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={projectForm.live}
                    onChange={(e) => setProjectForm((p) => ({ ...p, live: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  GitHub Backend URL (optional)
                </label>
                <input
                  type="url"
                  value={projectForm.githubBackend}
                  onChange={(e) => setProjectForm((p) => ({ ...p, githubBackend: e.target.value }))}
                  placeholder="https://github.com/...-server"
                  className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              {projectStatus ? (
                <p
                  className={`text-sm font-medium ${
                    projectStatus.type === "ok" ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  {projectStatus.msg}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={savingProject}
                className="w-full py-3 px-5 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingProject ? "Publishing Project..." : "Publish Project"}
              </button>
            </form>

            {/* Added Custom Projects List */}
            <div className="lg:col-span-5 glass-card rounded-2xl p-6 border border-primary/15 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline-md text-lg font-bold text-on-surface">
                  Added Custom Projects
                </h2>
                <span className="text-xs text-on-surface-variant">
                  Drag or use arrows to reorder
                </span>
              </div>
              {projects.length === 0 ? (
                <p className="text-sm text-on-surface-variant">
                  No custom projects added yet. Existing built-in projects remain visible on your portfolio.
                </p>
              ) : (
                <div className="space-y-3">
                  {projects.map((proj, index) => (
                    <div
                      key={proj.id || proj.slug}
                      draggable
                      onDragStart={() => setDraggedProjectIndex(index)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverProjectIndex !== index) {
                          setDragOverProjectIndex(index);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        void handleDropProject(index);
                      }}
                      onDragEnd={() => {
                        setDraggedProjectIndex(null);
                        setDragOverProjectIndex(null);
                      }}
                      className={`p-4 rounded-xl border flex items-start justify-between gap-3 transition-all cursor-grab active:cursor-grabbing ${
                        dragOverProjectIndex === index && draggedProjectIndex !== index
                          ? "bg-primary/10 border-primary shadow-md"
                          : draggedProjectIndex === index
                            ? "opacity-50 bg-surface-container-low/40 border-primary/40"
                            : "bg-surface-container-low/60 border-outline-variant/25"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="flex items-center gap-1 pt-0.5 shrink-0 text-on-surface-variant/70">
                          <span className="material-symbols-outlined text-[16px]">drag_indicator</span>
                          <span className="text-[11px] font-mono w-5">#{index + 1}</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm text-on-surface truncate">
                            {proj.title}
                          </h3>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            {proj.category} • {proj.tags.join(", ")}
                          </p>
                          <Link
                            href={`/projects/${proj.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline mt-2"
                          >
                            View Detail Page
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </Link>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleMoveProject(index, "up")}
                          disabled={index === 0}
                          title="Move up"
                          aria-label={`Move ${proj.shortTitle} up`}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleMoveProject(index, "down")}
                          disabled={index === projects.length - 1}
                          title="Move down"
                          aria-label={`Move ${proj.shortTitle} down`}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          title="Delete project"
                          className="p-1 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          aria-label={`Delete ${proj.shortTitle}`}
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === "technologies" ? (
          /* Technologies Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddTech}
              className="lg:col-span-6 glass-card rounded-2xl p-6 md:p-8 border border-primary/15 space-y-4"
            >
              <h2 className="font-headline-md text-xl font-bold text-on-surface">
                Add New Technology
              </h2>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Technology Name *
                </label>
                <input
                  type="text"
                  required
                  value={techForm.name}
                  onChange={(e) => setTechForm((t) => ({ ...t, name: e.target.value }))}
                  placeholder="e.g. Docker, Prisma, PostgreSQL"
                  className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Category
                  </label>
                  <select
                    value={techForm.category}
                    onChange={(e) =>
                      setTechForm((t) => ({ ...t, category: e.target.value as TechCategory }))
                    }
                    className="w-full bg-surface-container-lowest/90 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    {TECH_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Icon Style
                  </label>
                  <select
                    value={techForm.iconKey}
                    onChange={(e) => setTechForm((t) => ({ ...t, iconKey: e.target.value }))}
                    className="w-full bg-surface-container-lowest/90 border border-primary/15 rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={techForm.color}
                    onChange={(e) => setTechForm((t) => ({ ...t, color: e.target.value }))}
                    className="w-12 h-10 rounded-lg border border-primary/20 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={techForm.color}
                    onChange={(e) => setTechForm((t) => ({ ...t, color: e.target.value }))}
                    className="flex-1 bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Upload Original Logo / Image (saved to MongoDB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (techIconPreview) URL.revokeObjectURL(techIconPreview);
                      setTechIconFile(file);
                      setTechIconPreview(file ? URL.createObjectURL(file) : "");
                    }}
                    className="w-full text-xs text-on-surface-variant file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/15 file:text-primary file:font-semibold hover:file:bg-primary/25 cursor-pointer"
                  />
                  {techIconFile ? (
                    <p className="text-xs text-emerald-500 mt-1">
                      Selected: {techIconFile.name} ({Math.round(techIconFile.size / 1024)} KB)
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Or Custom Logo Image URL (optional)
                  </label>
                  <input
                    type="text"
                    value={techForm.iconUrl}
                    onChange={(e) => setTechForm((t) => ({ ...t, iconUrl: e.target.value }))}
                    placeholder="https://... or /logo.png (auto-detects brand icon if empty)"
                    className="w-full bg-surface-container-lowest/60 border border-primary/15 rounded-lg px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Badge Preview */}
              <div className="p-4 rounded-xl bg-surface-container-low/60 border border-outline-variant/25 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full border border-primary/25 bg-surface-container-high/50 flex items-center justify-center">
                  <TechLogo
                    name={techForm.name || "Code"}
                    color={techForm.color}
                    iconKey={techForm.iconKey}
                    iconUrl={techIconPreview || techForm.iconUrl || undefined}
                    className="size-7"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    {techForm.name || "Preview Technology"}
                  </p>
                  <p className="text-xs text-on-surface-variant">{techForm.category}</p>
                </div>
              </div>

              {techStatus ? (
                <p
                  className={`text-sm font-medium ${
                    techStatus.type === "ok" ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  {techStatus.msg}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={savingTech}
                className="w-full py-3 px-5 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingTech ? "Adding Technology..." : "Add Technology"}
              </button>
            </form>

            {/* Added Custom Technologies List */}
            <div className="lg:col-span-6 glass-card rounded-2xl p-6 border border-primary/15 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline-md text-lg font-bold text-on-surface">
                  Added Custom Technologies
                </h2>
                <span className="text-xs text-on-surface-variant">
                  Drag or use arrows to reorder
                </span>
              </div>
              {technologies.length === 0 ? (
                <p className="text-sm text-on-surface-variant">
                  No custom technologies added yet. Built-in stack items remain visible on your portfolio.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {technologies.map((tech, index) => (
                    <div
                      key={tech.id}
                      draggable
                      onDragStart={() => setDraggedTechIndex(index)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverTechIndex !== index) {
                          setDragOverTechIndex(index);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        void handleDropTech(index);
                      }}
                      onDragEnd={() => {
                        setDraggedTechIndex(null);
                        setDragOverTechIndex(null);
                      }}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-grab active:cursor-grabbing ${
                        dragOverTechIndex === index && draggedTechIndex !== index
                          ? "bg-primary/10 border-primary shadow-md"
                          : draggedTechIndex === index
                            ? "opacity-50 bg-surface-container-low/40 border-primary/40"
                            : "bg-surface-container-low/60 border-outline-variant/25"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-[15px] text-on-surface-variant/60 shrink-0">
                          drag_indicator
                        </span>
                        <span className="text-[11px] font-mono text-on-surface-variant/70 w-5 shrink-0">
                          #{index + 1}
                        </span>
                        <TechLogo
                          name={tech.name}
                          color={tech.color}
                          iconKey={tech.iconKey}
                          iconUrl={tech.iconUrl}
                          className="size-6 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-on-surface truncate">
                            {tech.name}
                          </p>
                          <p className="text-[11px] text-on-surface-variant">{tech.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleMoveTech(index, "up")}
                          disabled={index === 0}
                          title="Move up"
                          aria-label={`Move ${tech.name} up`}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleMoveTech(index, "down")}
                          disabled={index === technologies.length - 1}
                          title="Move down"
                          aria-label={`Move ${tech.name} down`}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTech(tech.id)}
                          title="Delete technology"
                          aria-label={`Delete ${tech.name}`}
                          className="p-1 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Messages Tab */}
        {activeTab === "messages" ? (
          <div className="glass-card rounded-2xl p-6 md:p-8 border border-primary/15 space-y-4">
            <h2 className="font-headline-md text-xl font-bold text-on-surface">
              Contact Submissions
            </h2>

            {messages.length === 0 ? (
              <div className="py-12 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl text-primary/40 mb-2">
                  mail_outline
                </span>
                <p className="text-sm">No messages received yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-5 rounded-xl bg-surface-container-low/60 border border-outline-variant/25 flex flex-col md:flex-row justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-on-surface">{msg.name}</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-primary hover:underline text-sm font-medium inline-flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[15px]">mail</span>
                          {msg.email}
                        </a>
                        <span className="text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded border border-outline-variant/30">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {msg.subject ? (
                        <p className="text-xs font-semibold text-on-surface/80">
                          <span className="text-primary">Subject:</span> {msg.subject}
                        </p>
                      ) : null}

                      <p className="text-sm text-on-surface-variant whitespace-pre-wrap leading-relaxed">
                        {msg.message}
                      </p>
                    </div>

                    <div className="flex items-start shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleDeleteMessage(msg.id)}
                        disabled={deletingMessageId === msg.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-500/25 text-red-500 bg-red-500/5 hover:bg-red-500/15 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        {deletingMessageId === msg.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
