import type { Metadata } from "next";
import { Container, SourceLink } from "@/components/site/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { resources, type Resource } from "@/content/site";
import { ReadingProgress } from "./ReadingProgress";
import { MemberArticles } from "@/components/community/MemberWork";

export const metadata: Metadata = { title: "Learn · Mathletes" };

const GROUPS: { kind: Resource["kind"]; id: string; title: string; intro: string }[] = [
  { kind: "Onramp", id: "start", title: "Start here", intro: "Free, self-paced and browser based. Each Onramp ends with a certificate you can attach to your join request. Onramps run on a laptop or desktop." },
  { kind: "Access", id: "get-matlab", title: "Get MATLAB", intro: "You do not need to install anything to begin." },
  { kind: "Community", id: "practise", title: "Ask and practise", intro: "When you are stuck, someone has usually asked already." },
  { kind: "Competition", id: "compete", title: "Compete", intro: "MathWorks runs student competitions through the year. We form teams for the ones that fit." },
];

export default function LearnPage() {
  const groups = GROUPS.filter((g) => resources.some((r) => r.kind === g.kind));
  return (
    <>
      <ReadingProgress />
      <Container className="pb-24 pt-16 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[200px_minmax(0,66ch)_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-[13px] font-semibold text-[var(--fg)]">On this page</p>
              <ul className="mt-3 grid gap-2 border-l border-[var(--border)] text-[14px]">
                {groups.map((g) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="-ml-px block border-l border-transparent pl-3 text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)]">
                      {g.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
          <article className="min-w-0">
            <Reveal>
              <p className="t-eyebrow">Learn</p>
              <h1 className="t-page mt-4">Where to start with MATLAB</h1>
              <p className="t-body mt-5">
                The free MathWorks material we use in sessions, in the order we suggest. If you only do one thing, do MATLAB Onramp.
              </p>
            </Reveal>
            {groups.map((g) => (
              <section key={g.id} id={g.id} className="scroll-mt-24 pt-14">
                <h2 className="t-h2">{g.title}</h2>
                <p className="t-body mt-3">{g.intro}</p>
                <ul className="mt-6 grid gap-2">
                  {resources
                    .filter((r) => r.kind === g.kind)
                    .map((r) => (
                      <li key={r.title}>
                        <a
                          href={r.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
                        >
                          <span className="min-w-0">
                            <span className="t-h3 block text-[17px]">{r.title}</span>
                            <span className="mt-1 block text-[14.5px] leading-[1.55] text-[var(--fg-2)]">{r.blurb}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            {r.free && <Tag color="green">Free</Tag>}
                            <span aria-hidden className="text-[var(--muted)] transition-transform group-hover:translate-x-[3px] group-hover:text-[var(--fg)]">
                              ↗
                            </span>
                          </span>
                        </a>
                        {r.source && r.source !== r.href && (
                          <p className="mt-1.5 pl-1">
                            <SourceLink href={r.source} />
                          </p>
                        )}
                      </li>
                    ))}
                </ul>
              </section>
            ))}
            <MemberArticles />
          </article>
        </div>
      </Container>
    </>
  );
}
