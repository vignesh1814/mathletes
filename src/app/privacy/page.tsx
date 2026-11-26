import type { Metadata } from "next";
import { Container } from "@/components/site/PageHeader";

export const metadata: Metadata = { title: "Privacy · Mathletes" };

const ITEMS = [
  ["What we collect", "Your name, branch, year and college email when you ask to join. A profile photo and bio only if you add them."],
  ["Why", "To confirm you are a student, contact you about club sessions, and list you on the team page if you choose."],
  ["What is public", "Nothing by default. Your name and photo appear on the site only after you turn that on in your profile."],
  ["Your choices", "You can edit your profile, hide it, or ask for your account and data to be deleted. Deletion removes your details within 30 days."],
  ["Who sees it", "Core members who approve requests. We do not sell or share your details."],
];

export default function PrivacyPage() {
  return (
    <Container className="pb-24 pt-16 sm:pt-24">
      <div className="max-w-[66ch]">
        <p className="t-eyebrow">Privacy</p>
        <h1 className="t-page mt-4">What we collect and why</h1>
        <p className="t-body mt-5">
          Written to follow India&apos;s Digital Personal Data Protection Act, 2023. To be reviewed against the college&apos;s own policy.
        </p>
        {ITEMS.map(([t, d]) => (
          <section key={t} className="mt-10">
            <h2 className="t-h3">{t}</h2>
            <p className="t-body mt-2">{d}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
