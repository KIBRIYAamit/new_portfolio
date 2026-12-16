import { NextResponse } from "next/server";
import { streamText, tool, stepCountIs } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { AGENT_SYSTEM_PROMPT } from "@/lib/agentPrompt";
import { saveContactSubmission } from "@/lib/contactService";
import {
  getCertificationsData,
  getMergedProjects,
  getProfileData,
  getProjectDetailsByQuery,
  getTechnologiesData,
  getTimelineData,
  matchProjectsToRequirements,
  type CertificationEntry,
  type NormalizedSkill,
  type ProfileEntry,
  type StoredProject,
  type TimelineEntry,
} from "@/lib/portfolioData";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function buildFallbackReply(
  query: string,
  projects: StoredProject[],
  skills: NormalizedSkill[],
  profile: ProfileEntry,
  timeline: { experiences: TimelineEntry[]; educations: TimelineEntry[] },
  certifications: CertificationEntry[]
): Promise<string> {
  const q = query.toLowerCase();
  const primaryCert = certifications[0];

  const matchedProject = projects.find(
    (p) =>
      q.includes(p.shortTitle.toLowerCase()) ||
      q.includes(p.slug.toLowerCase())
  );

  if (matchedProject) {
    const detailed = (await getProjectDetailsByQuery(matchedProject.slug)) || matchedProject;
    const problemLine = detailed.problem ? `\n\n**Problem**: ${detailed.problem}` : "";
    const contribLine =
      detailed.myContribution && detailed.myContribution.length > 0
        ? `\n**Contribution**: ${detailed.myContribution[0]}`
        : "";
    return `**${detailed.title}** (${detailed.category})${problemLine}\n\n${detailed.desc}${contribLine}\n\nTech stack: ${detailed.tags.join(", ")}\n\nGitHub: ${detailed.github}\nLive Demo: ${detailed.live}`;
  }

  const isRecommendationQuery =
    /\b(recommend|suggest|looking for|need a|build a|want a|similar|match|best project|with|using)\b/.test(
      q
    );

  if (isRecommendationQuery) {
    const match = await matchProjectsToRequirements(query);
    if (match.relevantProjects.length > 0) {
      const list = match.relevantProjects
        .slice(0, 3)
        .map((p) => {
          const reason =
            p.matchedTags.length > 0
              ? `Matched stack: ${p.matchedTags.join(", ")}`
              : `Category: ${p.category}`;
          return `• **${p.shortTitle}** (${reason}) — ${p.evidence}\n  GitHub: ${p.github}\n  Live Demo: ${p.live}`;
        })
        .join("\n\n");
      const gapNote =
        match.unverifiedKeywords.length > 0
          ? `\n\nUnverified requirements: ${match.unverifiedKeywords.join(", ")}`
          : "";
      return `Based on your requirements, here are the best-matching projects from **${profile.name}**'s database:\n\n${list}${gapNote}`;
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
    const engineering = skills
      .filter((s) => s.category !== "AI & Prompts")
      .map((s) => s.name);
    const aiTools = skills
      .filter((s) => s.category === "AI & Prompts")
      .map((s) => s.name);
    return `${profile.name}'s documented stack:\n• **Engineering Technologies**: ${engineering.join(", ")}\n• **AI-Assisted Tools**: ${aiTools.join(", ")}\n\nTotal listed: ${skills.length}.`;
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
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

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

        const rawHistory: ChatMessage[] = Array.isArray(body.history)
          ? body.history
              .filter(
                (m): m is ChatMessage =>
                  typeof m === "object" &&
                  m !== null &&
                  ((m as ChatMessage).role === "user" || (m as ChatMessage).role === "assistant") &&
                  typeof (m as ChatMessage).content === "string" &&
                  (m as ChatMessage).content.trim().length > 0 &&
                  (m as ChatMessage).content.length <= 2000
              )
              .slice(-8)
          : [];

        const lastHistory = rawHistory[rawHistory.length - 1];
        const historyList =
          lastHistory &&
          lastHistory.role === "user" &&
          lastHistory.content.trim() === message
            ? rawHistory.slice(0, -1)
            : rawHistory;

        const result = streamText({
          model: google("gemini-2.5-pro"),
          providerOptions: {
            google: {
              thinkingConfig: {
                thinkingBudget: 8192,
              },
            },
          },
          system: AGENT_SYSTEM_PROMPT,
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
              description: "List or search Kibriya Amit's portfolio project summaries.",
              inputSchema: z.object({
                query: z.string().optional().describe("Optional keyword or tech tag"),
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
                    slug: p.slug,
                    title: p.title,
                    shortTitle: p.shortTitle,
                    category: p.category,
                    tags: p.tags,
                    tagline: p.tagline,
                    github: p.github,
                    githubBackend: p.githubBackend,
                    live: p.live,
                    detailPath: `/projects/${p.slug}`,
                  })),
                };
              },
            }),

            getProjectDetails: tool({
              description:
                "Retrieve complete deep technical documentation for a specific project (problem, solution, architecture, challenges, personal contribution, links).",
              inputSchema: z.object({
                projectNameOrSlug: z.string().min(1).describe("Project name or slug"),
              }),
              execute: async ({ projectNameOrSlug }) => {
                const project = await getProjectDetailsByQuery(projectNameOrSlug);
                if (!project) {
                  return { found: false, message: "Project not found in portfolio." };
                }
                return { found: true, project };
              },
            }),

            getTechnologies: tool({
              description:
                "Retrieve categorized technical skills with related projects from the portfolio knowledge base.",
              inputSchema: z.object({
                category: z
                  .enum(["Frontend", "Backend", "Database", "Tools", "AI & Prompts"])
                  .optional(),
              }),
              execute: async ({ category }) => {
                const skills = await getTechnologiesData(category);
                return { count: skills.length, skills };
              },
            }),

            getAboutMe: tool({
              description:
                "Retrieve Kibriya Amit's verified profile, bio, career interests, timeline (experience & education), and Programming Hero certificate.",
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

            matchProjectsToRequirements: tool({
              description:
                "Match a job description or technical requirement list against Kibriya Amit's documented skills and projects, identifying strong matches and unverified gaps.",
              inputSchema: z.object({
                requirements: z.string().min(3).describe("Job description or requirements text"),
              }),
              execute: async ({ requirements }) => {
                return matchProjectsToRequirements(requirements);
              },
            }),

            saveContactMessage: tool({
              description:
                "Save a visitor's contact message directly into Kibriya Amit's MongoDB contacts inbox after explicit visitor confirmation.",
              inputSchema: z.object({
                name: z.string().min(1).max(120),
                email: z.string().email().max(160),
                subject: z.string().max(200).optional(),
                message: z.string().min(1).max(2000),
                confirmed: z.boolean().describe("Must be true only after visitor explicitly confirms"),
              }),
              execute: async ({ name, email, subject, message: bodyText, confirmed }) => {
                if (!confirmed) {
                  return {
                    saved: false,
                    reason: "Visitor confirmation is required before submitting.",
                  };
                }
                const res = await saveContactSubmission({
                  name,
                  email,
                  subject: subject || "Sent via Portfolio AI Assistant",
                  message: bodyText,
                });
                return res.ok
                  ? { saved: true, id: res.id }
                  : { saved: false, reason: res.error };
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

    const [projects, skills, profile, timeline, certifications] = await Promise.all([
      getMergedProjects(),
      getTechnologiesData(),
      getProfileData(),
      getTimelineData(),
      getCertificationsData(),
    ]);

    const fallbackText = await buildFallbackReply(
      message,
      projects,
      skills,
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
