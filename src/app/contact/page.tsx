import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container } from "@/components/site/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { club, college } from "@/content/site";

export const metadata: Metadata = { title: "Contact · Mathletes" };

const FAQ = [
  { q: "Can our department host a session?", a: "Yes. Tell us the topic, the lab and two possible dates, and we will plan it with you." },
  { q: "I want to give a talk.", a: "Send a short outline. Talks that show something running in MATLAB or Simulink work best." },
  { q: "Are you part of MathWorks?", a: "No. We are a student club led by a MATLAB Student Ambassador. MathWorks supports the ambassador programme." },
];

export default function ContactPage() {
  return (
    <Container className="pb-24 pt-16 sm:pt-24">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="t-eyebrow">Contact</p>
          <h1 className="t-page mt-4">Talk to the club</h1>
          <p className="t-body mt-5">Questions about sessions, a talk you want to give, or a department collaboration.</p>
          <dl className="mt-8 grid gap-4 text-[14.5px]">
            <div>
              <dt className="text-[13px] text-[var(--muted)]">Where</dt>
              <dd className="mt-1 text-[var(--fg-2)]">
                {college.short}, {college.city}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[var(--muted)]">Email</dt>
              <dd className="mt-1 text-[var(--fg-2)]">{club.email ?? "To be added"}</dd>
            </div>
          </dl>
          <div className="mt-10">
            <h2 className="t-h3 mb-2">Common questions</h2>
            <Faq items={FAQ} />
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.05}>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] sm:p-7">
            <h2 className="t-h3 mb-6">Send a message</h2>
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </Container>
  );
}
