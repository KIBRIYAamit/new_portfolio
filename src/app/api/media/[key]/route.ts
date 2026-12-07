import { NextResponse } from "next/server";
import { Binary } from "mongodb";
import { getOptionalPortfolioDb } from "@/lib/portfolioData";

interface MediaRouteProps {
  params: Promise<{ key: string }>;
}

export async function GET(_request: Request, { params }: MediaRouteProps) {
  const { key } = await params;
  const cleanKey = decodeURIComponent(key).trim();

  if (!cleanKey) {
    return NextResponse.json({ error: "Media key is required." }, { status: 400 });
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  try {
    const doc = await db.collection("media").findOne({
      $or: [{ key: cleanKey }, { filename: cleanKey }],
    });

    if (!doc || !doc.data) {
      return NextResponse.json({ error: "Media not found." }, { status: 404 });
    }

    const raw = doc.data as Binary | Buffer | Uint8Array;
    const buffer =
      raw instanceof Binary
        ? Buffer.from(raw.buffer)
        : Buffer.isBuffer(raw)
          ? raw
          : Buffer.from(raw);

    const contentType =
      typeof doc.contentType === "string" && doc.contentType.startsWith("image/")
        ? doc.contentType
        : "application/octet-stream";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("Media GET Error:", error);
    return NextResponse.json({ error: "Failed to load media." }, { status: 500 });
  }
}
