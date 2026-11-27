import Link from "next/link";
import { HeroFigure } from "@/components/hero/HeroFigure";
import { HeroScroll } from "@/components/hero/HeroScroll";
import { ProjectTile } from "@/components/home/ProjectTile";
import { BigCta } from "@/components/site/BigCta";
import { Container } from "@/components/site/PageHeader";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { eventPhotos, personPhoto, scenes } from "@/content/photos";
import { college, events, projects, resources, team } from "@/content/site";

export const revalidate = 3600;

const TZ = "Asia/Kolkata";
const dayMonth = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: TZ });

export default function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const next = events.filter((e) => e.date >= today && !e.external).sort((a, b) => a.date.localeCompare(b.date))[0];
  const shown = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.year - a.year).slice(0, 3);
  const faces = team.filter((p) => p.role !== "alumni");
  const onramps = resources.filter((r) => r.kind === "Onramp").length;

  return (
    <>
      <HeroScroll targetId="hero" />

      {/* 1. hero: name on the left, the logo surface on the right */}
      <section id="hero" className="relative">
        <div className="grid grid-cols-1 lg:min-h-[calc(100svh-66px)] lg:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center px-4 pb-12 pt-16 sm:px-8 lg:ml-auto lg:w-full lg:max-w-[600px] lg:pb-24 lg:pr-10">
            <p className="t-eyebrow intro-rise" style={{ transitionDelay: "60ms" }}>
              MATLAB Student Ambassador club · {college.short}
            </p>
            <h1 className="t-hero intro-rise mt-7" style={{ transitionDelay: "120ms" }}>
              Mathletes
            </h1>
            <p className="t-lede intro-rise mt-7 max-w-[26rem]" style={{ transitionDelay: "200ms" }}>
              Learn MATLAB by building real things, with people who like maths as much as you do.
            </p>
            <div className="intro-rise mt-10 flex flex-wrap gap-3" style={{ transitionDelay: "280ms" }}>
              <ButtonLink href="/join" arrow>
                Join the club
              </ButtonLink>
              <ButtonLink href="/projects" variant="secondary">
                See what we build
              </ButtonLink>
            </div>
          </div>
          <div className="relative aspect-square w-full lg:aspect-auto">
            <HeroFigure />
          </div>
        </div>
      </section>

      {/* 2. one sentence, said big */}
      <section className="pb-16 pt-28 sm:pb-24 sm:pt-40">
        <Container>
          <Reveal>
            <p className="t-display max-w-[20ch]">
              Every week we open laptops, pick a problem, <span className="text-[var(--muted)]">and leave with something that works.</span>
            </p>
          </Reveal>
        </Container>
      </section>

      {/* 3. photos of sessions */}
      <section aria-label="Club sessions" className="px-4 sm:px-8">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[260px_260px]">
          <Reveal className="col-span-2 lg:col-span-7 lg:row-span-2">
            <Shot photo={scenes.workshop} label="Weekly sessions" className="aspect-[4/3] lg:aspect-auto lg:h-full" big />
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.06}>
            <Shot photo={scenes.lab} label="Lab builds" className="aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-full" />
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.12}>
            <Shot photo={scenes.hackathon} label="Contests" className="aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-full" />
          </Reveal>
        </div>
      </section>

      {/* 4. three numbers, no boxes */}
      <section className="py-24 sm:py-32">
        <Container>
          <dl className="grid gap-10 sm:grid-cols-3 sm:gap-6">
            {[
              [String(college.branches.length), "branches, all welcome"],
              [String(onramps), "free MathWorks courses we teach"],
              ["₹0", "to join, ever"],
            ].map(([n, l], i) => (
              <Reveal key={l} delay={i * 0.06} className="border-t border-[var(--border)] pt-6">
                <dd className="text-[clamp(56px,7vw,96px)] font-[760] leading-none tracking-[-0.05em] [font-stretch:110%]">{n}</dd>
                <dt className="mt-3 text-[15px] text-[var(--muted)]">{l}</dt>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* 5. projects */}
      <section className="pb-24 sm:pb-36">
        <Container>
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-14">
            <h2 className="t-display">Built by members</h2>
            <TextLink href="/projects">All projects</TextLink>
          </Reveal>
          <div className="grid gap-x-5 gap-y-12 lg:grid-cols-12">
            {shown[0] && (
              <Reveal className="lg:col-span-7">
                <ProjectTile p={shown[0]} large />
              </Reveal>
            )}
            <div className="grid gap-y-12 sm:grid-cols-2 sm:gap-x-5 lg:col-span-5 lg:grid-cols-1">
              {shown.slice(1).map((p, i) => (
                <Reveal key={p.slug} delay={0.06 * (i + 1)}>
                  <ProjectTile p={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 6. the next session, as a poster */}
      {next && (
        <section className="px-4 sm:px-8">
          <Reveal className="mx-auto max-w-[1400px]">
            <Link href="/events" className="zoom-on-hover group relative block overflow-hidden rounded-3xl">
              <Photo photo={scenes[eventPhotos[next.kind]]} width={1600} className="absolute inset-0" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,12,16,.92)_0%,rgba(11,12,16,.7)_45%,rgba(11,12,16,.15)_100%)]" />
              <div className="relative flex min-h-[440px] flex-col justify-between p-6 sm:min-h-[520px] sm:p-12">
                <p className="t-eyebrow text-white/70">Next session</p>
                <div>
                  <p className="text-[clamp(64px,10vw,150px)] font-[780] leading-[0.85] tracking-[-0.05em] [font-stretch:115%]">
                    {dayMonth.format(new Date(`${next.date}T00:00:00+05:30`))}
                  </p>
                  <h2 className="mt-6 max-w-[22ch] text-[clamp(22px,2.4vw,32px)] font-semibold leading-[1.15] tracking-[-0.02em]">{next.title}</h2>
                  <p className="mt-3 text-[15px] text-white/70">{[next.time, next.venue].filter(Boolean).join(" · ")}</p>
                  <span className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-[11px] text-[14px] font-medium text-[var(--ink)]">
                    RSVP <span className="transition-transform group-hover:translate-x-[3px]">→</span>
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        </section>
      )}

      {/* 7. the people */}
      <section className="py-28 sm:py-40">
        <Container>
          <Reveal className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="t-display max-w-[14ch]">Run by students, for students.</h2>
              <div className="mt-8">
                <TextLink href="/team">Meet the team</TextLink>
              </div>
            </div>
            <ul className="flex -space-x-4 lg:col-span-5 lg:justify-end" aria-label="Some of the team">
              {faces.slice(0, 6).map((p, i) => (
                <li key={p.name} className="rounded-full ring-4 ring-[var(--ink)]" style={{ zIndex: 10 - i }}>
                  <Photo photo={personPhoto(p.name, team.indexOf(p))} width={160} height={160} className="h-16 w-16 rounded-full sm:h-20 sm:w-20" />
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      <BigCta />
    </>
  );
}

function Shot({
  photo,
  label,
  className = "",
  big = false,
}: {
  photo: (typeof scenes)[keyof typeof scenes];
  label: string;
  className?: string;
  big?: boolean;
}) {
  return (
    <figure className={`zoom-on-hover relative overflow-hidden rounded-2xl ${className}`}>
      <Photo photo={photo} width={big ? 1400 : 800} className="absolute inset-0" />
      <figcaption className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1.5 text-[13px] text-white/90 backdrop-blur-md">
        {label}
      </figcaption>
    </figure>
  );
}
