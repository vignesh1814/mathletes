"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { FigureCover } from "@/components/ui/FigureCover";
import { Spotlight } from "@/components/ui/Spotlight";
import { Tag } from "@/components/ui/Tag";
import { backend, type Submission, type SubmissionKind } from "@/lib/backend";

export const memberHref = (s: Pick<Submission, "id" | "kind">) => (s.kind === "project" ? `/projects/member?id=${s.id}` : `/learn/member?id=${s.id}`);

function usePublished(kind: SubmissionKind) {
  const [items, setItems] = useState<Submission[] | null>(null);
  useEffect(() => {
    let alive = true;
    backend()
      .then((b) => b.published(kind))
      .then((x) => alive && setItems(x))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [kind]);
  return items;
}

/** Approved member projects, appended below the curated ones. Renders nothing until there are some. */
export function MemberProjects() {
  const items = usePublished("project");
  if (!items?.length) return null;
  return (
    <section aria-labelledby="member-projects" className="mt-16">
      <p className="t-eyebrow">From members</p>
      <h2 id="member-projects" className="t-h2 mt-2">
        Submitted and reviewed
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => (
          <li key={s.id}>
            <Spotlight as="article" className="h-full" innerClassName="flex h-full flex-col">
              <Link href={memberHref(s)} className="flex h-full flex-col rounded-[11px]">
                <div className="relative mx-1.5 mt-1.5 h-[150px] overflow-hidden rounded-lg">
                  <FigureCover seed={s.id} />
                </div>
                <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3.5">
                  <h3 className="text-[17px] font-semibold leading-[1.3] tracking-[-0.01em]">{s.title}</h3>
                  <p className="text-[14px] leading-[1.5] text-[var(--muted)]">{s.summary}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="flex items-center gap-2 text-[13px] text-[var(--fg-2)]">
                      <Avatar name={s.author_name} size={24} />
                      {s.author_name}
                    </span>
                    {s.toolboxes[0] && <Tag>{s.toolboxes[0]}</Tag>}
                  </div>
                </div>
              </Link>
            </Spotlight>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MemberArticles() {
  const items = usePublished("article");
  if (!items?.length) return null;
  return (
    <section id="member-articles" className="scroll-mt-24 pt-14">
      <h2 className="t-h2">Written by members</h2>
      <p className="t-body mt-3">Short guides from members, reviewed by the core team.</p>
      <ul className="mt-6 grid gap-2">
        {items.map((s) => (
          <li key={s.id}>
            <Link href={memberHref(s)} className="group flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]">
              <span className="min-w-0">
                <span className="t-h3 block text-[17px]">{s.title}</span>
                <span className="mt-1 block text-[14.5px] leading-[1.55] text-[var(--fg-2)]">{s.summary}</span>
                <span className="mt-2 block text-[13px] text-[var(--muted)]">by {s.author_name}</span>
              </span>
              <span aria-hidden className="text-[var(--muted)] transition-transform group-hover:translate-x-[3px] group-hover:text-[var(--fg)]">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
