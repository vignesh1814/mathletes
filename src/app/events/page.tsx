import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { events, puzzles } from "@/content/site";
import { FeaturedEvent } from "@/components/events/FeaturedEvent";
import { EventTabs } from "./EventTabs";

export const metadata: Metadata = { title: "Events · Mathletes" };
export const revalidate = 3600;

export default function EventsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming.find((e) => !e.external);
  const past = events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader eyebrow="Events" title="What's on." lede={<p>Sessions, talks and contests. RSVP so we can plan the room.</p>} />
      {next && (
        <Section className="!pb-0 !pt-0">
          <FeaturedEvent e={next} />
        </Section>
      )}
      <Section className="!pt-14">
        <EventTabs upcoming={upcoming} past={past} puzzles={puzzles} />
      </Section>
    </>
  );
}
