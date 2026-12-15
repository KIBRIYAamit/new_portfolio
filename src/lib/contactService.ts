import { NextResponse } from "next/server";
import { getOptionalPortfolioDb } from "@/lib/portfolioData";

export interface ContactInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactSaveResult {
  ok: boolean;
  status: number;
  id?: string;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

export async function saveContactSubmission(
  raw: Record<string, unknown>
): Promise<ContactSaveResult> {
  const name = sanitizeText(raw.name, 120);
  const email = sanitizeText(raw.email, 160).toLowerCase();
  const subject = sanitizeText(raw.subject, 200);
  const message = sanitizeText(raw.message, 2000);

  if (!name || !email || !message) {
    return {
      ok: false,
      status: 400,
      error: "Missing required fields: name, email, and message are required.",
    };
  }

  if (!EMAIL_REGEX.test(email)) {
    return {
      ok: false,
      status: 400,
      error: "Please provide a valid email address.",
    };
  }

  const db = await getOptionalPortfolioDb();
  if (!db) {
    return {
      ok: false,
      status: 503,
      error: "Database unavailable. Please try again later.",
    };
  }

  try {
    const result = await db.collection("contacts").insertOne({
      name,
      email,
      subject,
      message,
      createdAt: new Date(),
    });

    return {
      ok: true,
      status: 201,
      id: result.insertedId.toString(),
    };
  } catch (error) {
    console.error("MongoDB Contact Save Error:", error);
    return {
      ok: false,
      status: 500,
      error: "Internal Server Error. Failed to save contact information.",
    };
  }
}

export function toContactErrorResponse(result: ContactSaveResult) {
  return NextResponse.json({ error: result.error }, { status: result.status });
}
