"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import { profileToPerson } from "@/lib/backend/adapt";
import { ProfileCard } from "@/components/cards/ProfileCard";
import { Empty } from "@/components/site/PageHeader";
import { PillNav } from "@/components/ui/PillNav";
import { TEAMS, type Person } from "@/content/site";

const FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "core", label: "Core" },
  { key: "member", label: "Members" },
];

/** Year switcher + role filter, then one block per team, like a club roster. */
export function TeamRoster({ people: curated }: { people: Person[] }) {
  const reduce = useReducedMotion();
  // members who switched on a public profile in the member app join the roster
  const [extra, setExtra] = useState<Person[]>([]);
  useEffect(() => {
    let alive = true;
    backend()
      .then((b) => b.publicProfiles())
      .then((ps) => alive && setExtra(ps.filter((p) => !curated.some((c) => c.name === p.name)).map(profileToPerson)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [curated]);
  const people = [...curated, ...extra];
  const cohorts = [...new Set(people.filter((p) => p.role !== "alumni").map((p) => p.cohort))].sort().reverse();
  const [cohort, setCohort] = useState(cohorts[0] ?? "");
  const [f, setF] = useState("all");

  const active = people.filter(
    (p) =>
      p.role !== "alumni" &&
      p.role !== "admin" &&
      p.cohort === cohort &&
      (f === "all" || p.role === f),
  );
  const groups = TEAMS.map((t) => ({ team: t, people: active.filter((p) => p.team === t) })).filter((g) => g.people.length);
  const total = active.length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[13.5px] font-medium text-[var(--muted)]">Year</span>
          <PillNav label="Academic year" items={cohorts.map((c) => ({ key: c, label: c.replace("-", "–") }))} active={cohort} onSelect={setCohort} />
        </div>
        <PillNav label="Filter by role" items={FILTERS} active={f} onSelect={setF} />
      </div>
      <p className="mt-4 text-[13.5px] text-[var(--muted)]" aria-live="polite">
        {total} {total === 1 ? "person" : "people"} in {cohort.replace("-", "–")}
      </p>

      {groups.length ? (
        <div className="mt-2">
          {groups.map((g) => (
            <section key={g.team} aria-labelledby={`team-${g.team}`} className="mt-10 first:mt-6">
              <h3 id={`team-${g.team}`} className="flex items-baseline gap-2.5 text-[19px] font-semibold tracking-[-0.015em]">
                {g.team}
                <span className="font-mono text-[12.5px] font-normal text-[var(--muted)]">{String(g.people.length).padStart(2, "0")}</span>
              </h3>
              <motion.ul layout={!reduce} className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                <AnimatePresence initial={false} mode="popLayout">
                  {g.people.map((p) => (
                    <motion.li
                      key={p.name}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
                    >
                      <ProfileCard p={p} as="div" />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <Empty title="Nobody listed for this year yet">People show up here once they agree to a public profile.</Empty>
        </div>
      )}
    </div>
  );
}
