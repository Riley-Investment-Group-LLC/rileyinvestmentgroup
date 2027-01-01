import { NextResponse } from "next/server";
import { saveNewsletter } from "@/lib/store";
import { cleanText, isEmail } from "@/lib/validation";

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
    await saveNewsletter({ email, created_at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to save the signup." }, { status: 500 });
  }
}
