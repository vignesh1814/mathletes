"use client";

import { useEffect, useState } from "react";

/** Live campus time (IST), so visitors abroad know when a reply is likely. */
export function LocalTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] text-[var(--fg-2)]">
      Hyderabad
      <time className="font-mono text-[12.5px] tabular-nums text-[var(--fg)]" suppressHydrationWarning>
        {now ?? "--:--"}
      </time>
      <span className="text-[var(--muted)]">IST</span>
    </span>
  );
}
