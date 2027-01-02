"use client";

import { FormEvent, useState } from "react";
import { business } from "@/lib/business";

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("saving");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          website: data.get("website"),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.error || `Unable to save that email. Contact ${business.email} instead.`);
        return;
      }
      setStatus("done");
      setMessage("Saved. We will use this list only after a mailing service is connected.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage(`Unable to save that email. Contact ${business.email} instead.`);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <label className="sr-only" htmlFor={`newsletter-${tone}`}>Email</label>
      <div className="flex gap-2">
        <input
          id={`newsletter-${tone}`}
          name="email"
          type="email"
          required
          placeholder="Email address"
          className={`w-full rounded-md border px-3 py-2 text-sm ${
            tone === "dark" ? "border-paper/20 bg-ink text-paper" : "border-mist bg-white text-ink"
          }`}
        />
        <button type="submit" className="rounded-md bg-copper px-3 py-2 text-sm font-semibold text-ink" disabled={status === "saving"}>
          Join
        </button>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {message ? <p className="text-xs">{message}</p> : null}
    </form>
  );
}
