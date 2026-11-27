"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/ui/Icons";
import { toast } from "@/components/ui/toast-store";
import { backend, BackendError, useMe } from "@/lib/backend";

/** RSVP toggle with a live count. Signed-out visitors are sent to sign in. */
export function RsvpButton({ slug, title }: { slug: string; title: string }) {
  const { me, loading } = useMe();
  const [going, setGoing] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const b = await backend();
      const [mine, counts] = await Promise.all([b.myRsvps(), b.rsvpCounts()]);
      if (!alive) return;
      setGoing(mine.includes(slug));
      setCount(counts[slug] ?? 0);
    })().catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug, me]);

  const base =
    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-medium leading-none transition-[background-color,border-color,transform] duration-150 active:scale-[.98] disabled:opacity-60";

  if (!loading && !me)
    return (
      <Link href="/app" className={`${base} border-[var(--border-input)] bg-[var(--surface-2)] hover:border-[#41475a]`} aria-label={`Sign in to RSVP for ${title}`}>
        RSVP
      </Link>
    );

  return (
    <button
      type="button"
      disabled={busy || loading}
      aria-pressed={going}
      aria-label={going ? `Cancel RSVP for ${title}` : `RSVP for ${title}`}
      onClick={async () => {
        setBusy(true);
        const next = !going;
        setGoing(next);
        setCount((c) => (c ?? 0) + (next ? 1 : -1));
        try {
          await (await backend()).setRsvp(slug, next);
          toast(next ? "You are on the list. See you there." : "RSVP cancelled", next ? "success" : "info");
        } catch (e) {
          setGoing(!next);
          setCount((c) => (c ?? 0) + (next ? -1 : 1));
          toast(e instanceof BackendError ? e.message : "Could not update your RSVP.", "error");
        }
        setBusy(false);
      }}
      className={`${base} ${going ? "border-[var(--c-green)]/50 bg-[rgba(119,172,48,.12)] text-[var(--fg)]" : "border-[var(--border-input)] bg-[var(--surface-2)] hover:border-[#41475a]"}`}
    >
      {going && <CheckIcon size={13} className="text-[var(--c-green)]" />}
      {going ? "Going" : "RSVP"}
      {count !== null && count > 0 && <span className="font-mono text-[11.5px] tabular-nums text-[var(--muted)]">{count}</span>}
    </button>
  );
}
