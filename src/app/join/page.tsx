import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/forms/JoinForm";
import { Container } from "@/components/site/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { joinSteps } from "@/content/site";

export const metadata: Metadata = { title: "Join · Mathletes" };

const FAQ = [
  { q: "Do I need to know MATLAB already?", a: "No. Most members start with MATLAB Onramp, which takes a couple of evenings and is free." },
  { q: "Is there a fee?", a: "No. Sessions are free, and MATLAB is available through MATLAB Online and the campus licence where your department has one." },
  { q: "I am not in ECE or EEE. Can I join?", a: "Yes. Members come from every branch. MATLAB is used in civil, mechanical, CSE and data science courses too." },
  { q: "What happens to my details?", a: "Only core members who approve requests see them. Nothing is public unless you turn your profile on. You can ask for deletion at any time." },
];

export default function JoinPage() {
  return (
    <Container className="pb-24 pt-16 sm:pt-24">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="t-eyebrow">Join</p>
          <h1 className="t-page mt-4">Join Mathletes</h1>
          <p className="t-body mt-5">Open to every branch and year. No test, no fee.</p>
          <ol className="mt-8 grid gap-5">
            {joinSteps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[28px_1fr] gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--accent-soft)] text-[13px] font-semibold text-[var(--accent)]">{i + 1}</span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="mt-1 text-[14.5px] leading-[1.6] text-[var(--fg-2)]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <h2 className="t-h3 mb-2">Questions</h2>
            <Faq items={FAQ} />
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.05}>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-7">
            <h2 className="t-h3">Request to join</h2>
            <p className="mb-6 mt-1 text-[14px] text-[var(--muted)]">Takes about a minute.</p>
            <JoinForm />
            <p className="mt-6 text-[13px] leading-[1.6] text-[var(--muted)]">
              How we handle your details is in the{" "}
              <Link href="/privacy" className="text-[var(--accent)] underline-offset-4 hover:underline">
                privacy notice
              </Link>
              .
            </p>
          </div>
        </Reveal>
      </div>
    </Container>
  );
}
