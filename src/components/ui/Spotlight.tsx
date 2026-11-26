"use client";

import { useRef } from "react";

/** Card with a cursor-following accent glow on its 1px border. */
export function Spotlight({
  children,
  className = "",
  innerClassName = "",
  as: As = "div",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  as?: "div" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  function onMove(e: React.PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <As ref={ref as never} onPointerMove={onMove} className={`spot ${className}`}>
      <div className={`spot-inner ${innerClassName}`}>{children}</div>
    </As>
  );
}
