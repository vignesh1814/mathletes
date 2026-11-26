import { SiteHeader } from "@/components/SiteHeader";
import { HeroFigure } from "@/components/hero/HeroFigure";
import { BracketLink } from "@/components/ui/BracketLink";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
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
                <BracketLink href="#join">Join Mathletes</BracketLink>
                <BracketLink href="#projects" variant="ghost">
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
      </main>
    </>
  );
}
