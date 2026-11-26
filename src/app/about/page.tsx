import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section, SourceLink } from "@/components/site/PageHeader";
import { club, college } from "@/content/site";

export const metadata: Metadata = { title: "About · Mathletes" };

export default function AboutPage() {
  return (
    <>
      <PageHeader label="About" title="A club for people who would rather compute it" lede={<p>{club.summary}</p>} />
      <Section label="What we do">
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {[
            ["Sessions", "Short, hands-on workshops where everyone has MATLAB or Simulink open. No slides-only talks."],
            ["Onramps", "We help first and second years finish the free MathWorks Onramps and get the certificates."],
            ["Projects", "Members build things in small groups and publish them here with code and figures."],
            ["Competitions", "We form teams for MathWorks student competitions and share what we learn."],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-[var(--line)] pt-4">
              <dt className="font-semibold">{t}</dt>
              <dd className="mt-1.5 text-[15px] leading-[1.6] text-[var(--muted)]">{d}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section label="The ambassador">
        <p className="max-w-[60ch] text-[17px] leading-[1.6]">{club.ambassadorRole.text}</p>
        <div className="mt-3">
          <SourceLink href={club.ambassadorRole.source} />
        </div>
      </Section>
      <Section label={college.short}>
        <p className="max-w-[60ch] text-[17px] leading-[1.6]">
          {college.name}, {college.city}. {college.affiliation}, on a {college.campus}.
        </p>
        <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.1em] text-[var(--muted)]">Members come from every branch</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {college.branches.map((b) => (
            <li key={b} className="border border-[var(--line)] px-2 py-1 text-[13px] text-[#c4c8ce]">
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <SourceLink href={college.source} />
        </div>
      </Section>
      <Section label="Next">
        <p className="text-[17px]">
          <Link href="/team" className="underline underline-offset-4 hover:text-[var(--p-yellow)]">Meet the team</Link>
          <span className="mx-3 text-[var(--line-strong)]">/</span>
          <Link href="/join" className="underline underline-offset-4 hover:text-[var(--p-yellow)]">Join the club</Link>
        </p>
      </Section>
    </>
  );
}
