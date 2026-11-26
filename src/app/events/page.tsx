import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/site/PageHeader";
import { events } from "@/content/site";
import { EventTabs } from "./EventTabs";

export const metadata: Metadata = { title: "Events · Mathletes" };
export const revalidate = 3600;

export default function EventsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader eyebrow="Events" title="Sessions, talks and contests" lede={<p>RSVP opens with the member area. Until then, just turn up.</p>} />
      <Section className="!pt-0">
        <EventTabs upcoming={upcoming} past={past} />
      </Section>
    </>
  );
}
