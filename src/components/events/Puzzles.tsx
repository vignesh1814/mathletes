"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/ui/Icons";
import { Spotlight } from "@/components/ui/Spotlight";
import { inputClass } from "@/components/forms/Field";
import type { Puzzle } from "@/content/site";

const KEY = "mathletes:puzzles";

async function hash(answer: string) {
  const data = new TextEncoder().encode(`mathletes:${answer.trim().replace(/[\s,]/g, "")}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readSolved(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Weekly MATLAB puzzles with instant answer checks. Progress is kept on this device. */
export function Puzzles({ items }: { items: Puzzle[] }) {
  const [solved, setSolved] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setSolved(readSolved());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const markSolved = (id: string) => {
    const next = [...new Set([...readSolved(), id])];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setSolved(next);
  };
  return (
    <div>
      <p className="mb-5 text-[14px] text-[var(--muted)]">
        {solved.length} of {items.length} solved. Work it out in MATLAB Online, then check your answer here.
      </p>
      <ul className="grid gap-3 lg:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
        {items.map((p) => (
          <PuzzleCard key={p.id} p={p} solved={solved.includes(p.id)} onSolved={() => markSolved(p.id)} />
        ))}
      </ul>
    </div>
  );
}

function PuzzleCard({ p, solved, onSolved }: { p: Puzzle; solved: boolean; onSolved: () => void }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "checking">("idle");
  const [hint, setHint] = useState(false);
  const [showCode, setShowCode] = useState(false);
  return (
    <Spotlight as="li" innerClassName="flex h-full flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[12px] text-[var(--muted)]">{p.week}</span>
        {solved && (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--c-green)]">
            <CheckIcon size={13} /> Solved
          </span>
        )}
      </div>
      <h3 className="mt-2 text-[18px] font-semibold tracking-[-0.01em]">{p.title}</h3>
      <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[var(--fg-2)]">{p.prompt}</p>
      {hint && <p className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--ink)] px-3 py-2.5 text-[13.5px] leading-[1.55] text-[var(--fg-2)]">{p.hint}</p>}
      {solved && p.code && showCode && (
        <pre className="mt-3 overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[#0d0f15] p-3 font-mono text-[12.5px] leading-[1.6] text-[var(--fg-2)]">
          <code>{p.code}</code>
        </pre>
      )}
      <div className="mt-auto pt-5">
        {solved ? (
          p.code && (
            <button type="button" onClick={() => setShowCode((s) => !s)} className="text-[13.5px] font-medium text-[var(--accent)] hover:underline">
              {showCode ? "Hide a solution" : "Show a solution"}
            </button>
          )
        ) : (
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!value.trim()) return;
              setState("checking");
              const ok = (await hash(value)) === p.answerHash;
              if (ok) onSolved();
              setState(ok ? "idle" : "wrong");
            }}
          >
            <label htmlFor={`pz-${p.id}`} className="sr-only">
              Your answer to {p.title}
            </label>
            <input
              id={`pz-${p.id}`}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Your answer"
              value={value}
              onChange={(e) => {
                setValue(e.currentTarget.value);
                if (state === "wrong") setState("idle");
              }}
              aria-invalid={state === "wrong"}
              aria-describedby={`pz-${p.id}-msg`}
              className={`${inputClass} !py-2 font-mono`}
            />
            <button type="submit" disabled={state === "checking"} className="shrink-0 rounded-lg bg-[var(--fg)] px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:bg-white active:scale-[.98]">
              Check
            </button>
          </form>
        )}
        <p id={`pz-${p.id}-msg`} aria-live="polite" className="mt-2 min-h-[18px] text-[12.5px]">
          {state === "wrong" ? (
            <span className="text-[var(--c-red)]">
              Not quite.{" "}
              {!hint && (
                <button type="button" className="underline underline-offset-2" onClick={() => setHint(true)}>
                  Want a hint?
                </button>
              )}
            </span>
          ) : null}
        </p>
      </div>
    </Spotlight>
  );
}
