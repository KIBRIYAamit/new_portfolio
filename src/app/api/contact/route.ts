import { NextResponse } from "next/server";
import {
  saveContactSubmission,
  toContactErrorResponse,
} from "@/lib/contactService";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const result = await saveContactSubmission(body);

    if (!result.ok) {
      return toContactErrorResponse(result);
    }

    return NextResponse.json(
      { success: true, id: result.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
