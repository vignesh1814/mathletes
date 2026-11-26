import type { Metadata } from "next";
import { Empty, PageHeader, SampleBadge, Section, SourceLink } from "@/components/site/PageHeader";
import { events, type ClubEvent } from "@/content/site";

export const metadata: Metadata = { title: "Events · Mathletes" };
export const revalidate = 3600;

const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function EventRow({ e }: { e: ClubEvent }) {
  const d = new Date(`${e.date}T00:00:00+05:30`);
  return (
    <li className="grid gap-3 border-b border-[var(--line)] py-6 md:grid-cols-[9rem_1fr]">
      <div className="font-mono text-[13px] tabular-nums">
        <p>{fmt.format(d)}</p>
        {e.time && <p className="text-[var(--muted)]">{e.time}</p>}
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
          {e.kind}
          {e.external && <span className="border border-[var(--line-strong)] px-1.5 py-px">Run by MathWorks</span>}
          {e.sample && <SampleBadge />}
        </p>
        <h3 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">{e.title}</h3>
        <p className="mt-1 text-[14px] text-[var(--muted)]">{e.venue}</p>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.6] text-[#c4c8ce]">{e.summary}</p>
        {e.source && (
          <div className="mt-2">
            <SourceLink href={e.source} />
          </div>
        )}
      </div>
    </li>
  );
}

export default function EventsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader label="Events" title="Sessions, talks and contests" lede={<p>RSVP opens with the member area. Until then, just turn up.</p>} />
      <Section label="Upcoming">
        {upcoming.length ? (
          <ol className="border-t border-[var(--line)]">{upcoming.map((e) => <EventRow key={e.slug} e={e} />)}</ol>
        ) : (
          <Empty title="Nothing scheduled right now">New sessions are announced here and on the club&apos;s channels.</Empty>
        )}
      </Section>
      <Section label="Past">
        {past.length ? (
          <ol className="border-t border-[var(--line)]">{past.map((e) => <EventRow key={e.slug} e={e} />)}</ol>
        ) : (
          <Empty title="No past events yet">Recaps and photos appear here after each event.</Empty>
        )}
      </Section>
    </>
  );
}
