"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { CheckIcon, SendIcon } from "@/components/ui/Icons";
import { Toast } from "@/components/ui/Toast";
import { CONTACT_TOPICS, validateContact, type ContactInput, type FieldErrors } from "@/lib/forms";
import { Field, inputClass } from "./Field";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; name: string } | { kind: "error"; message: string };

const MAX = 2000;

function read(form: HTMLFormElement): ContactInput {
  const f = new FormData(form);
  return {
    name: String(f.get("name") ?? ""),
    email: String(f.get("email") ?? ""),
    topic: String(f.get("topic") ?? "General"),
    message: String(f.get("message") ?? ""),
  };
}

export function ContactForm() {
  const reduce = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [valid, setValid] = useState<Record<string, boolean>>({});
  const [count, setCount] = useState(0);
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Validate a field once the visitor leaves it; after that, re-check on every keystroke so
  // an error disappears the moment it is fixed.
  function check(name: string, force = false) {
    const form = formRef.current;
    if (!form || (!force && !touched[name])) return;
    const v = validateContact(read(form));
    setErrors((e) => ({ ...e, [name]: v[name] }));
    const el = form.elements.namedItem(name) as HTMLInputElement | null;
    setValid((s) => ({ ...s, [name]: !v[name] && !!el?.value.trim() }));
  }
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const n = e.currentTarget.name;
    if (!e.currentTarget.value) return;
    setTouched((t) => ({ ...t, [n]: true }));
    check(n, true);
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = read(form);
    const v = validateContact(input);
    setErrors(v);
    setTouched({ name: true, email: true, message: true });
    const first = Object.keys(v)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setStatus({ kind: "done", name: input.name.trim().split(/\s+/)[0] });
      else if (data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "idle" });
      } else setStatus({ kind: "error", message: data.error ?? "That did not go through. Try again in a minute." });
    } catch {
      setStatus({ kind: "error", message: "Could not reach the server. Check your connection and try again." });
    }
  }

  const ok = (n: string) =>
    valid[n] && !errors[n] ? (
      <CheckIcon size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--c-green)]" />
    ) : null;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status.kind === "done" ? (
        <motion.div
          key="done"
          role="status"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex min-h-[420px] flex-col items-start justify-center"
        >
          <svg viewBox="0 0 52 52" className="h-14 w-14" aria-hidden>
            <circle cx="26" cy="26" r="24" fill="none" stroke="var(--c-green)" strokeOpacity=".35" strokeWidth="2" />
            <motion.path
              d="M15 27l7.5 7.5L38 19"
              fill="none"
              stroke="var(--c-green)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.65, 0, 0.35, 1] }}
            />
          </svg>
          <p className="mt-5 text-[22px] font-[650] tracking-[-0.02em]">Thanks, {status.name}. Message sent.</p>
          <p className="mt-2 max-w-[44ch] text-[15px] leading-[1.6] text-[var(--fg-2)]">
            It went to the core team. Someone will reply to the email you gave, usually after the next club meeting.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus({ kind: "idle" });
              setValid({});
              setTouched({});
              setCount(0);
            }}
            className="mt-6 text-[14px] font-medium text-[var(--accent)] hover:underline"
          >
            Send another message
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="grid gap-5"
        >
          <Field id="c-name" label="Full name" error={errors.name}>
            <div className="relative">
              <input id="c-name" name="name" autoComplete="name" className={`${inputClass} pr-9`} aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-error" : undefined} onBlur={onBlur} onChange={() => check("name")} />
              {ok("name")}
            </div>
          </Field>
          <Field id="c-email" label="Email" hint="We reply here and use it for nothing else." error={errors.email}>
            <div className="relative">
              <input id="c-email" name="email" type="email" inputMode="email" autoComplete="email" className={`${inputClass} pr-9`} aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-error" : "c-email-hint"} onBlur={onBlur} onChange={() => check("email")} />
              {ok("email")}
            </div>
          </Field>

          <fieldset>
            <legend className="text-[13.5px] font-medium leading-none text-[var(--fg)]">What is it about?</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {CONTACT_TOPICS.map((t) => (
                <label key={t} className="relative cursor-pointer">
                  <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} className="peer sr-only" />
                  <span className="relative z-[1] block rounded-full border border-[var(--border-input)] px-3.5 py-2 text-[13.5px] font-medium text-[var(--muted)] transition-colors duration-150 hover:text-[var(--fg)] peer-checked:border-transparent peer-checked:text-[var(--ink)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)]">
                    {t}
                  </span>
                  {topic === t && (
                    <motion.span
                      layoutId="topic-pill"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-[var(--fg)]"
                      transition={reduce ? { duration: 0 } : { duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
                    />
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          <Field id="c-message" label="Message" error={errors.message}>
            <textarea
              id="c-message"
              name="message"
              rows={6}
              maxLength={MAX}
              className={`${inputClass} min-h-[150px] resize-y`}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "c-message-error" : "c-message-count"}
              onBlur={onBlur}
              onChange={(e) => {
                setCount(e.currentTarget.value.length);
                check("message");
              }}
            />
            <span id="c-message-count" className={`self-end font-mono text-[12px] tabular-nums ${count > MAX * 0.9 ? "text-[var(--c-yellow)]" : "text-[var(--muted)]"}`}>
              {count.toLocaleString("en-IN")} / {MAX.toLocaleString("en-IN")}
            </span>
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
            <p className="max-w-[34ch] text-[12.5px] leading-[1.5] text-[var(--muted)]">
              By sending this you agree we store the message to reply to you. See the <a href="/privacy" className="text-[var(--fg-2)] underline decoration-[var(--border-strong)] underline-offset-2 hover:decoration-[var(--accent)]">privacy notice</a>.
            </p>
            <button
              type="submit"
              disabled={status.kind === "sending"}
              className="group inline-flex items-center gap-2.5 rounded-lg bg-[var(--fg)] px-4 py-[11px] text-[14px] font-medium leading-none text-[var(--ink)] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[.98] disabled:opacity-70"
            >
              {status.kind === "sending" ? "Sending" : "Send message"}
              <span className="relative block h-4 w-4 overflow-hidden" aria-hidden>
                <SendIcon
                  size={16}
                  className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-[2px] group-hover:translate-x-[2px] ${status.kind === "sending" ? "translate-x-5 -translate-y-5" : ""}`}
                />
              </span>
            </button>
          </div>
          <Toast message={status.kind === "error" ? status.message : null} tone="error" onDone={() => setStatus({ kind: "idle" })} />
        </motion.form>
      )}
    </AnimatePresence>
  );
}
