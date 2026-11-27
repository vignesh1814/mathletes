"use client";

import { useEffect, useRef } from "react";

/**
 * Fade + 12px rise once when scrolled into view. The only scroll effect on inner pages.
 * The hidden state and the transition live in CSS (.reveal), so server and client markup
 * match and reduced motion simply shows everything.
 */
export function Reveal({ children, className, delay = 0, as: As = "div" }: { children: React.ReactNode; className?: string; delay?: number; as?: "div" | "li" }) {
  const elRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.in = "";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <As ref={elRef as never} className={`reveal ${className ?? ""}`} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </As>
  );
}
