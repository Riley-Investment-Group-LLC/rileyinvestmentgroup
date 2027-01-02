import { NextResponse } from "next/server";
import { business } from "@/lib/business";
import { notifyOwner } from "@/lib/notify";
import { canPersistSubmissions, saveContact } from "@/lib/store";
import { cleanText, isEmail, newId } from "@/lib/validation";

const unavailable = {
  error: `The contact form is temporarily unavailable. Email ${business.email} or call ${business.phone}.`,
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (cleanText(body?.website, 200)) {
      return NextResponse.json({ ok: true });
    }

    const name = cleanText(body?.name, 120);
    const email = cleanText(body?.email, 254).toLowerCase();
    const company = cleanText(body?.company, 160);
    const message = cleanText(body?.message, 4000);

    if (!name || !isEmail(email) || message.length < 10) {
      return NextResponse.json(
        { error: "Enter your name, a valid email, and a message of at least 10 characters." },
        { status: 400 },
      );
    }

    if (!canPersistSubmissions()) {
      return NextResponse.json(unavailable, { status: 503 });
    }

    const submission = {
      id: newId("msg"),
      name,
      email,
      company,
      message,
      created_at: new Date().toISOString(),
    };
    await saveContact(submission);
    await notifyOwner({
      to: process.env.CONTACT_TO_EMAIL,
      subject: `RIG contact form: ${name}`,
      text: [`From: ${name} <${email}>`, company ? `Company: ${company}` : "", "", message].filter(Boolean).join("\n"),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(unavailable, { status: 503 });
  }
}
