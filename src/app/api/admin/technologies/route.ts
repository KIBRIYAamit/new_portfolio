import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Binary, ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getCustomTechnologies,
  getOptionalPortfolioDb,
  type TechCategory,
} from "@/lib/portfolioData";

const MAX_ICON_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_CATEGORIES: TechCategory[] = [
  "Frontend",
  "Backend",
  "Database",
  "Tools",
  "AI & Prompts",
];

const ALLOWED_ICON_KEYS = new Set([
  "code",
  "terminal",
  "database",
  "cloud",
  "layers",
  "cpu",
  "globe",
  "sparkles",
  "server",
  "wrench",
]);

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function isSafeIconUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const technologies = await getCustomTechnologies();
  return NextResponse.json({ success: true, data: technologies });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database unavailable. Set MONGODB_URI in .env to save technologies." },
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
        name: getStr("name"),
        category: getStr("category"),
        color: getStr("color"),
        iconKey: getStr("iconKey"),
        iconUrl: getStr("iconUrl"),
      };
      const fileEntry = formData.get("iconFile");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        uploadedFile = fileEntry;
      }
    } else {
      body = (await request.json()) as Record<string, unknown>;
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? (body.category.trim() as TechCategory) : "Frontend";
    const color = typeof body.color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(body.color.trim())
      ? body.color.trim()
      : "#38BDF8";
    const iconKey = typeof body.iconKey === "string" && ALLOWED_ICON_KEYS.has(body.iconKey.trim())
      ? body.iconKey.trim()
      : "code";
    const iconUrlInput = typeof body.iconUrl === "string" ? body.iconUrl.trim() : "";

    if (!name) {
      return NextResponse.json({ error: "Technology name is required." }, { status: 400 });
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Invalid technology category." }, { status: 400 });
    }

    if (iconUrlInput && !isSafeIconUrl(iconUrlInput)) {
      return NextResponse.json(
        { error: "Icon URL must be a local /path or an http(s) URL." },
        { status: 400 }
      );
    }

    if (uploadedFile) {
      if (!uploadedFile.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Uploaded logo must be an image (PNG, SVG, JPG, WebP)." },
          { status: 400 }
        );
      }
      if (uploadedFile.size > MAX_ICON_BYTES) {
        return NextResponse.json(
          { error: "Logo image must be 2 MB or smaller." },
          { status: 400 }
        );
      }
    }

    const now = new Date();
    let finalIconUrl = iconUrlInput || undefined;
    let mediaKey: string | undefined;

    if (uploadedFile) {
      const arrayBuffer = await uploadedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const baseSlug = toSlug(name) || "tech";
      mediaKey = `tech-${baseSlug}-${Date.now()}`;

      await db.collection("media").insertOne({
        key: mediaKey,
        filename: uploadedFile.name || `${baseSlug}.png`,
        contentType: uploadedFile.type || "image/png",
        size: buffer.byteLength,
        data: new Binary(buffer),
        createdAt: now,
        updatedAt: now,
      });

      finalIconUrl = `/api/media/${mediaKey}`;
    }

    const doc = {
      name,
      category,
      color,
      iconKey,
      ...(finalIconUrl ? { iconUrl: finalIconUrl } : {}),
      ...(mediaKey ? { mediaKey } : {}),
      createdAt: now,
    };

    const result = await db.collection("technologies").insertOne(doc);
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        data: {
          id: result.insertedId.toString(),
          name: doc.name,
          category: doc.category,
          color: doc.color,
          iconKey: doc.iconKey,
          ...(finalIconUrl ? { iconUrl: finalIconUrl } : {}),
          ...(mediaKey ? { mediaKey } : {}),
          createdAt: doc.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin Technologies POST Error:", error);
    return NextResponse.json({ error: "Failed to save technology." }, { status: 500 });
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
      return NextResponse.json({ error: "Valid technology ID is required." }, { status: 400 });
    }

    const existing = await db.collection("technologies").findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ error: "Technology not found." }, { status: 404 });
    }

    await db.collection("technologies").deleteOne({ _id: new ObjectId(id) });
    if (typeof existing.mediaKey === "string" && existing.mediaKey) {
      await db.collection("media").deleteOne({ key: existing.mediaKey });
    }

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Technologies DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete technology." }, { status: 500 });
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

    await db.collection("technologies").bulkWrite(ops);
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Technologies PATCH Error:", error);
    return NextResponse.json(
      { error: "Failed to update technology order." },
      { status: 500 }
    );
  }
}
