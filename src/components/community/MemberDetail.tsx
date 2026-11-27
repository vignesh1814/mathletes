"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "@/components/site/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { FigureCover } from "@/components/ui/FigureCover";
import { Tag } from "@/components/ui/Tag";
import { backend, type Submission, type SubmissionKind } from "@/lib/backend";
import { Markdown } from "@/lib/markdown";

function readId() {
  const fromSearch = new URLSearchParams(window.location.search).get("id");
  if (fromSearch) return fromSearch;
  const q = window.location.hash.split("?")[1];
  return q ? new URLSearchParams(q).get("id") : null;
}

/** Reader for an approved member submission (the id comes from ?id=). */
export function MemberDetail({ kind }: { kind: SubmissionKind }) {
  const [s, setS] = useState<Submission | null | undefined>(undefined);
  useEffect(() => {
    const id = readId();
    backend()
      .then((b) => (id ? b.submission(id) : null))
      .then((x) => setS(x && x.kind === kind ? x : null))
      .catch(() => setS(null));
  }, [kind]);

  const back = kind === "project" ? { href: "/projects", label: "All projects" } : { href: "/learn", label: "Back to Learn" };

  if (s === undefined)
    return (
      <Container className="py-24" aria-busy="true">
        <div className="h-10 w-2/3 animate-pulse rounded-lg bg-[var(--surface-2)] motion-reduce:animate-none" />
      </Container>
    );
  if (!s)
    return (
      <Container className="py-24">
        <h1 className="t-page">Not found</h1>
        <p className="t-body mt-4">This {kind} does not exist or has not been published yet.</p>
        <Link href={back.href} className="mt-6 inline-block text-[var(--accent)]">
          {back.label}
        </Link>
      </Container>
    );

  return (
    <Container className="pb-24 pt-12 sm:pt-16">
      <Link href={back.href} className="text-[13.5px] text-[var(--muted)] hover:text-[var(--fg)]">
        ← {back.label}
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          <p className="t-eyebrow">{kind === "project" ? "Member project" : "Member article"}</p>
          <h1 className="t-page mt-3">{s.title}</h1>
          <p className="t-body mt-4 !text-[18px]">{s.summary}</p>
          {kind === "project" && (
            <div className="mt-8 h-[260px] overflow-hidden rounded-xl border border-[var(--border)] p-1.5 sm:h-[340px]">
              <div className="h-full overflow-hidden rounded-lg">
                <FigureCover seed={s.id} />
              </div>
            </div>
          )}
          <div className="mt-10 max-w-[66ch]">
            <Markdown source={s.body} />
          </div>
        </article>
        <aside className="lg:col-span-4">
          <div className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <Avatar name={s.author_name} size={36} />
              <div>
                <p className="text-[14px] font-semibold">{s.author_name}</p>
                <p className="text-[12.5px] text-[var(--muted)]">Reviewed by the core team</p>
              </div>
            </div>
            {s.toolboxes.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {s.toolboxes.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            )}
            {s.repo && (
              <a href={s.repo} target="_blank" rel="noreferrer" className="text-[14px] font-medium text-[var(--accent)] hover:underline">
                Code ↗
              </a>
            )}
          </div>
        </aside>
      </div>
    </Container>
  );
}
