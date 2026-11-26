"use client";

import { useState } from "react";
import { MemberCard } from "@/components/cards/MemberCard";
import { Empty } from "@/components/site/PageHeader";
import { PillNav } from "@/components/ui/PillNav";
import type { Person } from "@/content/site";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "core", label: "Core" },
  { key: "member", label: "Members" },
  { key: "alumni", label: "Alumni" },
];

export function TeamDirectory({ people }: { people: Person[] }) {
  const [f, setF] = useState("all");
  const shown = people.filter((p) => f === "all" || p.role === f || (f === "core" && p.role === "admin"));
  return (
    <div>
      <PillNav label="Filter members" items={FILTERS} active={f} onSelect={setF} />
      {shown.length ? (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <MemberCard key={p.name} p={p} />
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <Empty title="Nobody here yet">Members show up once they agree to a public profile.</Empty>
        </div>
      )}
    </div>
  );
}
