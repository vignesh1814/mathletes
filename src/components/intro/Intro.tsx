"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";
import { POSTER_H, POSTER_LOGO, POSTER_URL, POSTER_W } from "@/components/hero/assets";

/**
 * First-visit intro. The L-shaped membrane (the logo surface) is plotted in the
 * middle of the screen, bottom to top behind a parula scan line, the wordmark
 * rises under it, then the surface glides into its place in the hero figure and
 * the page fades up around it. Off the home page it shrinks into the header logo.
 *
 * Shown once per tab session, never under reduced motion. Whether it runs is
 * decided before paint by INTRO_SCRIPT (in <head>), which sets html[data-intro];
 * CSS keeps the overlay hidden otherwise, so there is no flash and no hydration
 * mismatch. Any click, key or wheel skips it.
 */

export const INTRO_KEY = "mathletes:intro";

// Runs in <head> before first paint.
export const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;if(sessionStorage.getItem("${INTRO_KEY}"))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-intro","")}catch(e){}})();`;

/** Same check as INTRO_SCRIPT, for bundles that have no <head> (the static preview). */
export function runIntroGate() {
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.setAttribute("data-intro", "");
  } catch {}
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_INOUT = [0.65, 0, 0.35, 1] as const;
const WORD = "Mathletes";

/** The box an `object-contain` image of the poster fills inside `r`. */
function containedPoster(r: DOMRect) {
  const s = Math.min(r.width / POSTER_W, r.height / POSTER_H);
  const w = POSTER_W * s;
  const h = POSTER_H * s;
  return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
}

function visible(r: { left: number; top: number; width: number; height: number }) {
  return r.width > 0 && r.top < innerHeight && r.top + r.height > 0;
}

export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) return;
    const root = rootRef.current;
    const plot = plotRef.current;
    if (!root || !plot) return;

    let stopped = false;
    const running: { stop: () => void }[] = [];
    const run = <T extends { stop: () => void }>(a: T) => {
      running.push(a);
      return a;
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const finish = () => {
      if (stopped) return;
      stopped = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      html.removeAttribute("data-intro");
      html.removeAttribute("data-intro-reveal");
      html.setAttribute("data-intro-done", "");
    };

    const skip = () => {
      if (stopped) return;
      running.forEach((a) => a.stop());
      run(animate(root, { opacity: 0 }, { duration: 0.25 })).then(finish);
    };

    const img = plot.querySelector<HTMLElement>("[data-img]")!;
    const scan = plot.querySelector<HTMLElement>("[data-scan]")!;
    const glow = root.querySelector<HTMLElement>("[data-glow]")!;
    const letters = [...root.querySelectorAll<HTMLElement>("[data-l]")];
    const sub = root.querySelector<HTMLElement>("[data-sub]")!;
    const word = root.querySelector<HTMLElement>("[data-word]")!;

    const { y0, y1 } = POSTER_LOGO;
    const pct = (f: number) => `${(f * 100).toFixed(1)}%`;

    (async () => {
      // 1. plot the surface: a parula scan line sweeps up and the membrane appears behind it
      run(animate(plot, { opacity: [0, 1], scale: [0.86, 1], rotate: [-8, 0], y: [24, 0] }, { duration: 1.3, ease: EASE_OUT }));
      run(animate(glow, { opacity: [0, 1], scale: [0.6, 1] }, { duration: 1.4, ease: EASE_OUT, delay: 0.2 }));
      run(
        animate(
          img,
          { clipPath: [`inset(${pct(y1)} 0% 0% 0%)`, `inset(${pct(y0 - 0.02)} 0% 0% 0%)`] },
          { duration: 1.1, ease: EASE_INOUT, delay: 0.1 },
        ),
      );
      run(animate(scan, { top: [pct(y1), pct(y0 - 0.02)], opacity: [0, 1, 1, 0] }, { duration: 1.1, ease: EASE_INOUT, delay: 0.1 }));
      await wait(700);
      if (stopped) return;

      // 2. wordmark rises in letter by letter, then the subtitle
      letters.forEach((l, i) =>
        run(animate(l, { y: ["105%", "0%"], opacity: [0, 1] }, { duration: 0.6, ease: EASE_OUT, delay: i * 0.035 })),
      );
      run(animate(sub, { opacity: [0, 1], y: [6, 0] }, { duration: 0.5, ease: EASE_OUT, delay: 0.35 }));
      await wait(1150);
      if (stopped) return;
      img.style.clipPath = "none";

      // 3. glide the plot to where it lives (FLIP). On the home page that is the hero figure,
      // whose poster is the same image, so it lands pixel for pixel; elsewhere, the header logo.
      run(animate([word, sub, glow], { opacity: 0, y: -10 }, { duration: 0.35, ease: EASE_OUT }));
      const L = plot.getBoundingClientRect();
      const art = document.querySelector<HTMLElement>("[data-hero-art]");
      const mark = document.querySelector<HTMLElement>("[data-brand-mark]");
      const hero = art ? containedPoster(art.getBoundingClientRect()) : null;
      if (hero && visible(hero)) {
        const s = hero.width / L.width;
        run(animate(plot, { x: hero.left - L.left, y: hero.top - L.top, scale: s }, { duration: 0.95, ease: EASE_INOUT }));
      } else if (mark && visible(mark.getBoundingClientRect())) {
        // fit the logo region of the poster onto the header mark, then let it dissolve
        const b = mark.getBoundingClientRect();
        const { x0, x1 } = POSTER_LOGO;
        const s = b.width / ((x1 - x0) * L.width);
        const x = b.left - L.left - s * x0 * L.width;
        const y = b.top - L.top - s * y0 * L.height;
        run(animate(plot, { x, y, scale: s }, { duration: 0.9, ease: EASE_INOUT }));
        run(animate(plot, { opacity: 0 }, { duration: 0.3, delay: 0.65 }));
      } else {
        run(animate(plot, { opacity: 0, scale: 0.96 }, { duration: 0.5, ease: EASE_OUT }));
      }
      // backdrop lifts while the plot travels, revealing the page
      await wait(300);
      if (stopped) return;
      html.setAttribute("data-intro-reveal", "");
      await run(animate(root, { backgroundColor: "rgba(11,12,16,0)" }, { duration: 0.65, ease: EASE_OUT }));
      if (stopped) return;
      await wait(40);
      finish();
    })();

    const opts = { passive: true } as const;
    window.addEventListener("pointerdown", skip, opts);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchmove", skip, opts);
    return () => {
      // unmount (or StrictMode's dev double-mount): stop this run without finishing it
      stopped = true;
      running.forEach((a) => a.stop());
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, []);

  return (
    <div ref={rootRef} className="intro" aria-hidden>
      <div className="intro-stage">
        <span data-glow className="intro-glow opacity-0" />
        <div ref={plotRef} className="intro-plot relative opacity-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- must be the exact poster file, unresized */}
          <img data-img src={POSTER_URL} alt="" width={POSTER_W} height={POSTER_H} draggable={false} style={{ clipPath: "inset(100% 0% 0% 0%)" }} />
          <span data-scan className="parula-stripe absolute inset-x-[18%] block h-[2px] opacity-0 shadow-[0_0_18px_rgba(250,200,60,.6)]" />
        </div>
        <div data-word className="relative">
          <span className="intro-word">
            {WORD.split("").map((c, i) => (
              <span key={i} data-l className="inline-block opacity-0">
                {c}
              </span>
            ))}
          </span>
          <p data-sub className="mt-4 text-center font-mono text-[12px] tracking-[0.04em] text-[var(--muted)] opacity-0">
            MATLAB Student Ambassador club · VNRVJIET
          </p>
        </div>
      </div>
    </div>
  );
}
