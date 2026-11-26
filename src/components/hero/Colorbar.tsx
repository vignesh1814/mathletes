import { parulaGradient } from "@/lib/parula";

const TICKS = [1, 0.8, 0.6, 0.4, 0.2, 0];

export function Colorbar({ max = 0.95 }: { max?: number }) {
  return (
    <div className="flex h-full items-stretch gap-1.5" aria-hidden>
      <div className="w-2 border sm:w-3 border-[var(--line-strong)]" style={{ background: parulaGradient("to top", 24) }} />
      <div className="flex flex-col justify-between font-mono text-[10px] leading-none sm:text-[11px] text-[var(--axis-text)]">
        {TICKS.map((t) => (
          <span key={t} className="relative -my-[5px] flex items-center gap-1">
            <span className="h-px w-1.5 bg-[var(--line-strong)]" />
            {(t * max).toFixed(2).replace(/^0\./, ".")}
          </span>
        ))}
      </div>
    </div>
  );
}
