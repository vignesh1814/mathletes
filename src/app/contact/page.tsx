import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { club, college } from "@/content/site";

export const metadata: Metadata = { title: "Contact · Mathletes" };

export default function ContactPage() {
  return (
    <>
      <PageHeader label="Contact" title="Talk to the club" lede={<p>Questions about sessions, a talk you want to give, or a department collaboration.</p>} />
      <Section label="Write to us">
        <ContactForm />
      </Section>
      <Section label="Find us">
        <p className="max-w-[60ch] text-[17px] leading-[1.6]">
          {college.name}, {college.city}.
        </p>
        {club.email ? (
          <p className="mt-3 font-mono text-[14px]">{club.email}</p>
        ) : (
          <p className="mt-3 text-[14px] text-[var(--muted)]">The club email and social links will be added here.</p>
        )}
      </Section>
    </>
  );
}
