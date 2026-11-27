import type { Metadata } from "next";
import { MapCard } from "@/components/contact/MapCard";
import { BigCta } from "@/components/site/BigCta";
import { Container, PageHeader, Section } from "@/components/site/PageHeader";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/content/photos";
import { college } from "@/content/site";

export const metadata: Metadata = { title: "About · Mathletes" };

const WHAT = [
  ["Sessions", "Hands-on, laptops open."],
  ["Onramps", "Free MathWorks courses, finished together."],
  ["Projects", "Small teams, published here."],
  ["Competitions", "MathWorks contests, entered as teams."],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="For people who would rather compute it." lede={<p>The MATLAB club at {college.short}. Every branch, every year.</p>} />

      <div className="px-4 sm:px-8">
        <Reveal className="mx-auto max-w-[1400px]">
          <Photo photo={scenes.lecture} width={1800} priority className="aspect-[16/10] rounded-3xl sm:aspect-[21/9]" />
        </Reveal>
      </div>

      <Section title="What we do">
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {WHAT.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 0.05} className="flex min-h-[220px] flex-col justify-between bg-[var(--ink)] p-6 transition-colors duration-300 hover:bg-[var(--surface)]">
              <span className="font-mono text-[12px] text-[var(--muted)]">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-[26px] font-[650] leading-[1.05] tracking-[-0.03em]">{t}</h3>
                <p className="mt-2 text-[15px] text-[var(--muted)]">{d}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <section className="pb-20 sm:pb-32">
        <Container>
          <Reveal className="grid items-center gap-10 lg:grid-cols-12">
            <Photo photo={scenes.laptops} width={1000} className="aspect-[4/5] rounded-3xl lg:col-span-5" />
            <div className="lg:col-span-6 lg:col-start-7">
              <p className="t-eyebrow">The ambassador</p>
              <p className="t-display mt-5">Led by a MATLAB Student Ambassador.</p>
              <p className="t-lede mt-6">A student chosen by MathWorks to run the club, bring in sessions and pass it on to the next batch.</p>
            </div>
          </Reveal>
        </Container>
      </section>

      <Section title="Find us">
        <Reveal>
          <MapCard query={college.mapsQuery} label={`${college.short} campus`} address={college.address} />
        </Reveal>
      </Section>

      <BigCta />
    </>
  );
}
