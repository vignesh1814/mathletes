"use client";

import { useState } from "react";
import { validateContact, type ContactInput, type FieldErrors } from "@/lib/forms";
import { Field, inputClass } from "./Field";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

export function ContactForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const input: ContactInput = {
      name: String(f.get("name") ?? ""),
      email: String(f.get("email") ?? ""),
      message: String(f.get("message") ?? ""),
    };
    const v = validateContact(input);
    setErrors(v);
    if (Object.keys(v).length) return;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setStatus({ kind: "done" });
      else if (data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "idle" });
      } else setStatus({ kind: "error", message: data.error ?? "Something went wrong. Try again in a minute." });
    } catch {
      setStatus({ kind: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  }

  if (status.kind === "done")
    return (
      <div className="border border-[var(--p-teal)] p-6">
        <p className="font-semibold">Message sent</p>
        <p className="mt-2 text-[15px] text-[var(--muted)]">A core member will reply to the email you gave.</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-[40rem] gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-name" label="Name" error={errors.name}>
          <input id="c-name" name="name" autoComplete="name" className={inputClass} aria-invalid={!!errors.name} />
        </Field>
        <Field id="c-email" label="Email" error={errors.email}>
          <input id="c-email" name="email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!errors.email} />
        </Field>
      </div>
      <Field id="c-message" label="Message" error={errors.message}>
        <textarea id="c-message" name="message" rows={6} className={inputClass} aria-invalid={!!errors.message} />
      </Field>
      {status.kind === "error" && (
        <p role="alert" className="border border-[var(--p-orange)] p-3 text-[14px] text-[var(--p-orange)]">
          {status.message}
        </p>
      )}
      <div>
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="bg-[var(--p-yellow)] px-5 py-3 text-[15px] font-semibold text-black transition-colors hover:bg-[#fffd5c] disabled:opacity-60"
        >
          {status.kind === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
