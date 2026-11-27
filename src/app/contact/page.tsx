import type { Metadata } from "next";
import Link from "next/link";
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
      <Container className="pt-12 sm:pt-16">
        <nav aria-label="Breadcrumb" className="text-[13px] text-[var(--muted)]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[var(--fg)]">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-[var(--fg-2)]">
              Contact
            </li>
          </ol>
        </nav>
        <Reveal>
          <h1 className="mt-6 max-w-[14ch] text-balance text-[clamp(44px,7vw,96px)] font-[750] leading-[.95] tracking-[-0.045em] [font-stretch:112%]">
            Feel free to reach out<span className="text-[var(--accent)]">.</span>
          </h1>
          <span aria-hidden className="parula-stripe mt-7 block w-24" />
          <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
            <p className="t-body">Sessions, a talk you want to give, a department collaboration, or a question about joining. Pick whichever way suits you.</p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] text-[var(--fg-2)]">
                <span aria-hidden className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--c-green)] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--c-green)]" />
                </span>
                Messages read every week
              </span>
              <LocalTime />
            </div>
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
              <p className="t-eyebrow">Drop a message</p>
              <h2 className="t-h2 mt-2 !text-[26px]">Write to the core team</h2>
              <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-[var(--border)] bg-[var(--ink)] px-3.5 py-3 text-[13.5px]">
                <dt className="text-[var(--muted)]">To</dt>
                <dd className="flex items-center gap-2 text-[var(--fg-2)]">
                  <span aria-hidden className="grid h-4 w-4 grid-cols-2 grid-rows-2 gap-px overflow-hidden rounded-[4px]">
                    <span className="bg-[var(--p-indigo)]" />
                    <span className="bg-[var(--p-teal)]" />
                    <span className="bg-[var(--p-blue)]" />
                    <span className="bg-[var(--p-yellow)]" />
                  </span>
                  Mathletes core team
                </dd>
                <dt className="text-[var(--muted)]">Reads</dt>
                <dd className="text-[var(--fg-2)]">A person, not a bot</dd>
              </dl>
              <div className="mt-7">
                <ContactForm />
              </div>
            </Spotlight>
          </Reveal>
        </div>

        <section aria-labelledby="faq" className="mt-24 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="t-eyebrow">Before you write</p>
            <h2 id="faq" className="t-h2 mt-2">Common questions</h2>
          </div>
          <div className="lg:col-span-8">
            <Faq items={FAQ} />
          </div>
        </section>
      </Container>
    </>
  );
}
