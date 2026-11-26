"use client";

import { useState } from "react";
import { EventRowClient } from "./EventRowClient";
import { Empty } from "@/components/site/PageHeader";
import { PillNav } from "@/components/ui/PillNav";
import type { ClubEvent } from "@/content/site";

export function EventTabs({ upcoming, past }: { upcoming: ClubEvent[]; past: ClubEvent[] }) {
  const [tab, setTab] = useState("upcoming");
  const list = tab === "upcoming" ? upcoming : tab === "past" ? past : [];
  return (
    <div>
      <PillNav
        label="Event lists"
        items={[
          { key: "upcoming", label: `Upcoming (${upcoming.length})` },
          { key: "past", label: `Past (${past.length})` },
          { key: "puzzles", label: "Puzzles" },
        ]}
        active={tab}
        onSelect={setTab}
      />
      <div className="mt-6">
        {tab === "puzzles" ? (
          <Empty title="Weekly puzzles start with the member area">
            A short MATLAB problem every week, Cody style. Solutions are checked automatically once members can sign in.
          </Empty>
        ) : list.length ? (
          <ul className="grid gap-2">
            {list.map((e) => (
              <EventRowClient key={e.slug} e={e} past={tab === "past"} />
            ))}
          </ul>
        ) : (
          <Empty title={tab === "upcoming" ? "Nothing scheduled right now" : "No past events yet"}>
            {tab === "upcoming" ? "New sessions are announced here first." : "Recaps and photos appear here after each event."}
          </Empty>
        )}
      </div>
    </div>
  );
}
