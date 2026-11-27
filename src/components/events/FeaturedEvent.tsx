"use client";

import { useEffect, useState } from "react";
import { SampleBadge } from "@/components/site/PageHeader";
import { Spotlight } from "@/components/ui/Spotlight";
import { Tag } from "@/components/ui/Tag";
import type { ClubEvent } from "@/content/site";
import { startsAt } from "@/lib/ics";
import { AddToCalendar } from "./AddToCalendar";
import { RsvpButton } from "./RsvpButton";

const TZ = "Asia/Kolkata";

function useCountdown(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const ms = Math.max(0, target - now);
  return { d: Math.floor(ms / 864e5), h: Math.floor((ms % 864e5) / 36e5), m: Math.floor((ms % 36e5) / 6e4) };
}

/** The next club session, large: date, countdown, RSVP and add-to-calendar. */
export function FeaturedEvent({ e }: { e: ClubEvent }) {
  const d = startsAt(e);
  const left = useCountdown(d.getTime());
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...o, timeZone: TZ }).format(d);
  return (
    <Spotlight innerClassName="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[var(--accent)]">
          Next session <Tag>{e.kind}</Tag> {e.sample && <SampleBadge />}
        </p>
        <h2 className="mt-3 text-[clamp(26px,3.2vw,38px)] font-[650] leading-[1.08] tracking-[-0.03em]">{e.title}</h2>
        <p className="mt-3 max-w-[56ch] text-[15.5px] leading-[1.6] text-[var(--fg-2)]">{e.summary}</p>
        <dl className="mt-5 grid gap-1.5 text-[14px] text-[var(--fg-2)] sm:grid-cols-[auto_1fr] sm:gap-x-5">
          <dt className="text-[var(--muted)]">When</dt>
          <dd>
            {fmt({ weekday: "long", day: "numeric", month: "long" })}
            {e.time && `, ${e.time}`}
          </dd>
          <dt className="text-[var(--muted)]">Where</dt>
          <dd>{e.venue}</dd>
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          <RsvpButton slug={e.slug} title={e.title} />
          <AddToCalendar e={e} />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-lg border border-[var(--border)] bg-[var(--ink)] p-5">
        <div className="flex items-baseline gap-3">
          <span className="text-[13px] font-semibold uppercase tracking-[0.04em] text-[var(--accent)]">{fmt({ month: "short" })}</span>
          <span className="text-[64px] font-[650] leading-[.9] tracking-[-0.05em] tabular-nums">{fmt({ day: "numeric" })}</span>
          <span className="text-[14px] text-[var(--muted)]">{fmt({ weekday: "short" })}</span>
        </div>
        <div aria-live="off">
          <p className="text-[12.5px] text-[var(--muted)]">Starts in</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["d", "h", "m"] as const).map((k) => (
              <div key={k} className="rounded-lg bg-[var(--surface-2)] px-3 py-2.5">
                <b className="block font-mono text-[26px] font-medium leading-none tabular-nums" suppressHydrationWarning>
                  {left ? String(left[k]).padStart(2, "0") : "--"}
                </b>
                <span className="mt-1 block text-[12px] text-[var(--muted)]">{k === "d" ? "days" : k === "h" ? "hours" : "minutes"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Spotlight>
  );
}
