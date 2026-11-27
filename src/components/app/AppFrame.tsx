"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { backend, canReview, isAdmin, isDemo, useMe, type Profile } from "@/lib/backend";
import { demoBackend } from "@/lib/backend/demo";
import { toast } from "@/components/ui/toast-store";
import { SignIn } from "./SignIn";
import { StatusTag } from "./ui";

type Item = { href: string; label: string; count?: number };

function useCounts(me: Profile | null) {
  const [c, setC] = useState({ requests: 0, review: 0, inbox: 0 });
  const path = usePathname();
  useEffect(() => {
    if (!canReview(me)) return;
    let alive = true;
    (async () => {
      const b = await backend();
      const [j, s, m] = await Promise.all([b.joinRequests(), b.reviewQueue(), b.messages()]);
      if (alive)
        setC({
          requests: j.filter((x) => x.status === "pending").length,
          review: s.filter((x) => x.status === "pending").length,
          inbox: m.filter((x) => x.status === "new").length,
        });
    })().catch(() => {});
    return () => {
      alive = false;
    };
  }, [me, path]);
  return c;
}

/** Member app shell: sign-in gate, sidebar navigation, content area. */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const { me, loading } = useMe();
  const path = usePathname();
  const counts = useCounts(me);

  if (loading)
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8" aria-busy="true">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[var(--surface-2)] motion-reduce:animate-none" />
      </div>
    );
  if (!me) return <SignIn />;

  const groups: { title?: string; items: Item[] }[] = [
    {
      items: [
        { href: "/app", label: "Overview" },
        { href: "/app/profile", label: "Profile" },
        { href: "/app/submit", label: "Submit work" },
        { href: "/app/events", label: "My events" },
      ],
    },
  ];
  if (canReview(me))
    groups.push({
      title: "Core team",
      items: [
        { href: "/app/review/requests", label: "Join requests", count: counts.requests },
        { href: "/app/review/submissions", label: "Review queue", count: counts.review },
        { href: "/app/review/messages", label: "Inbox", count: counts.inbox },
      ],
    });
  if (isAdmin(me)) groups.push({ title: "Admin", items: [{ href: "/app/admin/members", label: "Members and roles" }] });

  return (
    <div className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8 lg:py-8">
      <aside className="lg:sticky lg:top-[82px] lg:h-[calc(100svh-100px)]">
        <div className="flex h-full flex-col gap-5">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <Avatar name={me.name || me.email} size={36} />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold">{me.name || me.email}</p>
              <div className="mt-1 scale-90 origin-left">
                <StatusTag s={me.role} />
              </div>
            </div>
          </div>
          <nav aria-label="Member app" className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:block lg:overflow-visible">
            {groups.map((g, gi) => (
              <div key={gi} className="contents lg:block lg:[&+&]:mt-5">
                {g.title && <p className="hidden px-2.5 pb-1.5 text-[12px] font-medium text-[var(--muted)] lg:block">{g.title}</p>}
                {g.items.map((it) => {
                  const active = path === it.href;
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      className="flex shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-[var(--muted)] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--fg)] aria-[current=page]:bg-[#1e222d] aria-[current=page]:text-[var(--fg)]"
                    >
                      {it.label}
                      {!!it.count && (
                        <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[11px] tabular-nums leading-none text-[var(--accent)]">
                          {it.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="mt-auto hidden gap-2 lg:grid">
            {isDemo && (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-3 text-[12.5px] leading-[1.5] text-[var(--muted)]">
                <p className="font-semibold text-[var(--c-orange)]">Demo mode</p>
                <p className="mt-1">Data lives in this browser only.</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(["member", "core", "admin"] as const).map((r) => (
                    <button key={r} type="button" onClick={() => demoBackend.signInAs(r)} className="rounded-full border border-[var(--border-input)] px-2 py-1 text-[12px] hover:border-[var(--accent)] hover:text-[var(--fg)]">
                      {r}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      demoBackend.resetDemo();
                      toast("Demo data reset", "info");
                    }}
                    className="rounded-full px-2 py-1 text-[12px] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--fg)]"
                  >
                    reset
                  </button>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={async () => {
                await (await backend()).signOut();
                toast("Signed out", "info");
              }}
              className="rounded-lg px-2.5 py-2 text-left text-[13.5px] font-medium text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
