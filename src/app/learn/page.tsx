import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { resources, type Resource } from "@/content/site";

export const metadata: Metadata = { title: "Learn · Mathletes" };

const GROUPS: { kind: Resource["kind"]; label: string }[] = [
  { kind: "Onramp", label: "Start here" },
  { kind: "Access", label: "Get MATLAB" },
  { kind: "Community", label: "Ask and practise" },
  { kind: "Competition", label: "Compete" },
];

export default function LearnPage() {
  return (
    <>
      <PageHeader
        label="Learn"
        title="Where to start with MATLAB"
        lede={<p>Free MathWorks material we use in sessions, in the order we suggest. Onramps run on a laptop or desktop.</p>}
      />
      {GROUPS.map((g) => {
        const items = resources.filter((r) => r.kind === g.kind);
        if (!items.length) return null;
        return (
          <Section key={g.kind} label={g.label}>
            <ul className="border-t border-[var(--line)]">
              {items.map((r) => (
                <li key={r.title} className="border-b border-[var(--line)]">
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group grid gap-1 py-5 transition-colors hover:bg-[var(--panel)] sm:grid-cols-[16rem_1fr_auto] sm:items-baseline sm:gap-6 sm:px-3"
                  >
                    <span className="text-[18px] font-bold tracking-[-0.015em]">{r.title}</span>
                    <span className="text-[15px] leading-[1.55] text-[#c4c8ce]">{r.blurb}</span>
                    <span className="font-mono text-[12px] text-[var(--muted)] group-hover:text-[var(--p-yellow)]">
                      {r.free ? "free" : ""} ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}
    </>
  );
}
