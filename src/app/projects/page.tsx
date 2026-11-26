import type { Metadata } from "next";
import { Empty, PageHeader, SampleBadge, Section } from "@/components/site/PageHeader";
import { projects } from "@/content/site";

export const metadata: Metadata = { title: "Projects · Mathletes" };

export default function ProjectsPage() {
  const years = [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a);
  return (
    <>
      <PageHeader
        label="Projects"
        title="What members built"
        lede={<p>Each project lists the toolboxes it used, so you can find one close to what you want to try.</p>}
      />
      {projects.length === 0 && (
        <Section label="Projects">
          <Empty title="No projects yet">Members can submit projects from their profile once the member area opens.</Empty>
        </Section>
      )}
      {years.map((y) => (
        <Section key={y} label={String(y)}>
          <ol className="border-t border-[var(--line)]">
            {projects
              .filter((p) => p.year === y)
              .map((p, i) => (
                <li key={p.slug} className="grid gap-3 border-b border-[var(--line)] py-6 md:grid-cols-[4rem_1fr_16rem]">
                  <span className="font-mono text-[12px] text-[var(--muted)]">Fig. {y % 100}.{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-center gap-2 text-[20px] font-bold tracking-[-0.02em]">
                      {p.title} {p.sample && <SampleBadge />}
                    </h3>
                    <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.6] text-[#c4c8ce]">{p.summary}</p>
                    <p className="mt-2 text-[13px] text-[var(--muted)]">{p.authors.join(", ")}</p>
                  </div>
                  <ul className="flex flex-wrap content-start gap-1.5">
                    {p.toolboxes.map((t) => (
                      <li key={t} className="border border-[var(--line)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--muted)]">
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ol>
        </Section>
      ))}
    </>
  );
}
