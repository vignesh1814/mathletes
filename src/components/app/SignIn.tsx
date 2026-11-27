"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/forms/Field";
import { MailIcon } from "@/components/ui/Icons";
import { backend, BackendError, isDemo } from "@/lib/backend";
import { demoBackend } from "@/lib/backend/demo";
import type { Role } from "@/lib/backend";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignIn() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | { sent: string }>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError("Enter the email you joined with.");
      return;
    }
    setError(null);
    setState("sending");
    try {
      const r = await (await backend()).signIn(email);
      setState(r.kind === "link-sent" ? { sent: r.email } : "idle");
    } catch (err) {
      setError(err instanceof BackendError ? err.message : "Could not sign you in. Try again.");
      setState("idle");
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100svh-66px)] max-w-[1100px] items-center gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2">
      <div>
        <p className="t-eyebrow">Members</p>
        <h1 className="t-page mt-3">Sign in to Mathletes</h1>
        <p className="t-body mt-4">RSVP to sessions, keep your profile up to date, and submit projects and articles for the site.</p>
        <ul className="mt-6 grid gap-2 text-[14.5px] text-[var(--fg-2)]">
          <li>No password. We email you a one-time link.</li>
          <li>New here? Send the join form first; it uses the same email.</li>
        </ul>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-8">
        {typeof state === "object" ? (
          <div role="status">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              <MailIcon size={20} />
            </span>
            <p className="mt-4 text-[20px] font-[650] tracking-[-0.02em]">Check your inbox</p>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--fg-2)]">
              We sent a sign-in link to <b className="font-medium text-[var(--fg)]">{state.sent}</b>. It works once and expires in an hour.
            </p>
            <button type="button" className="mt-5 text-[14px] font-medium text-[var(--accent)] hover:underline" onClick={() => setState("idle")}>
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-5">
            <Field id="signin-email" label="Email" error={error ?? undefined}>
              <input
                id="signin-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                className={inputClass}
                aria-invalid={!!error}
              />
            </Field>
            <button
              type="submit"
              disabled={state === "sending"}
              className="rounded-lg bg-[var(--fg)] px-4 py-[11px] text-[14px] font-medium text-[var(--ink)] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[.98] disabled:opacity-70"
            >
              {state === "sending" ? "Signing in" : isDemo ? "Sign in" : "Email me a sign-in link"}
            </button>
          </form>
        )}
        {isDemo && <DemoPicker />}
      </div>
    </div>
  );
}

function DemoPicker() {
  const roles: [Role, string][] = [
    ["member", "Member"],
    ["core", "Core member"],
    ["admin", "Ambassador (admin)"],
  ];
  return (
    <div className="mt-7 border-t border-[var(--border)] pt-5">
      <p className="text-[13px] font-semibold text-[var(--c-orange)]">Demo mode</p>
      <p className="mt-1 text-[13.5px] leading-[1.55] text-[var(--muted)]">
        The database is not connected yet, so everything is stored in this browser only. Sign in with any email, or try a role:
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {roles.map(([r, label]) => (
          <button
            key={r}
            type="button"
            onClick={() => demoBackend.signInAs(r)}
            className="rounded-full border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] font-medium hover:border-[var(--accent)]"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
