import { NextResponse } from "next/server";
import { business } from "@/lib/business";
import { canPersistSubmissions, saveNewsletter } from "@/lib/store";
import { cleanText, isEmail } from "@/lib/validation";

const unavailable = {
  error: `Article signup is temporarily unavailable. Email ${business.email} if you want updates.`,
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (cleanText(body?.website, 200)) {
      return NextResponse.json({ ok: true });
    }
    const email = cleanText(body?.email, 254).toLowerCase();
    if (!isEmail(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (!canPersistSubmissions()) {
      return NextResponse.json(unavailable, { status: 503 });
    }
    await saveNewsletter({ email, created_at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(unavailable, { status: 503 });
  }
}
