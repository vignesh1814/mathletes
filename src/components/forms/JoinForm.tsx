"use client";

import { useState } from "react";
import { college } from "@/content/site";
import { validateJoin, type FieldErrors, type JoinInput } from "@/lib/forms";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { Field, inputClass } from "./Field";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

export function JoinForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const input: JoinInput = {
      name: String(f.get("name") ?? ""),
      email: String(f.get("email") ?? ""),
      branch: String(f.get("branch") ?? ""),
      year: String(f.get("year") ?? ""),
      onramp: String(f.get("onramp") ?? "") || undefined,
      consent: f.get("consent") === "on",
    };
    const v = validateJoin(input);
    setErrors(v);
    if (Object.keys(v).length) return;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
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
      <div role="status" className="rounded-xl border border-[var(--c-green)]/60 bg-[var(--surface)] p-6">
        <p className="t-h3">Request received</p>
        <ol className="mt-3 grid gap-1.5 text-[14.5px] text-[var(--fg-2)]">
          <li>1. Finish MATLAB Onramp if you have not already.</li>
          <li>2. Come to the next session listed on the Events page.</li>
          <li>3. A core member confirms you there. Your profile stays private until you turn it on.</li>
        </ol>
      </div>
    );

  const err = (k: string) => errors[k];
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={err("name")}>
          <input id="name" name="name" autoComplete="name" className={inputClass} aria-invalid={!!err("name")} />
        </Field>
        <Field id="email" label="College email" error={err("email")}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!err("email")} />
        </Field>
        <Field id="branch" label="Branch" error={err("branch")}>
          <select id="branch" name="branch" defaultValue="" className={inputClass} aria-invalid={!!err("branch")}>
            <option value="" disabled>
              Choose
            </option>
            {college.branches.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field id="year" label="Year" error={err("year")}>
          <select id="year" name="year" defaultValue="" className={inputClass} aria-invalid={!!err("year")}>
            <option value="" disabled>
              Choose
            </option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="onramp" label="MATLAB Onramp certificate (optional)" hint="Link to your completion certificate, if you have it." error={err("onramp")}>
        <input id="onramp" name="onramp" type="url" inputMode="url" className={inputClass} aria-invalid={!!err("onramp")} />
      </Field>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="consent" className="flex items-start gap-3 text-[14px] leading-[1.55] text-[var(--fg-2)]">
          <input id="consent" name="consent" type="checkbox" className="mt-1 h-4 w-4 accent-[var(--accent)]" />
          <span>
            I agree that Mathletes stores my name, branch, year and email to process this request. My name is not shown publicly
            unless I turn that on later. I can ask for my data to be deleted at any time.
          </span>
        </label>
        {err("consent") && (
          <p role="alert" className="text-[12.5px] text-[var(--c-red)]">
            {err("consent")}
          </p>
        )}
      </div>
      <div>
        <Button type="submit" arrow disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send join request"}
        </Button>
      </div>
      <Toast message={status.kind === "error" ? status.message : null} tone="error" onDone={() => setStatus({ kind: "idle" })} />
    </form>
  );
}
