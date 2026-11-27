import type { ClubEvent } from "@/content/site";

/** Parse "4:30 to 7:00 PM" into 24h start/end; null when there is no usable time. */
export function parseTimes(time?: string): { start: [number, number]; end: [number, number] } | null {
  const m = time?.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?\s*to\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  const endMer = m[6].toUpperCase();
  const to24 = (h: number, mer: string) => (mer === "PM" ? (h % 12) + 12 : h % 12);
  const eh = to24(+m[4], endMer);
  let sh = to24(+m[1], (m[3] ?? endMer).toUpperCase());
  if (!m[3] && sh > eh) sh = to24(+m[1], "AM"); // "11:00 to 1:00 PM"
  return { start: [sh, +m[2]], end: [eh, +m[5]] };
}

/** Event start as a Date (IST), for countdowns. */
export function startsAt(e: ClubEvent): Date {
  const t = parseTimes(e.time);
  const [h, min] = t?.start ?? [9, 0];
  return new Date(`${e.date}T${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}:00+05:30`);
}

const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** RFC 5545 calendar file for one event (times in IST, converted to UTC). */
export function eventToIcs(e: ClubEvent, origin = "https://mathletes.example"): string {
  const t = parseTimes(e.time);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mathletes VNRVJIET//Events//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `UID:${e.slug}@mathletes`, `DTSTAMP:${stamp(new Date())}`];
  if (t) {
    const at = (hm: [number, number]) => new Date(`${e.date}T${String(hm[0]).padStart(2, "0")}:${String(hm[1]).padStart(2, "0")}:00+05:30`);
    lines.push(`DTSTART:${stamp(at(t.start))}`, `DTEND:${stamp(at(t.end))}`);
  } else {
    const d = e.date.replace(/-/g, "");
    const next = new Date(`${e.date}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, "")}`);
  }
  lines.push(`SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.venue)}`, `DESCRIPTION:${esc(`${e.summary}\n\n${origin}/events`)}`, "END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}
