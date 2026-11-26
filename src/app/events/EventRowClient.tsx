"use client";

import { EventRow } from "@/components/cards/EventRow";
import type { ClubEvent } from "@/content/site";

export function EventRowClient({ e, past }: { e: ClubEvent; past: boolean }) {
  return <EventRow e={e} past={past} detail />;
}
