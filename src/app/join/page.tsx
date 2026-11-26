import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/forms/JoinForm";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { joinSteps } from "@/content/site";

export const metadata: Metadata = { title: "Join · Mathletes" };

export default function JoinPage() {
  return (
    <>
      <PageHeader label="Join" title="Join Mathletes" lede={<p>Open to every branch and year. No test, no fee.</p>} />
      <Section label="How it works">
        <ol className="grid gap-6 sm:grid-cols-3">
          {joinSteps.map((s, i) => (
            <li key={s.title} className="border-t border-[var(--line)] pt-4">
              <p className="font-mono text-[12px] text-[var(--muted)]">Step {i + 1}</p>
              <p className="mt-1 font-semibold">{s.title}</p>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-[var(--muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section label="Request to join">
        <JoinForm />
        <p className="mt-6 max-w-[60ch] text-[13px] leading-[1.6] text-[var(--muted)]">
          How we handle your details is in the{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-[var(--fg)]">
            privacy notice
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
