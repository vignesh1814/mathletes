"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";
import { MARK_CREST, MARK_OUTLINE, MARK_URL } from "@/components/hero/assets";
import { PARULA_256 } from "@/lib/parula";

/**
 * First-visit intro, a lockup that draws itself and then becomes the page:
 *
 * 1. the L-shaped membrane (the club mark) is traced as a parula line, then the
 *    rendered surface fills in behind a scan line, bottom to top;
 * 2. "Mathletes" slides in beside it, the subtitle rises, the lockup pops;
 * 3. the mark glides into the header logo and the word glides onto the hero
 *    headline (same font, same tracking, so it lands exactly), while the
 *    backdrop lifts and the rest of the page rises in.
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

const stop = (t: number) => {
  const i = Math.round(t * 255) * 3;
  return `rgb(${Math.round(PARULA_256[i] * 255)} ${Math.round(PARULA_256[i + 1] * 255)} ${Math.round(PARULA_256[i + 2] * 255)})`;
};

function onScreen(r: DOMRect) {
  return r.width > 0 && r.top < innerHeight && r.bottom > 0;
}

export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) return;
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T & Element>(s)!;
    const lockup = q("[data-lockup]");
    const mark = q("[data-mark]");
    const outline = q<SVGPathElement>("[data-outline]");
    const crest = q<SVGPathElement>("[data-crest]");
    const strokes = q<SVGSVGElement>("[data-strokes]");
    const fill = q("[data-fill]");
    const scan = q("[data-scan]");
    const word = q("[data-word]");
    const sub = q("[data-sub]");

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
      html.setAttribute("data-intro-reveal", "");
      run(animate(root, { opacity: 0 }, { duration: 0.25 })).then(finish);
    };

    (async () => {
      // 1. trace the outline, then the crest, in parula
      run(animate(outline, { strokeDashoffset: [1, 0], opacity: [0, 1] }, { duration: 0.75, ease: EASE_INOUT }));
      run(animate(crest, { strokeDashoffset: [1, 0], opacity: [0, 1] }, { duration: 0.55, ease: EASE_INOUT, delay: 0.4 }));
      await wait(650);
      if (stopped) return;

      // ...and the lit surface fills in behind a scan line, bottom to top
      run(animate(fill, { clipPath: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] }, { duration: 0.6, ease: EASE_INOUT }));
      run(animate(scan, { top: ["100%", "0%"], opacity: [0, 1, 1, 0] }, { duration: 0.6, ease: EASE_INOUT }));
      run(animate(strokes, { opacity: 0 }, { duration: 0.4, delay: 0.35 }));

      // 2. the word slides in from the left, the subtitle rises
      run(animate(word, { x: [-28, 0], opacity: [0, 1] }, { duration: 0.6, ease: EASE_OUT, delay: 0.15 }));
      run(animate(sub, { y: [12, 0], opacity: [0, 1] }, { duration: 0.5, ease: EASE_OUT, delay: 0.4 }));
      await wait(700);
      if (stopped) return;
      run(animate(lockup, { scale: [1, 1.06, 1] }, { duration: 0.5, ease: "easeInOut" }));
      await wait(750);
      if (stopped) return;

      // 3. hand over to the page (FLIP): mark into the header, word onto the hero headline
      html.setAttribute("data-intro-reveal", "");
      run(animate(sub, { opacity: 0, y: -8 }, { duration: 0.3, ease: EASE_OUT }));
      const M = mark.getBoundingClientRect();
      const brand = document.querySelector<HTMLElement>("[data-brand-mark]")?.getBoundingClientRect();
      if (brand && onScreen(brand)) {
        run(animate(mark, { x: brand.left - M.left, y: brand.top - M.top, scale: brand.width / M.width }, { duration: 0.9, ease: EASE_INOUT }));
      } else {
        run(animate(mark, { opacity: 0, scale: 0.9 }, { duration: 0.5, ease: EASE_OUT }));
      }
      const W = word.getBoundingClientRect();
      const title = document.querySelector<HTMLElement>("[data-hero-title]")?.getBoundingClientRect();
      if (title && onScreen(title)) {
        run(animate(word, { x: title.left - W.left, y: title.top - W.top, scale: title.height / W.height }, { duration: 0.9, ease: EASE_INOUT }));
      } else {
        run(animate(word, { opacity: 0, y: -10 }, { duration: 0.4, ease: EASE_OUT }));
      }
      await wait(200);
      if (stopped) return;
      await run(animate(root, { backgroundColor: "rgba(11,12,16,0)" }, { duration: 0.7, ease: EASE_OUT }));
      if (stopped) return;
      await wait(30);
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
      <div data-lockup className="intro-lockup">
        <div data-mark className="intro-mark">
          <svg data-strokes viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="intro-parula" x1="0" y1="1" x2="0.6" y2="0">
                <stop offset="0" stopColor={stop(0)} />
                <stop offset="0.35" stopColor={stop(0.3)} />
                <stop offset="0.7" stopColor={stop(0.65)} />
                <stop offset="1" stopColor={stop(1)} />
              </linearGradient>
            </defs>
            <path
              data-outline
              d={MARK_OUTLINE}
              pathLength={1}
              stroke="url(#intro-parula)"
              strokeWidth={2.4}
              strokeLinejoin="round"
              strokeDasharray="1 1"
              strokeDashoffset={1}
              opacity={0}
              vectorEffect="non-scaling-stroke"
            />
            <path
              data-crest
              d={MARK_CREST}
              pathLength={1}
              stroke="url(#intro-parula)"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeDasharray="1 1"
              strokeDashoffset={1}
              opacity={0}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element -- must be the same file as the header mark it lands on */}
          <img data-fill src={MARK_URL} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ clipPath: "inset(100% 0% 0% 0%)" }} />
          <span data-scan className="parula-stripe absolute inset-x-0 block h-[2px] opacity-0 shadow-[0_0_14px_rgba(250,200,60,.7)]" />
        </div>
        <div className="min-w-0">
          <p data-word className="t-hero intro-word opacity-0">
            Mathletes
          </p>
          <p data-sub className="intro-sub opacity-0">
            MATLAB Student Ambassador club · VNRVJIET
          </p>
        </div>
      </div>
    </div>
  );
}
