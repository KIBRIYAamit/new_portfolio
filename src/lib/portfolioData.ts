import { projects as staticProjects, type ProjectItem } from "@/data/projects";

export type TechCategory = "Frontend" | "Backend/DB" | "Tools" | "AI & Prompts";

export interface CustomTechnology {
  id: string;
  name: string;
  category: TechCategory;
  color: string;
  iconKey: string;
  order?: number;
  createdAt?: string;
}

export interface StoredProject extends ProjectItem {
  id?: string;
  isCustom?: boolean;
  order?: number;
  createdAt?: string;
}

export interface ProfileEntry {
  name: string;
  headline: string;
  bio: string;
  professionalSummary: string;
  developmentInterests: string[];
  careerInterests: string[];
  location: string;
  email: string;
  github: string;
  linkedin: string;
  availability: string;
  projectsCompleted: string;
}

export const defaultProfile: ProfileEntry = {
  name: "Kibriya Amit",
  headline: "Full Stack Web Developer",
  bio: "Proficient in React.js, Next.js and Node.js, I build scalable, high-performance applications. Expertise in MongoDB. I deliver innovative real-time systems and impactful solutions.",
  professionalSummary:
    "Full-stack web developer focused on React.js, Next.js, TypeScript, Node.js, Express, and MongoDB, with hands-on personal projects spanning marketplaces, EdTech booking systems, and dashboards.",
  developmentInterests: [
    "Full-Stack Web Applications",
    "Next.js & React Architecture",
    "REST APIs & MongoDB",
    "AI-Powered Developer Workflows",
  ],
  careerInterests: [
    "Junior Full-Stack Developer",
    "Frontend / Next.js Developer",
    "Freelance Web Application Projects",
  ],
  location: "Kishoreganj, Dhaka, Bangladesh",
  email: "kibriyaamit17@gmail.com",
  github: "https://github.com/kibriya41",
  linkedin: "https://www.linkedin.com/in/kibriya-amit",
  availability: "Open to new opportunities and freelance projects",
  projectsCompleted: "20+",
};

export interface TimelineEntry {
  id?: string;
  type: "experience" | "education";
  title: string;
  company: string;
  period: string;
  desc: string;
  side: "left" | "right";
  order?: number;
}

export interface CertificationEntry {
  id?: string;
  certificateId: string;
  title: string;
  level: string;
  batch: string;
  awardedTo: string;
  issuer: string;
  instructor: string;
  duration: string;
  image: string;
  pdf: string;
  skills: string[];
}

export const defaultTimeline: {
  experiences: TimelineEntry[];
  educations: TimelineEntry[];
} = {
  experiences: [
    {
      type: "experience",
      title: "Junior Web Developer",
      company: "Independent Projects & Learning",
      period: "Dec 2025 - Present",
      desc: "Creating responsive web experiences, developing personal projects, and writing clean code daily using HTML, CSS, JavaScript, and Next.js.",
      side: "left",
      order: 0,
    },
  ],
  educations: [
    {
      type: "education",
      title: "Intermediate 2nd Year (Business Studies)",
      company: "Higher Secondary College",
      period: "2024 - Present",
      desc: "Studying Business Administration, Accounting, and Finance, while building web design skills in parallel.",
      side: "left",
      order: 0,
    },
    {
      type: "education",
      title: "Complete Web Development Course (Level 1)",
      company: "Programming Hero • Batch-13 (ID: WEB13-2508)",
      period: "Jan 2026 - Jun 2026",
      desc: "Completed With Excellence — mastered HTML, CSS, JavaScript, React.js, Next.js, Node.js, Express.js, MongoDB, and AI-powered development practices.",
      side: "right",
      order: 1,
    },
  ],
};

export const defaultCertification: CertificationEntry = {
  certificateId: "WEB13-2508",
  title: "Complete Web Development Course",
  level: "With Excellence • Level 1",
  batch: "Batch-13",
  awardedTo: "Golam Kibriya Amit",
  issuer: "Programming Hero",
  instructor: "Jhankar Mahbub",
  duration: "Jan 01 – Jun 30, 2026",
  image: "/programming-hero-certificate.png",
  pdf: "/programming-hero-certificate.pdf",
  skills: [
    "HTML",
    "CSS",
    "JavaScript",
    "React.js",
    "Next.js",
    "Node.js",
    "Express.js",
    "MongoDB",
    "AI-Powered Development",
  ],
};

export async function getOptionalPortfolioDb() {
  if (!process.env.MONGODB_URI?.trim()) {
    return null;
  }

  try {
    const { default: clientPromise } = await import("@/lib/mongodb");
    const client = await clientPromise;
    return client.db("portfolio");
  } catch (error) {
    console.error("Optional MongoDB connection failed:", error);
    return null;
  }
}

export async function getCustomProjects(): Promise<StoredProject[]> {
  const db = await getOptionalPortfolioDb();
  if (!db) return [];

  try {
    const docs = await db
      .collection("projects")
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .toArray();

    return docs.map((doc) => ({
      id: doc._id.toString(),
      slug: String(doc.slug || ""),
      title: String(doc.title || ""),
      shortTitle: String(doc.shortTitle || doc.title || ""),
      tagline: String(doc.tagline || doc.desc || ""),
      category: String(doc.category || "Web Application"),
      tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
      desc: String(doc.desc || ""),
      overview: String(doc.overview || doc.desc || ""),
      highlights: Array.isArray(doc.highlights) ? doc.highlights : [],
      techDetails: Array.isArray(doc.techDetails) ? doc.techDetails : [],
      image: String(doc.image || "/logo.jpg"),
      github: String(doc.github || "https://github.com"),
      ...(typeof doc.githubBackend === "string" && doc.githubBackend.trim()
        ? { githubBackend: doc.githubBackend.trim() }
        : {}),
      live: String(doc.live || "https://example.com"),
      isCustom: true,
      order: typeof doc.order === "number" ? doc.order : undefined,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
    }));
  } catch (error) {
    console.error("Failed to fetch custom projects:", error);
    return [];
  }
}

export async function getMergedProjects(): Promise<StoredProject[]> {
  const db = await getOptionalPortfolioDb();
  if (db) {
    try {
      const docs = await db
        .collection("projects")
        .find({})
        .sort({ order: 1, createdAt: -1 })
        .toArray();

      if (docs.length > 0) {
        const mapped: StoredProject[] = docs.map((doc) => ({
          id: doc._id.toString(),
          slug: String(doc.slug || ""),
          title: String(doc.title || ""),
          shortTitle: String(doc.shortTitle || doc.title || ""),
          tagline: String(doc.tagline || doc.desc || ""),
          category: String(doc.category || "Web Application"),
          tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
          desc: String(doc.desc || ""),
          overview: String(doc.overview || doc.desc || ""),
          highlights: Array.isArray(doc.highlights) ? doc.highlights : [],
          techDetails: Array.isArray(doc.techDetails) ? doc.techDetails : [],
          image: String(doc.image || "/logo.jpg"),
          github: String(doc.github || "https://github.com"),
          ...(typeof doc.githubBackend === "string" && doc.githubBackend.trim()
            ? { githubBackend: doc.githubBackend.trim() }
            : {}),
          live: String(doc.live || "https://example.com"),
          isCustom: true,
          order: typeof doc.order === "number" ? doc.order : undefined,
          createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
        }));

        // Newly added admin items (no numeric order) appear first, followed by ordered items
        const unordered = mapped.filter((item) => typeof item.order !== "number");
        const ordered = mapped
          .filter((item) => typeof item.order === "number")
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        return [...unordered, ...ordered];
      }
    } catch (error) {
      console.error("Failed to fetch projects from MongoDB:", error);
    }
  }

  return staticProjects.map((item) => ({ ...item, isCustom: false }));
}

export async function getMergedProjectBySlug(slug: string): Promise<StoredProject | undefined> {
  const all = await getMergedProjects();
  return all.find((project) => project.slug === slug);
}

export async function getAdjacentMergedProjects(slug: string): Promise<{
  prev: StoredProject | null;
  next: StoredProject | null;
  index: number;
  total: number;
}> {
  const all = await getMergedProjects();
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return { prev: null, next: null, index: -1, total: all.length };
  }

  return {
    prev: index > 0 ? all[index - 1] : all[all.length - 1],
    next: index < all.length - 1 ? all[index + 1] : all[0],
    index,
    total: all.length,
  };
}

export async function getCustomTechnologies(): Promise<CustomTechnology[]> {
  const db = await getOptionalPortfolioDb();
  if (!db) return [];

  try {
    const docs = await db
      .collection("technologies")
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .toArray();

    const unordered = docs.filter((doc) => typeof doc.order !== "number");
    const ordered = docs
      .filter((doc) => typeof doc.order === "number")
      .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));

    return [...unordered, ...ordered].map((doc) => ({
      id: doc._id.toString(),
      name: String(doc.name || ""),
      category: (doc.category as TechCategory) || "Frontend",
      color: String(doc.color || "#38BDF8"),
      iconKey: String(doc.iconKey || "code"),
      order: typeof doc.order === "number" ? doc.order : undefined,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
    }));
  } catch (error) {
    console.error("Failed to fetch custom technologies:", error);
    return [];
  }
}

export async function getTimelineData(): Promise<{
  experiences: TimelineEntry[];
  educations: TimelineEntry[];
}> {
  const db = await getOptionalPortfolioDb();
  if (!db) return defaultTimeline;

  try {
    const docs = await db.collection("timeline").find({}).sort({ order: 1 }).toArray();
    if (docs.length === 0) return defaultTimeline;

    const mapped: TimelineEntry[] = docs.map((doc) => ({
      id: doc._id.toString(),
      type: doc.type === "education" ? "education" : "experience",
      title: String(doc.title || ""),
      company: String(doc.company || ""),
      period: String(doc.period || ""),
      desc: String(doc.desc || ""),
      side: doc.side === "right" ? "right" : "left",
      order: typeof doc.order === "number" ? doc.order : 0,
    }));

    return {
      experiences: mapped.filter((item) => item.type === "experience"),
      educations: mapped.filter((item) => item.type === "education"),
    };
  } catch (error) {
    console.error("Failed to fetch timeline from MongoDB:", error);
    return defaultTimeline;
  }
}

export async function getCertificationsData(): Promise<CertificationEntry[]> {
  const db = await getOptionalPortfolioDb();
  if (!db) return [defaultCertification];

  try {
    const docs = await db.collection("certifications").find({}).toArray();
    if (docs.length === 0) return [defaultCertification];

    return docs.map((doc) => ({
      id: doc._id.toString(),
      certificateId: String(doc.certificateId || ""),
      title: String(doc.title || ""),
      level: String(doc.level || ""),
      batch: String(doc.batch || ""),
      awardedTo: String(doc.awardedTo || ""),
      issuer: String(doc.issuer || ""),
      instructor: String(doc.instructor || ""),
      duration: String(doc.duration || ""),
      image: String(doc.image || "/programming-hero-certificate.png"),
      pdf: String(doc.pdf || "/programming-hero-certificate.pdf"),
      skills: Array.isArray(doc.skills) ? doc.skills.map(String) : [],
    }));
  } catch (error) {
    console.error("Failed to fetch certifications from MongoDB:", error);
    return [defaultCertification];
  }
}

export async function getProfileData(): Promise<ProfileEntry> {
  const db = await getOptionalPortfolioDb();
  if (!db) return defaultProfile;

  try {
    const doc = await db.collection("profile").findOne({ key: "owner" });
    if (!doc) return defaultProfile;

    return {
      name: String(doc.name || defaultProfile.name),
      headline: String(doc.headline || defaultProfile.headline),
      bio: String(doc.bio || defaultProfile.bio),
      professionalSummary: String(
        doc.professionalSummary || defaultProfile.professionalSummary
      ),
      developmentInterests: Array.isArray(doc.developmentInterests)
        ? doc.developmentInterests.map(String)
        : defaultProfile.developmentInterests,
      careerInterests: Array.isArray(doc.careerInterests)
        ? doc.careerInterests.map(String)
        : defaultProfile.careerInterests,
      location: String(doc.location || defaultProfile.location),
      email: String(doc.email || defaultProfile.email),
      github: String(doc.github || defaultProfile.github),
      linkedin: String(doc.linkedin || defaultProfile.linkedin),
      availability: String(doc.availability || defaultProfile.availability),
      projectsCompleted: String(doc.projectsCompleted || defaultProfile.projectsCompleted),
    };
  } catch (error) {
    console.error("Failed to fetch profile from MongoDB:", error);
    return defaultProfile;
  }
}


export interface ContactMessageEntry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export async function getContactMessages(): Promise<ContactMessageEntry[]> {
  const db = await getOptionalPortfolioDb();
  if (!db) return [];

  try {
    const docs = await db
      .collection("contacts")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return docs.map((doc) => ({
      id: doc._id.toString(),
      name: String(doc.name || ""),
      email: String(doc.email || ""),
      subject: String(doc.subject || ""),
      message: String(doc.message || ""),
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Failed to fetch contact messages:", error);
    return [];
  }
}


export interface NormalizedSkill {
  name: string;
  category: TechCategory;
  relatedProjects: string[];
}

export const DEFAULT_SKILLS: { name: string; category: TechCategory }[] = [
  { name: "TypeScript", category: "Frontend" },
  { name: "JavaScript", category: "Frontend" },
  { name: "HTML5", category: "Frontend" },
  { name: "CSS3", category: "Frontend" },
  { name: "React", category: "Frontend" },
  { name: "Next.js", category: "Frontend" },
  { name: "Tailwind CSS", category: "Frontend" },
  { name: "Node.js", category: "Backend/DB" },
  { name: "Express", category: "Backend/DB" },
  { name: "MongoDB", category: "Backend/DB" },
  { name: "Git", category: "Tools" },
  { name: "GitHub", category: "Tools" },
  { name: "Antigravity", category: "AI & Prompts" },
  { name: "Claude Code Terminal", category: "AI & Prompts" },
  { name: "Cursor", category: "AI & Prompts" },
  { name: "Codex", category: "AI & Prompts" },
  { name: "Kimi", category: "AI & Prompts" },
  { name: "ChatGPT", category: "AI & Prompts" },
  { name: "Gemini", category: "AI & Prompts" },
];

export async function getTechnologiesData(category?: TechCategory): Promise<NormalizedSkill[]> {
  const [customTechs, allProjects] = await Promise.all([
    getCustomTechnologies(),
    getMergedProjects(),
  ]);

  const baseList =
    customTechs.length > 0
      ? customTechs.map((t) => ({ name: t.name, category: t.category }))
      : DEFAULT_SKILLS;

  const filtered = category ? baseList.filter((t) => t.category === category) : baseList;

  return filtered.map((tech) => {
    const lower = tech.name.toLowerCase();
    const relatedProjects = allProjects
      .filter((p) =>
        p.tags.some(
          (tag) =>
            tag.toLowerCase() === lower ||
            tag.toLowerCase().includes(lower) ||
            lower.includes(tag.toLowerCase().replace(/\.js$/i, ""))
        )
      )
      .map((p) => p.shortTitle);

    return {
      name: tech.name,
      category: tech.category,
      relatedProjects,
    };
  });
}

export async function getProjectDetailsByQuery(queryOrSlug: string): Promise<StoredProject | null> {
  const q = queryOrSlug.trim().toLowerCase();
  if (!q) return null;

  const all = await getMergedProjects();
  const exact = all.find(
    (p) => p.slug.toLowerCase() === q || p.shortTitle.toLowerCase() === q
  );
  if (exact) return exact;

  return (
    all.find(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    ) || null
  );
}

export interface JobMatchResult {
  matchedSkills: NormalizedSkill[];
  relevantProjects: {
    shortTitle: string;
    title: string;
    category: string;
    matchedTags: string[];
    detailPath: string;
    github: string;
    live: string;
  }[];
  unverifiedKeywords: string[];
  note: string;
}

export async function matchProjectsToRequirements(
  requirementsText: string
): Promise<JobMatchResult> {
  const q = requirementsText.toLowerCase();
  const [skills, allProjects] = await Promise.all([
    getTechnologiesData(),
    getMergedProjects(),
  ]);

  const matchedSkills = skills.filter((s) => q.includes(s.name.toLowerCase()));

  const words = q
    .replace(/[^a-z0-9.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const scored = allProjects
    .map((p) => {
      const haystack = `${p.title} ${p.category} ${p.tagline} ${p.desc} ${p.tags.join(" ")}`.toLowerCase();
      const matchedTags = p.tags.filter((t) => q.includes(t.toLowerCase()));
      const wordHits = words.filter((w) => haystack.includes(w)).length;
      return { project: p, score: matchedTags.length * 3 + wordHits, matchedTags };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const commonUnlistedTech = [
    "python",
    "django",
    "flask",
    "postgresql",
    "mysql",
    "docker",
    "kubernetes",
    "aws",
    "graphql",
    "java",
    "spring",
    "go",
    "rust",
    "angular",
    "vue",
  ];
  const knownLower = new Set(skills.map((s) => s.name.toLowerCase()));
  const unverifiedKeywords = commonUnlistedTech.filter(
    (kw) => q.includes(kw) && !knownLower.has(kw)
  );

  return {
    matchedSkills,
    relevantProjects: scored.map(({ project: p, matchedTags }) => ({
      shortTitle: p.shortTitle,
      title: p.title,
      category: p.category,
      matchedTags,
      detailPath: `/projects/${p.slug}`,
      github: p.github,
      live: p.live,
    })),
    unverifiedKeywords,
    note: "All matches are grounded strictly in documented portfolio projects and skills. Years of professional employment or unlisted technologies cannot be verified.",
  };
}
