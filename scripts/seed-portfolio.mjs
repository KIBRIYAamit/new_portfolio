import fs from "node:fs";
import path from "node:path";
import { Binary, MongoClient } from "mongodb";

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".svg") return "image/svg+xml";
  return "application/octet-stream";
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

const projectsPath = path.resolve(process.cwd(), "src/data/projects.json");
const publicDir = path.resolve(process.cwd(), "public");
const projects = JSON.parse(fs.readFileSync(projectsPath, "utf8"));

const technologies = [
  { name: "TypeScript", color: "#3178C6", category: "Frontend", iconKey: "code" },
  { name: "JavaScript", color: "#F7DF1E", category: "Frontend", iconKey: "code" },
  { name: "HTML5", color: "#E34F26", category: "Frontend", iconKey: "code" },
  { name: "CSS3", color: "#1572B6", category: "Frontend", iconKey: "layers" },
  { name: "React", color: "#61DAFB", category: "Frontend", iconKey: "code" },
  { name: "Next.js", color: "#ffffff", category: "Frontend", iconKey: "globe" },
  { name: "Tailwind CSS", color: "#38BDF8", category: "Frontend", iconKey: "layers" },
  { name: "Node.js", color: "#339933", category: "Backend/DB", iconKey: "server" },
  { name: "Express", color: "#ffffff", category: "Backend/DB", iconKey: "server" },
  { name: "MongoDB", color: "#47A248", category: "Backend/DB", iconKey: "database" },
  { name: "Git", color: "#F05032", category: "Tools", iconKey: "wrench" },
  { name: "GitHub", color: "#ffffff", category: "Tools", iconKey: "terminal" },
  { name: "Antigravity", color: "#a78bfa", category: "AI & Prompts", iconKey: "sparkles" },
  { name: "Claude Code Terminal", color: "#d97706", category: "AI & Prompts", iconKey: "terminal" },
  { name: "Cursor", color: "#60a5fa", category: "AI & Prompts", iconKey: "sparkles" },
  { name: "Codex", color: "#818cf8", category: "AI & Prompts", iconKey: "cloud" },
  { name: "Kimi", color: "#f472b6", category: "AI & Prompts", iconKey: "sparkles" },
  { name: "ChatGPT", color: "#10A37F", category: "AI & Prompts", iconKey: "sparkles" },
  { name: "Gemini", color: "#4285F4", category: "AI & Prompts", iconKey: "sparkles" },
];

const timeline = [
  {
    type: "experience",
    title: "Junior Web Developer",
    company: "Independent Projects & Learning",
    period: "Dec 2025 - Present",
    desc: "Creating responsive web experiences, developing personal projects, and writing clean code daily using HTML, CSS, JavaScript, and Next.js.",
    side: "left",
    order: 0,
  },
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
];

const certifications = [
  {
    certificateId: "WEB13-2508",
    title: "Complete Web Development Course",
    level: "With Excellence • Level 1",
    batch: "Batch-13",
    awardedTo: "Golam Kibriya Amit",
    issuer: "Programming Hero",
    instructor: "Jhankar Mahbub",
    duration: "Jan 01 – Jun 30, 2026",
    image: "/api/media/programming-hero-certificate",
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
  },
];

async function upsertMediaFromPublic(db, key, relativePublicPath, now) {
  const cleanRel = relativePublicPath.replace(/^\/+/, "");
  const fullPath = path.resolve(publicDir, cleanRel);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Image file not found: ${fullPath}`);
  }

  const buffer = fs.readFileSync(fullPath);
  const contentType = getContentType(fullPath);
  const filename = path.basename(fullPath);

  const res = await db.collection("media").updateOne(
    { key },
    {
      $set: {
        key,
        filename,
        contentType,
        size: buffer.byteLength,
        data: new Binary(buffer),
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true }
  );

  return {
    mediaKey: key,
    filename,
    contentType,
    size: buffer.byteLength,
    changed: res.upsertedCount > 0 || res.modifiedCount > 0,
  };
}

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db("portfolio");
    const now = new Date();

    // Ensure helpful indexes
    await db.collection("media").createIndex({ key: 1 }, { unique: true });
    await db.collection("projects").createIndex({ slug: 1 }, { unique: true });
    await db.collection("technologies").createIndex({ name: 1 }, { unique: true });

    let mediaUpserts = 0;
    let projectUpserts = 0;

    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      const mediaInfo = await upsertMediaFromPublic(db, p.slug, p.image, now);
      if (mediaInfo.changed) mediaUpserts++;

      const res = await db.collection("projects").updateOne(
        { slug: p.slug },
        {
          $set: {
            ...p,
            image: `/api/media/${p.slug}`,
            sourceImage: p.image,
            mediaKey: p.slug,
            imageMeta: {
              filename: mediaInfo.filename,
              contentType: mediaInfo.contentType,
              size: mediaInfo.size,
            },
            order: i,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0 || res.modifiedCount > 0) projectUpserts++;
    }

    // Also store certificate preview image in media collection
    const certMedia = await upsertMediaFromPublic(
      db,
      "programming-hero-certificate",
      "/programming-hero-certificate.png",
      now
    );
    if (certMedia.changed) mediaUpserts++;

    let techUpserts = 0;
    for (let i = 0; i < technologies.length; i++) {
      const t = technologies[i];
      const res = await db.collection("technologies").updateOne(
        { name: t.name },
        {
          $set: {
            ...t,
            order: i,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0 || res.modifiedCount > 0) techUpserts++;
    }

    let timelineUpserts = 0;
    for (const entry of timeline) {
      const res = await db.collection("timeline").updateOne(
        { type: entry.type, title: entry.title },
        {
          $set: {
            ...entry,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0 || res.modifiedCount > 0) timelineUpserts++;
    }

    let certUpserts = 0;
    for (const cert of certifications) {
      const res = await db.collection("certifications").updateOne(
        { certificateId: cert.certificateId },
        {
          $set: {
            ...cert,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0 || res.modifiedCount > 0) certUpserts++;
    }

    await db.collection("profile").updateOne(
      { key: "owner" },
      {
        $set: {
          key: "owner",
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
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const counts = {
      media: await db.collection("media").countDocuments(),
      projects: await db.collection("projects").countDocuments(),
      technologies: await db.collection("technologies").countDocuments(),
      timeline: await db.collection("timeline").countDocuments(),
      certifications: await db.collection("certifications").countDocuments(),
      profile: await db.collection("profile").countDocuments(),
      contacts: await db.collection("contacts").countDocuments(),
    };

    console.log("Seed complete:", {
      upsertedOrUpdated: {
        media: mediaUpserts,
        projects: projectUpserts,
        technologies: techUpserts,
        timeline: timelineUpserts,
        certifications: certUpserts,
      },
      collectionTotals: counts,
    });
  } finally {
    await client.close();
  }
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
