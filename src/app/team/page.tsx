import type { Metadata } from "next";
import { MemberCard } from "@/components/cards/MemberCard";
import { Empty, PageHeader, Section } from "@/components/site/PageHeader";
import { faculty, team } from "@/content/site";
import { TeamDirectory } from "./TeamDirectory";

export const metadata: Metadata = { title: "Team · Mathletes" };

export default function TeamPage() {
  const ambassador = team.find((p) => p.role === "admin");
  const leads = team.filter((p) => p.role === "core" && p.position.toLowerCase().includes("lead"));
  return (
    <>
      <PageHeader
        eyebrow="Team"
        title="The people who run Mathletes"
        lede={<p>Members appear here only after they agree to show their name publicly.</p>}
      />
      <Section className="!pt-0">
        <ul className="grid gap-3 md:grid-cols-2">
          {ambassador && <MemberCard p={ambassador} large />}
          {faculty ? (
            <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-[19px] font-semibold">{faculty.name}</p>
              <p className="mt-0.5 text-[13.5px] text-[var(--accent)]">Faculty coordinator</p>
              <p className="mt-0.5 text-[13px] text-[var(--muted)]">
                {faculty.title}, {faculty.department}
              </p>
            </li>
          ) : (
            <li>
              <Empty title="Faculty coordinator">To be announced. Their name and department will be listed here.</Empty>
            </li>
          )}
        </ul>
      </Section>
      <Section eyebrow="Leads" title="Core team" className="!pt-0">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((p) => (
            <MemberCard key={p.name} p={p} />
          ))}
        </ul>
      </Section>
      <Section eyebrow="Directory" title="Everyone" className="!pt-0">
        <TeamDirectory people={team} />
      </Section>
    </>
  );
}
