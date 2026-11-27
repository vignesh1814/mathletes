import type { Metadata } from "next";
import {
  Container,
  PageHeader,
  Section,
  SourceLink,
} from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Stats } from "@/components/ui/Stats";
import { MapCard } from "@/components/contact/MapCard";
import { club, college, resources } from "@/content/site";

export const metadata: Metadata = { title: "About · Mathletes" };

const WHAT = [
  [
    "Sessions",
    "Short, hands-on workshops where everyone has MATLAB or Simulink open. No slides-only talks.",
  ],
  [
    "Onramps",
    "We help first and second years finish the free MathWorks Onramps and earn the certificates.",
  ],
  [
    "Projects",
    "Members build things in small groups and publish them here with code and figures.",
  ],
  [
    "Competitions",
    "We form teams for MathWorks student competitions and share what we learn.",
  ],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A club for people who would rather compute it"
        lede={<p>{club.summary}</p>}
      />
      <Container>
        <Stats
          items={[
            {
              value: college.branches.length,
              label: "B.Tech branches welcome",
            },
            {
              value: resources.filter((r) => r.kind === "Onramp").length,
              label: "Free Onramps we run sessions on",
            },
            { value: 0, label: "Fees to join" },
          ]}
        />
      </Container>
      <Section eyebrow="What we do" title="Four things, done every semester">
        <ol className="border-t border-[var(--border)]">
          {WHAT.map(([t, d], i) => (
            <Reveal
              as="li"
              key={t}
              delay={i * 0.05}
              className="group grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 border-b border-[var(--border)] py-6 transition-colors duration-300 hover:bg-[var(--surface)] sm:grid-cols-[5rem_minmax(0,16rem)_minmax(0,1fr)] sm:px-3"
            >
              <span className="font-mono text-[13px] text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[clamp(22px,2.6vw,30px)] font-[650] leading-[1.1] tracking-[-0.03em]">
                {t}
              </h3>
              <p className="col-start-2 text-[15.5px] leading-[1.6] text-[var(--fg-2)] sm:col-start-3">
                {d}
              </p>
            </Reveal>
          ))}
        </ol>
      </Section>
      <Section
        eyebrow="The ambassador"
        title="Run by a MATLAB Student Ambassador"
      >
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <figure className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-8">
              <blockquote className="text-[clamp(20px,2.2vw,26px)] font-[550] leading-[1.35] tracking-[-0.02em] text-[var(--fg)]">
                <span aria-hidden className="mr-1 text-[var(--accent)]">
                  “
                </span>
                {club.ambassadorRole.text}
              </blockquote>
              <figcaption className="mt-5">
                <SourceLink href={club.ambassadorRole.source} />
              </figcaption>
            </figure>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.06}>
            <ul className="grid gap-4 text-[15px] leading-[1.6] text-[var(--fg-2)]">
              {[
                [
                  "Runs the sessions",
                  "Plans the semester with the core team and teaches the first workshops.",
                ],
                [
                  "Links to MathWorks",
                  "Gets session material, competition news and speaker visits for the club.",
                ],
                [
                  "Hands over",
                  "Trains the next ambassador so the club outlives any one batch.",
                ],
              ].map(([t, d]) => (
                <li
                  key={t}
                  className="border-l-2 border-[var(--border-strong)] pl-4 transition-colors hover:border-[var(--accent)]"
                >
                  <b className="block font-semibold text-[var(--fg)]">{t}</b>
                  {d}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>
      <Section eyebrow={college.short} title="Where we are">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="t-body">
              {college.name}, {college.city}. {college.affiliation}, on a{" "}
              {college.campus}. Members come from every branch:
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {college.branches.map((b) => (
                <li
                  key={b}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] text-[var(--fg-2)]"
                >
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <SourceLink href={college.source} />
            </p>
          </Reveal>
          <Reveal className="lg:col-span-6" delay={0.06}>
            <MapCard
              query={college.mapsQuery}
              label={`${college.short} campus`}
              address={college.address}
            />
          </Reveal>
        </div>
      </Section>
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div>
            <h2 className="t-h2">Want in?</h2>
            <p className="t-body mt-2">
              Every branch, every year. Finish MATLAB Onramp and come to a
              session.
            </p>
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
