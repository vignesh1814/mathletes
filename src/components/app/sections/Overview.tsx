"use client";

import Link from "next/link";
import { events } from "@/content/site";
import { backend, canReview, useMe } from "@/lib/backend";
import { toast } from "@/components/ui/toast-store";
import { Loading, PageTitle, Panel, StatusTag, fmtDate, useData } from "../ui";

function completeness(p: NonNullable<ReturnType<typeof useMe>["me"]>) {
  const checks = [p.name, p.branch, p.year, p.bio, p.photo, Object.values(p.links ?? {}).some(Boolean)];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function Overview() {
  const { me } = useMe();
  const data = useData(async (b) => {
    const [subs, rsvps] = await Promise.all([b.mySubmissions(), b.myRsvps()]);
    const review = canReview(await b.me()) ? await Promise.all([b.joinRequests(), b.reviewQueue(), b.messages()]) : null;
    return { subs, rsvps, review };
  });
  if (!me) return null;
  const pct = completeness(me);
  const today = new Date().toISOString().slice(0, 10);
  const going = events.filter((e) => data.data?.rsvps.includes(e.slug) && e.date >= today);
  const first = me.name.split(/\s+/)[0] || "there";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle title={`Hi, ${first}`} lede="Your corner of Mathletes: profile, submissions and the sessions you are going to." />
      {data.loading ? (
        <Loading rows={4} />
      ) : (
        <>
          {data.data?.review && (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { href: "/app/review/requests", n: data.data.review[0].filter((x) => x.status === "pending").length, label: "Join requests waiting" },
                { href: "/app/review/submissions", n: data.data.review[1].filter((x) => x.status === "pending").length, label: "Submissions to review" },
                { href: "/app/review/messages", n: data.data.review[2].filter((x) => x.status === "new").length, label: "New messages" },
              ].map((t) => (
                <Link key={t.href} href={t.href} className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 transition-colors hover:border-[var(--border-strong)]">
                  <b className="block text-[32px] font-[650] leading-none tracking-[-0.04em] tabular-nums">{t.n}</b>
                  <span className="mt-1.5 flex items-center justify-between text-[13px] text-[var(--muted)]">
                    {t.label}
                    <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-[3px]">→</span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Profile" actions={<Link href="/app/profile" className="text-[13px] font-medium text-[var(--accent)]">Edit</Link>}>
              <div className="p-4">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-[var(--fg-2)]">{pct}% complete</span>
                  <span className="text-[var(--muted)]">{me.public ? "Shown on the team page" : "Private"}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500" style={{ width: `${pct}%` }} />
                </div>
                {pct < 100 && <p className="mt-3 text-[13.5px] text-[var(--muted)]">Add a short bio and a link so people know what you work on.</p>}
              </div>
            </Panel>

            <Panel title="Sessions you are going to" actions={<Link href="/app/events" className="text-[13px] font-medium text-[var(--accent)]">All events</Link>}>
              {going.length ? (
                <ul className="divide-y divide-[var(--border)]">
                  {going.map((e) => (
                    <li key={e.slug} className="flex items-center justify-between gap-3 px-4 py-3 text-[14px]">
                      <span className="min-w-0 truncate">{e.title}</span>
                      <span className="shrink-0 font-mono text-[12.5px] text-[var(--muted)]">{fmtDate(`${e.date}T00:00:00+05:30`)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-[14px] text-[var(--muted)]">
                  Nothing yet. <Link href="/app/events" className="text-[var(--accent)]">Pick a session</Link> and RSVP so we can plan seats.
                </p>
              )}
            </Panel>
          </div>

          <Panel title="Your submissions" actions={<Link href="/app/submit" className="text-[13px] font-medium text-[var(--accent)]">Submit work</Link>}>
            {data.data?.subs.length ? (
              <ul className="divide-y divide-[var(--border)]">
                {data.data.subs.map((s) => (
                  <li key={s.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">{s.title}</span>
                      {s.review_note && <span className="mt-0.5 block text-[13px] text-[var(--c-orange)]">Reviewer: {s.review_note}</span>}
                    </span>
                    <span className="text-[12.5px] capitalize text-[var(--muted)]">{s.kind}</span>
                    <StatusTag s={s.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-[14px] text-[var(--muted)]">Built something in MATLAB or Simulink? Submit it and a core member will review it for the site.</p>
            )}
          </Panel>

          <button
            type="button"
            className="justify-self-start text-[13.5px] font-medium text-[var(--muted)] hover:text-[var(--fg)] lg:hidden"
            onClick={async () => {
              await (await backend()).signOut();
              toast("Signed out", "info");
            }}
          >
            Sign out
          </button>
        </>
      )}
    </div>
  );
}
