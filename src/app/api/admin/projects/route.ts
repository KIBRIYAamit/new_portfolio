import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Binary, ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getCustomProjects, getOptionalPortfolioDb } from "@/lib/portfolioData";
import { projects as staticProjects } from "@/data/projects";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function isSafeImagePath(image: string): boolean {
  if (image.startsWith("/") && !image.startsWith("//")) return true;
  return isSafeHttpUrl(image);
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await getCustomProjects();
  return NextResponse.json({ success: true, data: projects });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database unavailable. Set MONGODB_URI in .env to save projects." },
      { status: 503 }
    );
  }

  try {
    const contentTypeHeader = request.headers.get("content-type") || "";
    let body: Record<string, unknown> = {};
    let uploadedFile: File | null = null;

    if (contentTypeHeader.includes("multipart/form-data")) {
      const formData = await request.formData();
      const getStr = (key: string) => {
        const val = formData.get(key);
        return typeof val === "string" ? val : "";
      };
      body = {
        title: getStr("title"),
        shortTitle: getStr("shortTitle"),
        category: getStr("category"),
        tagline: getStr("tagline"),
        tags: getStr("tags"),
        desc: getStr("desc"),
        overview: getStr("overview"),
        image: getStr("image"),
        github: getStr("github"),
        githubBackend: getStr("githubBackend"),
        live: getStr("live"),
      };
      const fileEntry = formData.get("imageFile");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        uploadedFile = fileEntry;
      }
    } else {
      body = (await request.json()) as Record<string, unknown>;
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const shortTitleInput = typeof body.shortTitle === "string" ? body.shortTitle.trim() : "";
    const category = typeof body.category === "string" && body.category.trim()
      ? body.category.trim()
      : "Full-Stack Web App";
    const taglineInput = typeof body.tagline === "string" ? body.tagline.trim() : "";
    const desc = typeof body.desc === "string" ? body.desc.trim() : "";
    const overviewInput = typeof body.overview === "string" ? body.overview.trim() : "";
    const imageInput = typeof body.image === "string" ? body.image.trim() : "";
    const github = typeof body.github === "string" ? body.github.trim() : "";
    const githubBackend = typeof body.githubBackend === "string" ? body.githubBackend.trim() : "";
    const live = typeof body.live === "string" ? body.live.trim() : "";

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : typeof body.tags === "string"
        ? body.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];

    if (!title || !desc || !github || !live || tags.length === 0) {
      return NextResponse.json(
        { error: "Title, description, tags, GitHub URL, and Live Demo URL are required." },
        { status: 400 }
      );
    }

    if (!uploadedFile && !imageInput) {
      return NextResponse.json(
        { error: "Provide a project image file or image path/URL." },
        { status: 400 }
      );
    }

    if (!uploadedFile && !isSafeImagePath(imageInput)) {
      return NextResponse.json(
        { error: "Image must be a local /path (e.g. /project.png) or an http(s) URL." },
        { status: 400 }
      );
    }

    if (uploadedFile) {
      if (!uploadedFile.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Uploaded file must be an image (PNG, JPG, WebP, etc.)." },
          { status: 400 }
        );
      }
      if (uploadedFile.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Image file must be 5 MB or smaller." },
          { status: 400 }
        );
      }
    }

    if (!isSafeHttpUrl(github) || !isSafeHttpUrl(live)) {
      return NextResponse.json(
        { error: "GitHub and Live Demo must be valid http(s) URLs." },
        { status: 400 }
      );
    }

    if (githubBackend && !isSafeHttpUrl(githubBackend)) {
      return NextResponse.json(
        { error: "GitHub Backend URL must be a valid http(s) URL." },
        { status: 400 }
      );
    }

    const shortTitle = shortTitleInput || title.split(":")[0].trim();
    const baseSlug = toSlug(shortTitle) || toSlug(title) || `project-${Date.now()}`;

    const existingStatic = new Set(staticProjects.map((p) => p.slug));
    const collection = db.collection("projects");
    let slug = baseSlug;
    let suffix = 2;
    while (existingStatic.has(slug) || (await collection.findOne({ slug }))) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    let finalImage = imageInput;
    let mediaKey: string | undefined;
    let imageMeta:
      | { filename: string; contentType: string; size: number }
      | undefined;

    const now = new Date();

    if (uploadedFile) {
      const arrayBuffer = await uploadedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      mediaKey = slug;
      imageMeta = {
        filename: uploadedFile.name || `${slug}.png`,
        contentType: uploadedFile.type || "image/png",
        size: buffer.byteLength,
      };

      await db.collection("media").updateOne(
        { key: mediaKey },
        {
          $set: {
            key: mediaKey,
            filename: imageMeta.filename,
            contentType: imageMeta.contentType,
            size: imageMeta.size,
            data: new Binary(buffer),
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );

      finalImage = `/api/media/${mediaKey}`;
    }

    const tagline = taglineInput || desc;
    const overview = overviewInput || desc;

    const highlights = Array.isArray(body.highlights) && body.highlights.length > 0
      ? body.highlights
      : [
          {
            icon: "rocket_launch",
            title: "Modern Architecture",
            description: `Built with ${tags.slice(0, 3).join(", ")} for responsive, reliable performance.`,
          },
          {
            icon: "devices",
            title: "Responsive Design",
            description: "Clean layout and smooth interaction across desktop and mobile screens.",
          },
        ];

    const techDetails = Array.isArray(body.techDetails) && body.techDetails.length > 0
      ? body.techDetails
      : tags.map((tag) => ({
          name: tag,
          role: `Core ${tag} implementation powering ${shortTitle}`,
        }));

    const doc = {
      slug,
      title,
      shortTitle,
      tagline,
      category,
      tags,
      desc,
      overview,
      highlights,
      techDetails,
      image: finalImage,
      ...(mediaKey ? { mediaKey, imageMeta } : {}),
      github,
      ...(githubBackend ? { githubBackend } : {}),
      live,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(doc);

    revalidatePath("/");
    revalidatePath(`/projects/${slug}`);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...doc,
          id: result.insertedId.toString(),
          isCustom: true,
          createdAt: now.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin Projects POST Error:", error);
    return NextResponse.json(
      { error: "Failed to save project." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database unavailable. Set MONGODB_URI in .env." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Valid project ID is required." }, { status: 400 });
    }

    const existing = await db.collection("projects").findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    await db.collection("projects").deleteOne({ _id: new ObjectId(id) });
    if (typeof existing.mediaKey === "string" && existing.mediaKey) {
      await db.collection("media").deleteOne({ key: existing.mediaKey });
    }

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Projects DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database unavailable. Set MONGODB_URI in .env." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { orderedIds?: unknown };
    const orderedIds = Array.isArray(body.orderedIds)
      ? body.orderedIds.filter(
          (id): id is string => typeof id === "string" && ObjectId.isValid(id)
        )
      : [];

    if (orderedIds.length === 0) {
      return NextResponse.json(
        { error: "orderedIds array is required." },
        { status: 400 }
      );
    }

    const now = new Date();
    const ops = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new ObjectId(id) },
        update: { $set: { order: index, updatedAt: now } },
      },
    }));

    await db.collection("projects").bulkWrite(ops);
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Projects PATCH Error:", error);
    return NextResponse.json(
      { error: "Failed to update project order." },
      { status: 500 }
    );
  }
}
