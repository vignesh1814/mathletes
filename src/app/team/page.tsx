import type { Metadata } from "next";
import { Empty, PageHeader, SampleBadge, Section } from "@/components/site/PageHeader";
import { faculty, team, type Person } from "@/content/site";

export const metadata: Metadata = { title: "Team · Mathletes" };

const ORDER: Person["team"][] = ["Leads", "Technical", "Events", "Content and design", "Outreach"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function TeamPage() {
  return (
    <>
      <PageHeader
        label="Team"
        title="Who runs Mathletes"
        lede={<p>Core members by team. Members only appear here after they agree to show their name publicly.</p>}
      />
      <Section label="Faculty coordinator">
        {faculty ? (
          <p className="text-[17px]">
            {faculty.name}, {faculty.title}, {faculty.department}
          </p>
        ) : (
          <Empty title="Not announced yet">The faculty coordinator will be listed here once confirmed.</Empty>
        )}
      </Section>
      {ORDER.map((group) => {
        const people = team.filter((p) => p.team === group);
        if (!people.length) return null;
        return (
          <Section key={group} label={group}>
            <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {people.map((p) => (
                <li key={p.name} className="grid grid-cols-[3rem_1fr] items-center gap-4 py-4 sm:grid-cols-[3rem_1.2fr_1fr_1fr]">
                  <span aria-hidden className="grid h-12 w-12 place-items-center border border-[var(--line-strong)] font-mono text-[13px] text-[var(--muted)]">
                    {initials(p.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {p.name} {p.sample && <SampleBadge />}
                    </p>
                    <p className="text-[14px] text-[var(--muted)]">{p.position}</p>
                  </div>
                  <p className="col-start-2 font-mono text-[12px] text-[var(--muted)] sm:col-start-auto">
                    {p.branch} · year {p.year}
                  </p>
                  <p className="col-start-2 text-[14px] text-[#c4c8ce] sm:col-start-auto">{p.focus}</p>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}
    </>
  );
}
