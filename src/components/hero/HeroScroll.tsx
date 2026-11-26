"use client";

import { useEffect } from "react";
import { heroScroll } from "./scroll";

/**
 * Landing-only scroll layer: Lenis smooth scrolling plus a GSAP ScrollTrigger
 * scrub that drives the figure from view(3) to view(2) as the hero leaves.
 * Skipped entirely with prefers-reduced-motion.
 */
export function HeroScroll({ targetId }: { targetId: string }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.12 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      const st = ScrollTrigger.create({
        trigger: `#${targetId}`,
        start: "top top",
        end: "bottom 15%",
        scrub: 0.6,
        onUpdate: (self) => heroScroll.set(self.progress),
      });
      cleanup = () => {
        st.kill();
        gsap.ticker.remove(tick);
        lenis.destroy();
        heroScroll.set(0);
      };
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [targetId]);
  return null;
}
