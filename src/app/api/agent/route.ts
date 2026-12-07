import { NextResponse } from "next/server";
import { streamText, tool, stepCountIs } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import {
  getCertificationsData,
  getCustomTechnologies,
  getMergedProjects,
  getOptionalPortfolioDb,
  getProfileData,
  getTimelineData,
  type CertificationEntry,
  type ProfileEntry,
  type StoredProject,
  type TimelineEntry,
} from "@/lib/portfolioData";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const BUILT_IN_SKILLS = [
  "TypeScript",
  "JavaScript",
  "HTML5",
  "CSS3",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "Git",
  "GitHub",
  "Antigravity",
  "Claude Code Terminal",
  "Cursor",
  "Codex",
  "Kimi",
  "ChatGPT",
  "Gemini",
];

function buildFallbackReply(
  query: string,
  projects: StoredProject[],
  techNames: string[],
  profile: ProfileEntry,
  timeline: { experiences: TimelineEntry[]; educations: TimelineEntry[] },
  certifications: CertificationEntry[]
): string {
  const q = query.toLowerCase();
  const primaryCert = certifications[0];

  const matchedProject = projects.find(
    (p) =>
      q.includes(p.shortTitle.toLowerCase()) ||
      q.includes(p.slug.toLowerCase())
  );

  if (matchedProject) {
    return `**${matchedProject.title}** (${matchedProject.category})\n\n${matchedProject.desc}\n\nTech stack: ${matchedProject.tags.join(", ")}\n\nGitHub: ${matchedProject.github}\nLive Demo: ${matchedProject.live}`;
  }

  // Smart Project & Tech Recommender for job descriptions, ideas, or tech queries
  const isRecommendationQuery =
    /\b(recommend|suggest|looking for|need a|build a|want a|similar|match|best project|with|using)\b/.test(
      q
    );

  if (isRecommendationQuery) {
    const words = q
      .replace(/[^a-z0-9.\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    const scored = projects
      .map((p) => {
        const haystack = `${p.title} ${p.category} ${p.tagline} ${p.desc} ${p.tags.join(" ")}`.toLowerCase();
        const matchedTags = p.tags.filter((t) => q.includes(t.toLowerCase()));
        const wordHits = words.filter((w) => haystack.includes(w)).length;
        return { project: p, score: matchedTags.length * 3 + wordHits, matchedTags };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length > 0) {
      const list = scored
        .map(({ project: p, matchedTags }) => {
          const reason =
            matchedTags.length > 0
              ? `Matched stack: ${matchedTags.join(", ")}`
              : `Category: ${p.category}`;
          return `• **${p.shortTitle}** (${reason}) — ${p.tagline}\n  GitHub: ${p.github}\n  Live Demo: ${p.live}`;
        })
        .join("\n\n");

      return `Based on your requirements, here are the best-matching projects from **${profile.name}**'s database:\n\n${list}`;
    }
  }

  if (q.includes("contact") || q.includes("hire") || q.includes("email") || q.includes("reach")) {
    return `You can reach ${profile.name} at **${profile.email}**, connect on LinkedIn or GitHub, or send a message directly through the Contact form. Status: ${profile.availability}.`;
  }

  if (q.includes("resume") || q.includes("cv")) {
    return "You can view or download Kibriya Amit's resume directly at /resume.pdf.";
  }

  if (q.includes("certif") || q.includes("programming hero") || q.includes("course")) {
    if (!primaryCert) {
      return "Certification details are available in the Certifications section.";
    }
    return `${profile.name} completed the **${primaryCert.title}** (${primaryCert.level}) from **${primaryCert.issuer}** (${primaryCert.batch}, ID: ${primaryCert.certificateId}, ${primaryCert.duration}), instructed by ${primaryCert.instructor}.`;
  }

  if (q.includes("skill") || q.includes("tech") || q.includes("stack") || q.includes("know")) {
    return `Kibriya works across the full stack:\n• **Frontend**: TypeScript, JavaScript, React, Next.js, Tailwind CSS, HTML5, CSS3\n• **Backend & DB**: Node.js, Express, MongoDB\n• **Tools & AI**: Git, GitHub, Antigravity, Cursor, Claude Code, ChatGPT, Gemini\n\nTotal listed technologies: ${techNames.length}.`;
  }

  if (q.includes("project") || q.includes("work") || q.includes("build") || q.includes("portfolio")) {
    const topThree = projects
      .slice(0, 3)
      .map(
        (p) =>
          `• **${p.shortTitle}** — ${p.tagline}\n  GitHub: ${p.github}\n  Live Demo: ${p.live}`
      )
      .join("\n\n");
    return `Kibriya has **${projects.length} featured projects** in his portfolio, including:\n\n${topThree}`;
  }

  if (q.includes("education") || q.includes("experience") || q.includes("about") || q.includes("who")) {
    const exp = timeline.experiences[0];
    const expLine = exp ? `\n• **Current Role**: ${exp.title} (${exp.period})` : "";
    const certLine = primaryCert
      ? `\n• **Training**: ${primaryCert.title} at ${primaryCert.issuer} (${primaryCert.batch})`
      : "";
    return `**${profile.name}** is a ${profile.headline} based in ${profile.location}.${expLine}${certLine}\n• **Bio**: ${profile.bio}`;
  }

  if (/^(hi|hello|hey|assalamu|salam|yo)\b/.test(q)) {
    return `Hey there! Welcome to **${profile.name}**'s portfolio. What would you like to explore—his **projects**, **tech stack**, **Programming Hero certificate**, or **contact info**?`;
  }

  if (q.includes("how are you") || q.includes("how r u") || q.includes("how's it going")) {
    return `Doing great, thanks for asking! I'm here to help you learn about **${profile.name}**'s work. Want to see his latest full-stack projects or tech stack?`;
  }

  if (q.includes("thank") || q.includes("thx")) {
    return "You're welcome! Let me know if you'd like to check out any specific project or reach out to Kibriya.";
  }

  return `I can help with anything on **${profile.name}**'s portfolio—ask about a specific project (like **Gigly**, **TutorFlux**, or **DigiTools**), his **skills**, **certificate**, **resume**, or **contact details**.`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: unknown;
      history?: unknown;
    };

    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: "Message is too long (max 1000 characters)." },
        { status: 400 }
      );
    }

    const geminiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (geminiKey) {
      try {
        const google = createGoogleGenerativeAI({ apiKey: geminiKey });

        const historyList: ChatMessage[] = Array.isArray(body.history)
          ? body.history
              .filter(
                (m): m is ChatMessage =>
                  typeof m === "object" &&
                  m !== null &&
                  ((m as ChatMessage).role === "user" || (m as ChatMessage).role === "assistant") &&
                  typeof (m as ChatMessage).content === "string"
              )
              .slice(-8)
          : [];

        const result = streamText({
          model: google("gemini-2.5-pro"),
          providerOptions: {
            google: {
              thinkingConfig: {
                thinkingBudget: 8192,
              },
            },
          },
          system: `You are Kibriya Amit's personal AI assistant.
- You can think independently and answer any general, coding, technical, or everyday question thoughtfully and clearly.
- Whenever the visitor asks about Kibriya Amit (his projects, technologies, bio, timeline, certificate, or sending a contact message), use your MongoDB tools to look up live data and never invent projects or credentials.
- Whenever someone asks about a project, provide the project details followed by its GitHub link and Live Demo link.
- If a visitor describes a project idea, job requirement, or tech stack, recommend the best-matching projects and technologies from MongoDB with a brief reason why each fits.
Keep responses concise, natural, and well-formatted.`,
          messages: [
            ...historyList.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            { role: "user" as const, content: message },
          ],
          stopWhen: stepCountIs(4),
          tools: {
            getProjects: tool({
              description: "Search or list Kibriya Amit's portfolio projects from MongoDB.",
              inputSchema: z.object({
                query: z.string().optional().describe("Optional keyword or tech tag to filter projects"),
              }),
              execute: async ({ query }) => {
                const all = await getMergedProjects();
                const q = query?.trim().toLowerCase();
                const filtered = q
                  ? all.filter(
                      (p) =>
                        p.title.toLowerCase().includes(q) ||
                        p.shortTitle.toLowerCase().includes(q) ||
                        p.desc.toLowerCase().includes(q) ||
                        p.tags.some((t) => t.toLowerCase().includes(q))
                    )
                  : all;

                return {
                  total: filtered.length,
                  projects: filtered.slice(0, 8).map((p) => ({
                    title: p.title,
                    shortTitle: p.shortTitle,
                    category: p.category,
                    tags: p.tags,
                    desc: p.desc,
                    detailPath: `/projects/${p.slug}`,
                    live: p.live,
                    github: p.github,
                  })),
                };
              },
            }),

            getTechnologies: tool({
              description: "List Kibriya Amit's technologies and skills from MongoDB.",
              inputSchema: z.object({
                category: z
                  .enum(["Frontend", "Backend/DB", "Tools", "AI & Prompts"])
                  .optional()
                  .describe("Optional category filter"),
              }),
              execute: async ({ category }) => {
                const customTechs = await getCustomTechnologies();
                if (customTechs.length > 0) {
                  const list = category
                    ? customTechs.filter((t) => t.category === category)
                    : customTechs;
                  return {
                    source: "database",
                    count: list.length,
                    technologies: list.map((t) => ({ name: t.name, category: t.category })),
                  };
                }
                return {
                  source: "default",
                  count: BUILT_IN_SKILLS.length,
                  technologies: BUILT_IN_SKILLS.map((name) => ({ name })),
                };
              },
            }),

            getAboutMe: tool({
              description:
                "Get Kibriya Amit's profile, bio, location, availability, contact details, timeline, and Programming Hero certificate from MongoDB.",
              inputSchema: z.object({}),
              execute: async () => {
                const [profile, timeline, certifications] = await Promise.all([
                  getProfileData(),
                  getTimelineData(),
                  getCertificationsData(),
                ]);
                return {
                  profile,
                  timeline,
                  certifications,
                  resumePath: "/resume.pdf",
                };
              },
            }),

            saveContactMessage: tool({
              description:
                "Save a visitor's contact message directly into Kibriya Amit's MongoDB contacts inbox.",
              inputSchema: z.object({
                name: z.string().min(1),
                email: z.string().email(),
                subject: z.string().optional(),
                message: z.string().min(1),
              }),
              execute: async ({ name, email, subject, message: bodyText }) => {
                const db = await getOptionalPortfolioDb();
                if (!db) {
                  return { saved: false, reason: "Database is currently offline." };
                }
                const res = await db.collection("contacts").insertOne({
                  name,
                  email,
                  subject: subject || "Sent via Portfolio AI Assistant",
                  message: bodyText,
                  createdAt: new Date(),
                });
                return { saved: true, id: res.insertedId.toString() };
              },
            }),
          },
        });

        const reader = result.textStream.getReader();
        const firstChunk = await reader.read();

        if (!firstChunk.done && firstChunk.value) {
          const encoder = new TextEncoder();
          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                controller.enqueue(encoder.encode(firstChunk.value));
                while (true) {
                  const { value, done } = await reader.read();
                  if (done) break;
                  if (value) controller.enqueue(encoder.encode(value));
                }
                controller.close();
              } catch (streamErr) {
                controller.error(streamErr);
              }
            },
          });

          return new NextResponse(stream, {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      } catch (err) {
        console.error("Vercel AI SDK streaming error, using fallback:", err);
      }
    }

    const [projects, customTechs, profile, timeline, certifications] = await Promise.all([
      getMergedProjects(),
      getCustomTechnologies(),
      getProfileData(),
      getTimelineData(),
      getCertificationsData(),
    ]);

    const techNames = Array.from(
      new Set([...customTechs.map((t) => t.name), ...BUILT_IN_SKILLS])
    );

    const fallbackText = buildFallbackReply(
      message,
      projects,
      techNames,
      profile,
      timeline,
      certifications
    );

    return new NextResponse(fallbackText, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process message." },
      { status: 500 }
    );
  }
}
