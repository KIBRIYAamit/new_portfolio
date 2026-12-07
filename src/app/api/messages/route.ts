import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getContactMessages, getOptionalPortfolioDb } from "@/lib/portfolioData";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await getContactMessages();
  return NextResponse.json({ success: true, data: messages }, { status: 200 });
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
      return NextResponse.json(
        { error: "Valid message ID is required for deletion." },
        { status: 400 }
      );
    }

    const result = await db.collection("contacts").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Message not found or already deleted." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("MongoDB Messages DELETE API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error. Failed to delete message." },
      { status: 500 }
    );
  }
}
