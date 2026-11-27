import type { Metadata } from "next";
import { FeatureProfileCard, ProfileCard } from "@/components/cards/ProfileCard";
import { Empty, PageHeader, Section } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { faculty, team } from "@/content/site";
import { TeamRoster } from "./TeamRoster";

export const metadata: Metadata = { title: "Team · Mathletes" };

export default function TeamPage() {
  const ambassador = team.find((p) => p.role === "admin");
  const alumni = team.filter((p) => p.role === "alumni");
  return (
    <>
      <PageHeader
        eyebrow="Team"
        title="The people who run Mathletes"
        lede={<p>Students from every branch who run the sessions, build the projects and keep the club going. Members appear here only after they agree to a public profile.</p>}
      />
      <Section className="!pt-0">
        <ul className="grid gap-3 lg:grid-cols-2">
          {ambassador && <FeatureProfileCard p={ambassador} label="MATLAB Student Ambassador" />}
          {faculty ? (
            <li className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-[13px] font-semibold text-[var(--accent)]">Faculty coordinator</p>
              <p className="mt-2 text-[24px] font-[650] tracking-[-0.025em]">{faculty.name}</p>
              <p className="mt-1 text-[14px] text-[var(--muted)]">
                {faculty.title}, {faculty.department}
              </p>
            </li>
          ) : (
            <li className="flex">
              <div className="flex w-full flex-col justify-center rounded-xl border border-dashed border-[var(--border-strong)] p-6">
                <p className="text-[13px] font-semibold text-[var(--accent)]">Faculty coordinator</p>
                <p className="mt-2 text-[22px] font-[650] tracking-[-0.025em]">To be announced</p>
                <p className="mt-1.5 max-w-[40ch] text-[14.5px] leading-[1.6] text-[var(--muted)]">
                  The faculty member who mentors the club will be listed here with their department.
                </p>
              </div>
            </li>
          )}
        </ul>
      </Section>

      <Section eyebrow="Student coordinators" title="Core team and members" className="!pt-0">
        <TeamRoster people={team} />
      </Section>

      <Section eyebrow="Alumni" title="Where they went next" className="!pt-0">
        {alumni.length ? (
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {alumni.map((p) => (
              <ProfileCard key={p.name} p={p} />
            ))}
          </ul>
        ) : (
          <Empty title="No alumni listed yet">Former members appear here with their consent.</Empty>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <p className="mr-auto text-[15px] text-[var(--fg-2)]">Want your name on this page? Every member starts with the join form.</p>
          <ButtonLink href="/join" arrow>
            Join Mathletes
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
