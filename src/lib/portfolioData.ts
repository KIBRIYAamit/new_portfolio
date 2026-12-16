import { projects as staticProjects, type ProjectItem } from "@/data/projects";

export type TechCategory =
  | "Frontend"
  | "Backend"
  | "Database"
  | "Tools"
  | "AI & Prompts";

const DATABASE_TECH_NAMES = new Set([
  "mongodb",
  "postgresql",
  "postgres",
  "mysql",
  "sqlite",
  "redis",
  "prisma",
  "supabase",
  "firebase",
  "mongoose",
]);

function normalizeTechCategory(rawCategory: unknown, name: string): TechCategory {
  const cat = String(rawCategory || "").trim();
  if (
    cat === "Frontend" ||
    cat === "Backend" ||
    cat === "Database" ||
    cat === "Tools" ||
    cat === "AI & Prompts"
  ) {
    return cat;
  }
  if (cat === "Backend/DB") {
    return DATABASE_TECH_NAMES.has(name.trim().toLowerCase()) ? "Database" : "Backend";
  }
  return "Frontend";
}

export interface CustomTechnology {
  id: string;
  name: string;
  category: TechCategory;
  color: string;
  iconKey: string;
  iconUrl?: string;
  mediaKey?: string;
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

export function mapProjectDoc(doc: Record<string, unknown>): StoredProject {
  const rawId = doc._id as { toString?: () => string } | undefined;
  return {
    id: rawId?.toString ? rawId.toString() : undefined,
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
    ...(typeof doc.problem === "string" ? { problem: doc.problem } : {}),
    ...(typeof doc.solution === "string" ? { solution: doc.solution } : {}),
    ...(typeof doc.status === "string"
      ? { status: doc.status as StoredProject["status"] }
      : {}),
    ...(doc.architecture && typeof doc.architecture === "object"
      ? { architecture: doc.architecture as StoredProject["architecture"] }
      : {}),
    ...(Array.isArray(doc.technicalChallenges)
      ? {
          technicalChallenges:
            doc.technicalChallenges as StoredProject["technicalChallenges"],
        }
      : {}),
    ...(Array.isArray(doc.myContribution)
      ? { myContribution: doc.myContribution.map(String) }
      : {}),
    ...(Array.isArray(doc.learningOutcomes)
      ? { learningOutcomes: doc.learningOutcomes.map(String) }
      : {}),
    isCustom: true,
    order: typeof doc.order === "number" ? doc.order : undefined,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
  };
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

    return docs.map((doc) => mapProjectDoc(doc as Record<string, unknown>));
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
        const mapped = docs.map((doc) => mapProjectDoc(doc as Record<string, unknown>));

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

    return [...unordered, ...ordered].map((doc) => {
      const name = String(doc.name || "");
      return {
        id: doc._id.toString(),
        name,
        category: normalizeTechCategory(doc.category, name),
        color: String(doc.color || "#38BDF8"),
        iconKey: String(doc.iconKey || "code"),
        ...(typeof doc.iconUrl === "string" && doc.iconUrl.trim()
          ? { iconUrl: doc.iconUrl.trim() }
          : {}),
        ...(typeof doc.mediaKey === "string" && doc.mediaKey.trim()
          ? { mediaKey: doc.mediaKey.trim() }
          : {}),
        order: typeof doc.order === "number" ? doc.order : undefined,
        createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
      };
    });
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
  { name: "Node.js", category: "Backend" },
  { name: "Express", category: "Backend" },
  { name: "MongoDB", category: "Database" },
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

  // Merge DB technologies with DEFAULT_SKILLS so partial DB records never erase built-in skills
  const mergedMap = new Map<string, { name: string; category: TechCategory }>();
  for (const s of DEFAULT_SKILLS) {
    mergedMap.set(s.name.toLowerCase(), s);
  }
  for (const t of customTechs) {
    mergedMap.set(t.name.toLowerCase(), { name: t.name, category: t.category });
  }

  const baseList = Array.from(mergedMap.values());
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
    matchedFeatures: string[];
    evidence: string;
    detailPath: string;
    github: string;
    live: string;
  }[];
  unverifiedKeywords: string[];
  overallAssessment: string;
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
      const featureText = p.highlights.map((h) => `${h.title} ${h.description}`).join(" ");
      const haystack = `${p.title} ${p.category} ${p.tagline} ${p.desc} ${featureText} ${p.tags.join(" ")}`.toLowerCase();
      const matchedTags = p.tags.filter((t) => q.includes(t.toLowerCase()));
      const matchedFeatures = p.highlights
        .filter((h) => words.some((w) => `${h.title} ${h.description}`.toLowerCase().includes(w)))
        .map((h) => h.title);
      const wordHits = words.filter((w) => haystack.includes(w)).length;
      return {
        project: p,
        score: matchedTags.length * 3 + matchedFeatures.length * 2 + wordHits,
        matchedTags,
        matchedFeatures,
      };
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

  const relevantProjects = scored.map(({ project: p, matchedTags, matchedFeatures }) => ({
    shortTitle: p.shortTitle,
    title: p.title,
    category: p.category,
    matchedTags,
    matchedFeatures,
    evidence: p.problem
      ? `${p.problem} Implemented with ${p.tags.join(", ")}.`
      : p.desc,
    detailPath: `/projects/${p.slug}`,
    github: p.github,
    live: p.live,
  }));

  const overallAssessment =
    relevantProjects.length > 0
      ? `Found ${matchedSkills.length} matching documented skills and ${relevantProjects.length} relevant projects.`
      : "No direct project match found for these requirements in the portfolio.";

  return {
    matchedSkills,
    relevantProjects,
    unverifiedKeywords,
    overallAssessment,
    note: "All matches are grounded strictly in documented portfolio projects and skills. Years of professional employment or unlisted technologies cannot be verified.",
  };
}
