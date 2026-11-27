"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, inputClass } from "@/components/forms/Field";
import { PillNav } from "@/components/ui/PillNav";
import type { SubmissionKind } from "@/lib/backend";
import { Markdown } from "@/lib/markdown";
import { PageTitle, Panel, StatusTag, act, fmtDate, useData } from "../ui";

const TOOLBOXES = [
  "Simulink",
  "Signal Processing Toolbox",
  "Image Processing Toolbox",
  "Deep Learning Toolbox",
  "Statistics and Machine Learning Toolbox",
  "Optimization Toolbox",
  "Control System Toolbox",
  "Simscape",
  "Computer Vision Toolbox",
  "Aerospace Blockset",
  "Mapping Toolbox",
  "DSP System Toolbox",
];

const STARTER: Record<SubmissionKind, string> = {
  project: "## What we built\n\n## How it works\n\n## What came out of it\n",
  article: "## Why this matters\n\nWrite in short paragraphs. Use `code` for function names.\n\n```matlab\n% a short example\nx = linspace(0, 2*pi, 200);\nplot(x, sin(x))\n```\n",
};

export function SubmitWork() {
  const mine = useData((b) => b.mySubmissions());
  const [kind, setKind] = useState<SubmissionKind>("project");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [tb, setTb] = useState<string[]>([]);
  const [repo, setRepo] = useState("");
  const [body, setBody] = useState(STARTER.project);
  const [tab, setTab] = useState("write");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (title.trim().length < 4) errs.title = "Give it a title of at least four characters.";
    if (summary.trim().length < 20) errs.summary = kind === "project" ? "One or two sentences on what came out of it." : "One or two sentences on what the reader will learn.";
    if (repo && !/^https:\/\/\S+$/.test(repo.trim())) errs.repo = "Use a full https:// link.";
    if (body.trim() === STARTER[kind].trim() || body.trim().length < 40) errs.body = "Write a little more before sending it for review.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    const ok = await act(
      (b) => b.createSubmission({ kind, title: title.trim(), summary: summary.trim(), body, toolboxes: tb, repo: repo.trim() || null }),
      "Sent for review. You will see the outcome here.",
      mine.reload,
    );
    setSending(false);
    if (ok) {
      setTitle("");
      setSummary("");
      setTb([]);
      setRepo("");
      setBody(STARTER[kind]);
      setTab("write");
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle
        title="Submit work"
        lede="Projects go on the Projects page and articles on Learn once a core member approves them."
        actions={
          <PillNav
            label="What are you submitting"
            items={[
              { key: "project", label: "Project" },
              { key: "article", label: "Article" },
            ]}
            active={kind}
            onSelect={(k) => {
              setKind(k as SubmissionKind);
              if (body.trim() === STARTER[kind].trim()) setBody(STARTER[k as SubmissionKind]);
            }}
          />
        }
      />
      <form onSubmit={submit} noValidate className="grid gap-4">
        <Panel>
          <div className="grid gap-5 p-4">
            <Field id="s-title" label="Title" error={errors.title}>
              <input id="s-title" className={inputClass} value={title} onChange={(e) => setTitle(e.currentTarget.value)} maxLength={140} aria-invalid={!!errors.title} />
            </Field>
            <Field id="s-summary" label={kind === "project" ? "Result, in a sentence" : "Summary"} hint="Shown on the card. Lead with the outcome." error={errors.summary}>
              <textarea id="s-summary" rows={2} className={inputClass} value={summary} onChange={(e) => setSummary(e.currentTarget.value)} maxLength={400} aria-invalid={!!errors.summary} />
            </Field>
            <fieldset>
              <legend className="text-[13.5px] font-medium">Toolboxes used</legend>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {TOOLBOXES.map((t) => {
                  const on = tb.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setTb((x) => (on ? x.filter((y) => y !== t) : [...x, t]))}
                      className={`rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-150 ${on ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--fg)]" : "border-[var(--border-input)] text-[var(--muted)] hover:text-[var(--fg)]"}`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {kind === "project" && (
              <Field id="s-repo" label="Code link" hint="Optional. GitHub, File Exchange or MATLAB Drive." error={errors.repo}>
                <input id="s-repo" type="url" inputMode="url" className={inputClass} value={repo} onChange={(e) => setRepo(e.currentTarget.value)} placeholder="https://" />
              </Field>
            )}
          </div>
        </Panel>

        <Panel
          title={kind === "project" ? "Write-up" : "Article"}
          actions={
            <PillNav
              label="Editor mode"
              items={[
                { key: "write", label: "Write" },
                { key: "preview", label: "Preview" },
              ]}
              active={tab}
              onSelect={setTab}
            />
          }
        >
          <div className="p-4">
            {tab === "write" ? (
              <>
                <textarea
                  aria-label="Body, in Markdown"
                  rows={14}
                  className={`${inputClass} font-mono text-[13.5px] leading-[1.65]`}
                  value={body}
                  onChange={(e) => setBody(e.currentTarget.value)}
                  aria-invalid={!!errors.body}
                />
                <p className={`mt-1.5 text-[12.5px] ${errors.body ? "text-[var(--c-red)]" : "text-[var(--muted)]"}`}>
                  {errors.body ?? "Markdown: ## headings, - lists, **bold**, `code`, ```matlab code blocks``` and https links."}
                </p>
              </>
            ) : (
              <div className="min-h-[300px] rounded-lg border border-[var(--border)] p-5">
                <Markdown source={body} />
              </div>
            )}
          </div>
        </Panel>

        <div className="flex justify-end">
          <button type="submit" disabled={sending} className="rounded-lg bg-[var(--fg)] px-4 py-[11px] text-[14px] font-medium text-[var(--ink)] transition-[background-color,transform] hover:bg-white active:scale-[.98] disabled:opacity-70">
            {sending ? "Sending" : "Send for review"}
          </button>
        </div>
      </form>

      <Panel title="Your submissions">
        {mine.data?.length ? (
          <ul className="divide-y divide-[var(--border)]">
            {mine.data.map((s) => (
              <li key={s.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center sm:gap-4">
                <span className="min-w-0">
                  {s.status === "approved" ? (
                    <Link href={s.kind === "project" ? `/projects/member?id=${s.id}` : `/learn/member?id=${s.id}`} className="block truncate text-[14px] font-medium hover:text-[var(--accent)]">
                      {s.title}
                    </Link>
                  ) : (
                    <span className="block truncate text-[14px] font-medium">{s.title}</span>
                  )}
                  {s.review_note && <span className="mt-0.5 block text-[13px] text-[var(--c-orange)]">Reviewer: {s.review_note}</span>}
                </span>
                <span className="text-[12.5px] capitalize text-[var(--muted)]">{s.kind}</span>
                <span className="font-mono text-[12px] text-[var(--muted)]">{fmtDate(s.created_at)}</span>
                <StatusTag s={s.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-[14px] text-[var(--muted)]">Nothing submitted yet.</p>
        )}
      </Panel>
    </div>
  );
}
