import { SampleBadge, SourceLink } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Spotlight } from "@/components/ui/Spotlight";
import { Tag } from "@/components/ui/Tag";
import { RsvpButton } from "@/components/events/RsvpButton";
import { AddToCalendar } from "@/components/events/AddToCalendar";
import type { ClubEvent } from "@/content/site";

const TZ = "Asia/Kolkata";
const month = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: TZ });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: TZ });
const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: TZ });
const year = new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: TZ });

const KIND_COLOR = { Workshop: "orange", Talk: "cyan", Contest: "purple", Social: "green" } as const;

export function EventRow({ e, past = false, detail = false }: { e: ClubEvent; past?: boolean; detail?: boolean }) {
  const d = new Date(`${e.date}T00:00:00+05:30`);
  const meta = [weekday.format(d), e.time, e.venue].filter(Boolean).join(" · ");
  return (
    <Spotlight as="li" innerClassName="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 py-2.5 pl-2.5 pr-3 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
      <div className="flex h-[52px] w-[52px] flex-col items-center justify-center gap-0.5 rounded-lg bg-[var(--surface-2)]">
        <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.04em] text-[var(--accent)]">{month.format(d)}</span>
        <b className="text-[20px] font-[650] leading-none tabular-nums">{day.format(d)}</b>
      </div>
      <div className="min-w-0 py-1">
        <h3 className="flex flex-wrap items-center gap-2 text-[15.5px] font-semibold leading-[1.3] tracking-[-0.01em]">
          {e.title} {e.sample && <SampleBadge />}
        </h3>
        <p className="mt-1 text-[13px] text-[var(--muted)]">
          {past && <span className="font-mono text-[12px]">{year.format(d)} · </span>}
          {meta}
          {e.external && " · run by MathWorks"}
        </p>
        {detail && <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-[var(--fg-2)]">{e.summary}</p>}
        {detail && e.source && (
          <p className="mt-1.5">
            <SourceLink href={e.source} />
          </p>
        )}
      </div>
      <span className="hidden min-[560px]:inline-flex">
        <Tag color={KIND_COLOR[e.kind]}>{e.kind}</Tag>
      </span>
      {!past &&
        (e.external && e.source ? (
          <ButtonLink href={e.source} variant="secondary" size="sm">
            Details
          </ButtonLink>
        ) : (
          <span className="flex items-center gap-1.5">
            <span className="hidden sm:inline-flex">
              <AddToCalendar e={e} compact />
            </span>
            <RsvpButton slug={e.slug} title={e.title} />
          </span>
        ))}
    </Spotlight>
  );
}
