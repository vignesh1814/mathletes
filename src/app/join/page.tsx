import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/forms/JoinForm";
import { Container } from "@/components/site/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { scenes } from "@/content/photos";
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
    <Container className="pb-24 pt-12 sm:pt-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl lg:sticky lg:top-24">
            <Photo photo={scenes.celebrate} width={900} priority className="aspect-[4/5] max-h-[78svh] w-full" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <h1 className="text-[clamp(44px,5.4vw,76px)] font-[760] leading-[0.92] tracking-[-0.045em] text-white [font-stretch:112%]">Join Mathletes</h1>
              <p className="mt-3 text-[16px] text-white/75">Any branch, any year. No test, no fee.</p>
            </div>
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.05}>
          <ol className="grid gap-3 sm:grid-cols-3">
            {joinSteps.map((s, i) => (
              <li key={s.title} className="border-t border-[var(--border-strong)] pt-3">
                <span className="font-mono text-[12px] text-[var(--muted)]">0{i + 1}</span>
                <p className="mt-1 text-[15px] font-semibold">{s.title}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <JoinForm />
            <p className="mt-6 text-[13px] text-[var(--muted)]">
              See the{" "}
              <Link href="/privacy" className="text-[var(--fg-2)] underline underline-offset-4 hover:text-[var(--fg)]">
                privacy notice
              </Link>
              .
            </p>
          </div>
          <div className="mt-20">
            <h2 className="t-h2 mb-4">Questions</h2>
            <Faq items={FAQ} />
          </div>
        </Reveal>
      </div>
    </Container>
  );
}
