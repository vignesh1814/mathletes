import Link from "next/link";
import { EventRow } from "@/components/cards/EventRow";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { ContourBand } from "@/components/hero/ContourBand";
import { HeroFigure } from "@/components/hero/HeroFigure";
import { HeroScroll } from "@/components/hero/HeroScroll";
import { Empty, Section } from "@/components/site/PageHeader";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Stats } from "@/components/ui/Stats";
import { college, events, projects, resources } from "@/content/site";

export const revalidate = 3600;

export default function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const next = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.year - a.year);
  const [featured, ...rest] = ordered;

  return (
    <>
      <HeroScroll targetId="hero" />
      {/* landing layer: MATLAB figure */}
      <section id="hero" className="relative">
        <div className="grid grid-cols-1 lg:min-h-[calc(100svh-66px)] lg:grid-cols-2">
          {/* left half: copy, aligned to the 1200px content column */}
          <div className="relative z-10 flex flex-col justify-between px-4 pb-8 pt-12 sm:px-8 lg:ml-auto lg:w-full lg:max-w-[600px] lg:pb-10 lg:pr-10 lg:pt-16">
            <div>
              <p className="intro-rise font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--muted)]" style={{ transitionDelay: "60ms" }}>
                MATLAB Student Ambassador club
                <span className="mx-2 text-[var(--line-strong)]">/</span>
                {college.short}
              </p>
              <h1 className="t-hero intro-rise mt-6" style={{ transitionDelay: "120ms" }}>
                Mathletes
              </h1>
              <p className="intro-rise mt-6 max-w-[30rem] text-[17px] leading-[1.55] text-[var(--fg-2)]" style={{ transitionDelay: "200ms" }}>
                We learn MATLAB by using it. Workshops, member projects and contests, run by students for any branch and any year.
              </p>
              <div className="intro-rise mt-9 flex flex-wrap items-center gap-3" style={{ transitionDelay: "280ms" }}>
                <ButtonLink href="/join" arrow>
                  Join Mathletes
                </ButtonLink>
                <ButtonLink href="/projects" variant="secondary">
                  See member projects
                </ButtonLink>
              </div>
            </div>
            <dl className="intro-rise mt-12 hidden max-w-[26rem] border-t border-[var(--line)] pt-4 font-mono text-[12px] leading-[1.6] text-[var(--muted)] lg:block" style={{ transitionDelay: "360ms" }}>
              <dt className="text-[var(--fg)]">Fig. 1</dt>
              <dd>The first eigenfunction of the L-shaped membrane, the surface behind the MathWorks logo. Hover it for values, drag to turn it, scroll to flatten it.</dd>
            </dl>
          </div>
          {/* right half: the figure, full bleed to the viewport edge */}
          <div className="relative aspect-square w-full lg:aspect-auto">
            <HeroFigure />
          </div>
        </div>
      </section>
      <ContourBand />

      {/* product layer */}
      <Section className="!pt-10">
        <Stats
          items={[
            { value: college.branches.length, label: "Branches you can join from" },
            { value: resources.filter((r) => r.kind === "Onramp").length, label: "Free Onramps we run sessions on" },
            { value: projects.length, label: "Member projects on the site" },
          ]}
        />
      </Section>

      <Section eyebrow="Projects" title="Built by members" className="!pt-0">
        {featured ? (
          <div className="grid gap-3 lg:grid-cols-12">
            <Reveal className="lg:col-span-7 [&>*]:h-full">
              <ProjectCard p={featured} tall />
            </Reveal>
            <div className="grid gap-3 lg:col-span-5">
              {rest.slice(0, 2).map((p, i) => (
                <Reveal key={p.slug} delay={0.05 * (i + 1)}>
                  <ProjectCard p={p} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : (
          <Empty title="No projects yet">The first member projects will appear here.</Empty>
        )}
        <div className="mt-6">
          <TextLink href="/projects">All projects</TextLink>
        </div>
      </Section>

      <Section eyebrow="Events" title="Coming up" className="!pt-0">
        {next.length ? (
          <ul className="grid gap-2">
            {next.map((e) => (
              <EventRow key={e.slug} e={e} />
            ))}
          </ul>
        ) : (
          <Empty title="Nothing scheduled right now">New sessions are announced on the events page first.</Empty>
        )}
        <div className="mt-6">
          <TextLink href="/events">All events</TextLink>
        </div>
      </Section>

      <Section className="!pt-0">
        <Reveal>
          <div className="grid gap-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <h2 className="t-h2">Start with MATLAB Onramp, then come to a session.</h2>
              <p className="t-body mt-3">
                Every branch, every year, no fee. <Link href="/learn" className="text-[var(--accent)] hover:underline">See where to start</Link>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
              <ButtonLink href="/join" arrow>
                Join Mathletes
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
