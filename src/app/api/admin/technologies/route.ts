import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getCustomTechnologies,
  getOptionalPortfolioDb,
  type TechCategory,
} from "@/lib/portfolioData";

const ALLOWED_CATEGORIES: TechCategory[] = [
  "Frontend",
  "Backend/DB",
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
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? (body.category.trim() as TechCategory) : "Frontend";
    const color = typeof body.color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(body.color.trim())
      ? body.color.trim()
      : "#38BDF8";
    const iconKey = typeof body.iconKey === "string" && ALLOWED_ICON_KEYS.has(body.iconKey.trim())
      ? body.iconKey.trim()
      : "code";

    if (!name) {
      return NextResponse.json({ error: "Technology name is required." }, { status: 400 });
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Invalid technology category." }, { status: 400 });
    }

    const doc = {
      name,
      category,
      color,
      iconKey,
      createdAt: new Date(),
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

    const result = await db.collection("technologies").deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Technology not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin Technologies DELETE Error:", error);
    return NextResponse.json({ error: "Failed to delete technology." }, { status: 500 });
  }
}
