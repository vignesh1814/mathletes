import type { Metadata } from "next";
import { Container, PageHeader, Section, SourceLink } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Stats } from "@/components/ui/Stats";
import { club, college, resources } from "@/content/site";

export const metadata: Metadata = { title: "About · Mathletes" };

const WHAT = [
  ["Sessions", "Short, hands-on workshops where everyone has MATLAB or Simulink open. No slides-only talks."],
  ["Onramps", "We help first and second years finish the free MathWorks Onramps and earn the certificates."],
  ["Projects", "Members build things in small groups and publish them here with code and figures."],
  ["Competitions", "We form teams for MathWorks student competitions and share what we learn."],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="A club for people who would rather compute it" lede={<p>{club.summary}</p>} />
      <Container>
        <Stats
          items={[
            { value: college.branches.length, label: "B.Tech branches welcome" },
            { value: resources.filter((r) => r.kind === "Onramp").length, label: "Free Onramps we run sessions on" },
            { value: 0, label: "Fees to join" },
          ]}
        />
      </Container>
      <Section eyebrow="What we do" title="Four things, done every semester">
        <dl className="grid gap-3 sm:grid-cols-2">
          {WHAT.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.05} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">
              <dt className="t-h3">{t}</dt>
              <dd className="mt-2 text-[15px] leading-[1.6] text-[var(--fg-2)]">{d}</dd>
            </Reveal>
          ))}
        </dl>
      </Section>
      <Section eyebrow="The ambassador" title="Run by a MATLAB Student Ambassador">
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="t-body">{club.ambassadorRole.text}</p>
            <p className="mt-3">
              <SourceLink href={club.ambassadorRole.source} />
            </p>
          </Reveal>
        </div>
      </Section>
      <Section eyebrow={college.short} title="Where we are">
        <Reveal>
          <p className="t-body">
            {college.name}, {college.city}. {college.affiliation}, on a {college.campus}. Members come from every branch:
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {college.branches.map((b) => (
              <li key={b} className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] text-[var(--fg-2)]">
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <SourceLink href={college.source} />
          </p>
        </Reveal>
      </Section>
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div>
            <h2 className="t-h2">Want in?</h2>
            <p className="t-body mt-2">Every branch, every year. Finish MATLAB Onramp and come to a session.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/join" arrow>
              Join Mathletes
            </ButtonLink>
            <ButtonLink href="/team" variant="secondary">
              Meet the team
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
