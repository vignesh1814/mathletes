"use client";

import { useEffect, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { eventPhotos, scenes } from "@/content/photos";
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

/** The next club session as a poster: photo, title, countdown, RSVP. */
export function FeaturedEvent({ e }: { e: ClubEvent }) {
  const d = startsAt(e);
  const left = useCountdown(d.getTime());
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...o, timeZone: TZ }).format(d);
  return (
    <article className="relative overflow-hidden rounded-3xl">
      <Photo photo={scenes[eventPhotos[e.kind]]} width={1600} className="absolute inset-0" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,12,16,.95)_0%,rgba(11,12,16,.6)_55%,rgba(11,12,16,.2)_100%)] lg:bg-[linear-gradient(90deg,rgba(11,12,16,.95)_0%,rgba(11,12,16,.7)_50%,rgba(11,12,16,.1)_100%)]" />
      <div className="relative flex min-h-[520px] flex-col justify-end gap-10 p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-[36rem]">
          <p className="t-eyebrow text-white/70">Next session · {e.kind}</p>
          <h2 className="mt-5 text-[clamp(30px,4vw,56px)] font-[720] leading-[1] tracking-[-0.04em]">{e.title}</h2>
          <p className="mt-5 text-[15px] text-white/75">
            {fmt({ weekday: "long", day: "numeric", month: "long" })}
            {e.time && ` · ${e.time}`}
            <br />
            {e.venue}
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <RsvpButton slug={e.slug} title={e.title} />
            <AddToCalendar e={e} />
          </div>
        </div>
        <div aria-live="off" className="flex gap-6 sm:gap-8">
          {(["d", "h", "m"] as const).map((k) => (
            <div key={k}>
              <b className="block font-mono text-[clamp(40px,5vw,64px)] font-medium leading-none tabular-nums" suppressHydrationWarning>
                {left ? String(left[k]).padStart(2, "0") : "--"}
              </b>
              <span className="mt-2 block text-[12px] uppercase tracking-[0.08em] text-white/60">{k === "d" ? "days" : k === "h" ? "hours" : "min"}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
