"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <b ref={ref}>{n}</b>;
}

export function Stats({ items }: { items: { value: number; label: string }[] }) {
  return (
    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {items.map((s) => (
        <div key={s.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">
          <dd className="text-[clamp(28px,3.4vw,38px)] font-[650] leading-none tracking-[-0.04em] tabular-nums [&>b]:font-[650]">
            <CountUp to={s.value} />
          </dd>
          <dt className="mt-1.5 text-[13px] leading-[1.35] text-[var(--muted)]">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}
