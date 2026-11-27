import type { Metadata } from "next";
import { LocalTime } from "@/components/contact/LocalTime";
import { MailTile } from "@/components/contact/MailTile";
import { MapCard } from "@/components/contact/MapCard";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container } from "@/components/site/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { InstagramIcon, LinkedInIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Spotlight } from "@/components/ui/Spotlight";
import { club, college } from "@/content/site";

export const metadata: Metadata = { title: "Contact · Mathletes" };

const FAQ = [
  { q: "Can our department host a session?", a: "Yes. Tell us the topic, the lab and two possible dates, and we will plan it with you." },
  { q: "I want to give a talk.", a: "Send a short outline. Talks that show something running in MATLAB or Simulink work best." },
  { q: "Are you part of MathWorks?", a: "No. We are a student club led by a MATLAB Student Ambassador. MathWorks supports the ambassador programme." },
  { q: "Where do sessions happen?", a: "In the department labs on campus. Each event page lists the room." },
];

export default function ContactPage() {
  const socials = [
    club.instagram && { href: club.instagram, label: "Instagram", Icon: InstagramIcon },
    club.linkedin && { href: club.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof InstagramIcon }[];

  return (
    <>
      <Container className="pt-20 sm:pt-32">
        <Reveal>
          <p className="t-eyebrow">Contact</p>
          <h1 className="t-page mt-6 max-w-[12ch]">
            Say hello<span className="text-[var(--accent)]">.</span>
          </h1>
          <div className="mt-8">
            <LocalTime />
          </div>
        </Reveal>
      </Container>

      <Container className="pb-24 pt-12">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* left: mail + map, like the IEEE page */}
          <div className="grid gap-4 lg:col-span-7">
            <Reveal>
              <MailTile email={club.email} />
            </Reveal>
            <Reveal delay={0.05}>
              <MapCard query={college.mapsQuery} label={`${college.short} campus`} address={college.address} />
            </Reveal>
            {socials.length > 0 && (
              <Reveal delay={0.1}>
                <ul className="flex flex-wrap gap-2">
                  {socials.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--border-input)] bg-[var(--surface-2)] px-3.5 py-2 text-[13.5px] font-medium hover:border-[var(--accent)]">
                        <Icon size={15} /> {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>

          {/* right: drop a message */}
          <Reveal className="lg:sticky lg:top-24 lg:col-span-5" delay={0.08}>
            <Spotlight innerClassName="p-5 sm:p-7">
              <h2 className="text-[26px] font-[650] tracking-[-0.03em]">Send a message</h2>
              <div className="mt-7">
                <ContactForm />
              </div>
            </Spotlight>
          </Reveal>
        </div>

        <section aria-labelledby="faq" className="mt-24 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="faq" className="t-h2">Questions</h2>
          </div>
          <div className="lg:col-span-8">
            <Faq items={FAQ} />
          </div>
        </section>
      </Container>
    </>
  );
}
