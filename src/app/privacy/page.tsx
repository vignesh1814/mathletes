import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/site/PageHeader";

export const metadata: Metadata = { title: "Privacy · Mathletes" };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        label="Privacy"
        title="What we collect and why"
        lede={<p>Written to follow India&apos;s Digital Personal Data Protection Act, 2023. To be reviewed against the college&apos;s own policy.</p>}
      />
      {[
        ["What we collect", "Your name, branch, year and college email when you ask to join. A profile photo and bio only if you add them."],
        ["Why", "To confirm you are a student, contact you about club sessions, and list you on the team page if you choose."],
        ["What is public", "Nothing by default. Your name and photo appear on the site only after you turn that on in your profile."],
        ["Your choices", "You can edit your profile, hide it, or ask for your account and data to be deleted. Deletion removes your details within 30 days."],
        ["Who sees it", "Core members who approve requests. We do not sell or share your details."],
      ].map(([t, d]) => (
        <Section key={t} label={t}>
          <p className="max-w-[62ch] text-[17px] leading-[1.6]">{d}</p>
        </Section>
      ))}
    </>
  );
}
