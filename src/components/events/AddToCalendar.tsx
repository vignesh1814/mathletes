"use client";

import { CalendarIcon } from "@/components/ui/Icons";
import type { ClubEvent } from "@/content/site";
import { eventToIcs } from "@/lib/ics";

/** Downloads an .ics file that Google Calendar, Outlook and Apple Calendar all open. */
export function AddToCalendar({ e, compact = false }: { e: ClubEvent; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => {
        const blob = new Blob([eventToIcs(e, window.location.origin)], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${e.slug}.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
      aria-label={`Add ${e.title} to your calendar`}
      title="Add to calendar"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] text-[13px] font-medium leading-none transition-colors duration-150 hover:border-[#41475a] ${compact ? "h-[34px] w-[34px] justify-center" : "px-3 py-2"}`}
    >
      <CalendarIcon size={14} />
      {!compact && "Add to calendar"}
    </button>
  );
}
