import type { Metadata } from "next";
import { FeatureProfileCard, ProfileCard } from "@/components/cards/ProfileCard";
import { BigCta } from "@/components/site/BigCta";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { faculty, team } from "@/content/site";
import { TeamRoster } from "./TeamRoster";

export const metadata: Metadata = { title: "Team · Mathletes" };

export default function TeamPage() {
  const ambassador = team.find((p) => p.role === "admin");
  const alumni = team.filter((p) => p.role === "alumni");
  return (
    <>
      <PageHeader eyebrow="Team" title="The people behind it." />
      <Section className="!pt-0">
        <ul>{ambassador && <FeatureProfileCard p={ambassador} label="MATLAB Student Ambassador" />}</ul>
        <p className="mt-10 border-t border-[var(--border)] pt-5 text-[14px] text-[var(--muted)]">
          Faculty coordinator <span className="ml-3 text-[var(--fg)]">{faculty ? `${faculty.name}, ${faculty.department}` : "To be announced"}</span>
        </p>
      </Section>

      <Section title="Core team" className="!pt-0">
        <TeamRoster people={team} />
      </Section>

      {alumni.length > 0 && (
        <Section title="Alumni" className="!pt-0">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {alumni.map((p) => (
              <ProfileCard key={p.name} p={p} />
            ))}
          </ul>
        </Section>
      )}
      <BigCta />
    </>
  );
}
