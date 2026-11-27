"use client";

import { EventRow } from "@/components/cards/EventRow";
import { events } from "@/content/site";
import { PageTitle } from "../ui";

export function MyEvents() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today && !e.external).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageTitle title="My events" lede="RSVP so the core team can book a room that fits. You can cancel any time." />
      {upcoming.length ? (
        <ul className="grid gap-2">
          {upcoming.map((e) => (
            <EventRow key={e.slug} e={e} />
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-[14.5px] text-[var(--muted)]">No club sessions are scheduled yet. New ones show up here and on the Events page.</p>
      )}
    </div>
  );
}
