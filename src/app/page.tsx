import { HeroFigure } from "@/components/hero/HeroFigure";
import Link from "next/link";
import { BracketLink } from "@/components/ui/BracketLink";
import { SampleBadge } from "@/components/site/PageHeader";
import { events, projects, resources } from "@/content/site";

export const revalidate = 3600;

export default function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const next = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const latest = [...projects].sort((a, b) => b.year - a.year)[0];
  const start = resources.find((r) => r.kind === "Onramp");
  const cards = [
    next && {
      label: "Next event",
      href: "/events",
      title: next.title,
      meta: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${next.date}T00:00:00+05:30`)),
      sample: next.sample,
    },
    latest && { label: "Latest project", href: "/projects", title: latest.title, meta: latest.toolboxes[0], sample: latest.sample },
    start && { label: "New to MATLAB", href: "/learn", title: start.title, meta: "free, self-paced", sample: false },
  ].filter(Boolean) as { label: string; href: string; title: string; meta: string; sample?: boolean }[];
  return (
    <>
        <section className="relative mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 pb-12 pt-10 sm:px-8 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-12 lg:gap-0 lg:pb-10 lg:pt-12">
          <div className="relative z-10 flex flex-col justify-between lg:col-span-5 lg:pr-6">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--muted)]">
                MATLAB Student Ambassador club
                <span className="mx-2 text-[var(--line-strong)]">/</span>
                VNRVJIET, Hyderabad
              </p>
              <h1 className="mt-6 text-[clamp(3.25rem,7.4vw,6.75rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
                Mathletes
              </h1>
              <p className="mt-6 max-w-[30rem] text-[17px] leading-[1.55] text-[#c4c8ce]">
                We learn MATLAB by using it. Workshops, member projects and contests, run by students for any branch
                and any year.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <BracketLink href="/join">Join Mathletes</BracketLink>
                <BracketLink href="/projects" variant="ghost">
                  See member projects
                </BracketLink>
              </div>
            </div>

            <dl className="mt-12 hidden max-w-[26rem] border-t border-[var(--line)] pt-4 font-mono text-[12px] leading-[1.6] text-[var(--muted)] lg:block">
              <dt className="text-[var(--fg)]">Fig. 1</dt>
              <dd>
                The first eigenfunction of the L-shaped membrane, the surface behind the MathWorks logo. Hover it for
                values, drag to turn it.
              </dd>
            </dl>
          </div>

          <div className="relative aspect-[1/1.02] w-full lg:col-span-7 lg:aspect-auto">
            <HeroFigure />
          </div>
        </section>

        <section aria-label="Highlights" className="border-t border-[var(--line)]">
          <ul className="mx-auto grid max-w-[1440px] px-4 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr]">
            {cards.map((c) => (
              <li key={c.label} className="border-b border-[var(--line)] md:border-b-0 md:border-r md:last:border-r-0">
                <Link href={c.href} className="group block py-7 md:px-6">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {c.label} {c.sample && <SampleBadge />}
                  </p>
                  <p className="mt-3 text-[19px] font-bold leading-[1.25] tracking-[-0.02em] group-hover:text-[var(--p-yellow)]">{c.title}</p>
                  <p className="mt-2 font-mono text-[12px] text-[var(--muted)]">{c.meta}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
    </>
  );
}
