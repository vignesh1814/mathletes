"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { ProjectTile } from "@/components/home/ProjectTile";
import { Empty } from "@/components/site/PageHeader";
import { PillNav } from "@/components/ui/PillNav";
import type { Project } from "@/content/site";

export function ProjectBrowser({ projects }: { projects: Project[] }) {
  const toolboxes = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => p.toolboxes.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 5);
  }, [projects]);
  const [tb, setTb] = useState("all");
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();
  const query = q.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (tb === "all" || p.toolboxes.includes(tb)) &&
      (!query || [p.title, p.summary, p.result, ...p.toolboxes, ...p.authors].join(" ").toLowerCase().includes(query)),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <PillNav label="Filter by toolbox" items={[{ key: "all", label: "All" }, ...toolboxes.map((t) => ({ key: t, label: t }))]} active={tb} onSelect={setTb} />
        <label className="relative ml-auto w-full sm:w-64">
          <span className="sr-only">Search projects</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects"
            className="w-full rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2.5 text-[14px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_rgba(58,155,224,.25)] focus:outline-none"
          />
        </label>
      </div>
      {shown.length === 0 ? (
        <div className="mt-8">
          <Empty title="No projects match">Try another toolbox or clear the search.</Empty>
        </div>
      ) : (
        <LayoutGroup>
          <motion.ul layout={!reduce} className="mt-10 grid gap-x-5 gap-y-14 lg:grid-cols-12">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((p, i) => {
                // alternating 7/5 and 5/7 rows
                const row = Math.floor(i / 2);
                const first = i % 2 === 0;
                const wide = row % 2 === 0 ? first : !first;
                return (
                  <motion.li
                    key={p.slug}
                    layout={!reduce}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
                    className={wide ? "lg:col-span-7" : "lg:col-span-5"}
                  >
                    <ProjectTile p={p} large={wide} />
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      )}
    </div>
  );
}
