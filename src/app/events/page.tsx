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
      <PageHeader eyebrow="Events" title="Sessions, talks and contests" lede={<p>Hands-on sessions run by members, talks from MathWorks, and the contests we enter as teams. RSVP so we can plan the room.</p>} />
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
