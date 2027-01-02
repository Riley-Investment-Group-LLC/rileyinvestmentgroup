"use client";

import { FormEvent, useState } from "react";
import { business } from "@/lib/business";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("saving");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(
          payload.error ||
            `Unable to send the message. Email ${business.email} instead.`,
        );
        return;
      }
      setStatus("done");
      setMessage("Message received. RIG will reply by email.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage(`Unable to send the message. Email ${business.email} instead.`);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-mist bg-white p-6">
      <div>
        <label className="text-sm font-medium" htmlFor="name">Name</label>
        <input id="name" name="name" required className="mt-1 w-full rounded-md border border-mist px-3 py-2" />
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required className="mt-1 w-full rounded-md border border-mist px-3 py-2" />
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="company">Company (optional)</label>
        <input id="company" name="company" className="mt-1 w-full rounded-md border border-mist px-3 py-2" />
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="message">Message</label>
        <textarea id="message" name="message" required minLength={10} rows={6} className="mt-1 w-full rounded-md border border-mist px-3 py-2" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" className="rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-paper" disabled={status === "saving"}>
        Send message
      </button>
      {message ? <p className="text-sm">{message}</p> : null}
    </form>
  );
}
