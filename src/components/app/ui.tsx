"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Tag, type TagColor } from "@/components/ui/Tag";
import { backend, BackendError, type Backend } from "@/lib/backend";
import { toast } from "@/components/ui/toast-store";

/** Load something from the backend, with reload() for after a mutation. */
export function useData<T>(load: (b: Backend) => Promise<T>) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true });
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });
  const reload = useCallback(async () => {
    try {
      const data = await loadRef.current(await backend());
      setState({ data, error: null, loading: false });
    } catch (e) {
      setState({ data: null, error: e instanceof Error ? e.message : "Could not load this.", loading: false });
    }
  }, []);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await loadRef.current(await backend());
        if (alive) setState({ data, error: null, loading: false });
      } catch (e) {
        if (alive) setState({ data: null, error: e instanceof Error ? e.message : "Could not load this.", loading: false });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  return { ...state, reload };
}

/** Run a mutation, toast the outcome, then reload. */
export async function act(fn: (b: Backend) => Promise<unknown>, ok: string, after?: () => unknown) {
  try {
    await fn(await backend());
    toast(ok, "success");
    await after?.();
    return true;
  } catch (e) {
    toast(e instanceof BackendError ? e.message : "That did not save. Try again.", "error");
    return false;
  }
}

export function PageTitle({ title, lede, actions }: { title: string; lede?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
      <div>
        <h1 className="text-[24px] font-[650] tracking-[-0.025em]">{title}</h1>
        {lede && <p className="mt-1 text-[14px] text-[var(--muted)]">{lede}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Panel({ title, children, actions, className = "" }: { title?: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[inset_0_1px_0_rgba(255,255,255,.04)] ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <h2 className="text-[14px] font-semibold">{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

const STATUS: Record<string, [TagColor, string]> = {
  pending: ["yellow", "Pending"],
  approved: ["green", "Approved"],
  declined: ["red", "Declined"],
  changes: ["orange", "Changes asked"],
  new: ["blue", "New"],
  replied: ["green", "Replied"],
  archived: ["purple", "Archived"],
  member: ["blue", "Member"],
  core: ["cyan", "Core"],
  alumni: ["purple", "Alumni"],
  admin: ["orange", "Admin"],
};
export function StatusTag({ s }: { s: string }) {
  const [c, label] = STATUS[s] ?? ["blue", s];
  return <Tag color={c}>{label}</Tag>;
}

export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid gap-2 p-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-lg bg-[var(--surface-2)] motion-reduce:animate-none" style={{ opacity: 1 - i * 0.2 }} />
      ))}
    </div>
  );
}

export function Blank({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-8 text-center text-[14px] text-[var(--muted)]">{children}</p>;
}

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));

export const smallBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[12.5px] font-medium leading-none transition-colors duration-150 hover:border-[#41475a] disabled:opacity-50";
export const primarySmall =
  "inline-flex items-center gap-1.5 rounded-lg bg-[var(--fg)] px-2.5 py-1.5 text-[12.5px] font-medium leading-none text-[var(--ink)] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[.98] disabled:opacity-50";
