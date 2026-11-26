"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useId, useState } from "react";

type Item = { key: string; label: string; href?: string };

/**
 * Rounded bar whose highlight pill slides under the hovered item and returns to
 * the active one. Used for the site nav (links) and for tabs/filters (buttons).
 */
export function PillNav({
  items,
  active,
  onSelect,
  label,
  className = "",
}: {
  items: Item[];
  active?: string;
  onSelect?: (key: string) => void;
  label: string;
  className?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const id = useId();
  const shown = hover ?? active;
  const cls =
    "relative z-[1] whitespace-nowrap rounded-full px-[13px] py-[9px] text-[13.5px] font-medium leading-none transition-colors duration-150";
  return (
    <div
      role={onSelect ? "tablist" : undefined}
      aria-label={label}
      onPointerLeave={() => setHover(null)}
      className={`relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-[var(--border)] bg-[#0e1016] p-1 [scrollbar-width:none] ${className}`}
    >
      {items.map((it) => {
        const on = it.key === active;
        const inner = (
          <>
            {shown === it.key && (
              <motion.span
                layoutId={`pill-${id}`}
                className="absolute inset-0 -z-[1] rounded-full bg-[var(--surface-3)]"
                transition={{ duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
              />
            )}
            {it.label}
          </>
        );
        const color = on || hover === it.key ? "text-[var(--fg)]" : "text-[var(--muted)]";
        return it.href ? (
          <Link
            key={it.key}
            href={it.href}
            aria-current={on ? "page" : undefined}
            onPointerEnter={() => setHover(it.key)}
            onFocus={() => setHover(it.key)}
            onBlur={() => setHover(null)}
            className={`${cls} ${color}`}
          >
            {inner}
          </Link>
        ) : (
          <button
            key={it.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect?.(it.key)}
            onPointerEnter={() => setHover(it.key)}
            onFocus={() => setHover(it.key)}
            onBlur={() => setHover(null)}
            className={`${cls} ${color}`}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
