import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { Container, Section } from "@/components/site/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { FigureCover } from "@/components/ui/FigureCover";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { projectImage } from "@/content/photos";
import { projects } from "@/content/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return { title: p ? `${p.title} · Mathletes` : "Project · Mathletes", description: p?.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return <ProjectDetail p={p} />;
}

export function ProjectDetail({ p }: { p: (typeof projects)[number] }) {
  const more = projects.filter((x) => x.slug !== p.slug).slice(0, 2);
  const photo = projectImage(p);
  return (
    <>
      <Container className="pb-10 pt-12 sm:pt-16">
        <Reveal>
          <Link href="/projects" className="text-[14px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--fg)]">
            ← All projects
          </Link>
          <p className="t-eyebrow mt-8 flex items-center gap-2">
            {p.year}
          </p>
          <h1 className="t-page mt-4 max-w-[22ch]">{p.title}</h1>
          <p className="t-body mt-5">{p.result}</p>
        </Reveal>
      </Container>
      <Container>
        <figure>
          <div className="relative h-[260px] overflow-hidden rounded-2xl border border-[var(--border)] sm:h-[480px]">
            {photo ? <Photo photo={photo} width={2000} priority className="absolute inset-0" /> : <FigureCover seed={p.slug} />}
          </div>
          {photo?.credit && (
            <figcaption className="mt-2 text-right text-[12px] text-[var(--muted)]">
              Photo:{" "}
              <a href={photo.credit.url} target="_blank" rel="noreferrer" className="hover:text-[var(--fg)]">
                {photo.credit.name}
              </a>{" "}
              / Unsplash
            </figcaption>
          )}
        </figure>
      </Container>
      <Section className="!pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-[18px] leading-[1.6] text-[var(--fg)]">{p.summary}</p>
            {p.body.map((para, i) => (
              <p key={i} className="t-body mt-5">
                {para}
              </p>
            ))}
          </div>
          <aside className="lg:col-span-4">
            <dl className="sticky top-24 grid gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[14px]">
              <div>
                <dt className="text-[13px] text-[var(--muted)]">Built by</dt>
                <dd className="mt-2 grid gap-2">
                  {p.authors.map((a) => (
                    <span key={a} className="flex items-center gap-2 text-[var(--fg-2)]">
                      <Avatar name={a} size={24} /> {a}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[var(--muted)]">Toolboxes</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {p.toolboxes.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[var(--muted)]">Year</dt>
                <dd className="mt-1 font-mono text-[13px]">{p.year}</dd>
              </div>
              {p.repo && (
                <div>
                  <dt className="text-[13px] text-[var(--muted)]">Code</dt>
                  <dd className="mt-1">
                    <a href={p.repo} className="text-[var(--accent)]" target="_blank" rel="noreferrer">
                      Repository ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </Section>
      {more.length > 0 && (
        <Section eyebrow="More projects" className="!pt-0">
          <ul className="grid gap-3 md:grid-cols-2">
            {more.map((m) => (
              <li key={m.slug}>
                <ProjectCard p={m} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
