"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * First-visit intro. The club mark assembles in the middle of the screen, the
 * wordmark rises in, then the whole lockup glides into the header logo and the
 * page underneath fades up.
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

export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) return;
    const root = rootRef.current;
    const lockup = lockupRef.current;
    if (!root || !lockup) return;

    let stopped = false;
    const running: { stop: () => void; complete?: () => void }[] = [];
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
      html.setAttribute("data-intro-done", "");
    };

    const skip = () => {
      if (stopped) return;
      running.forEach((a) => a.stop());
      run(animate(root, { opacity: 0 }, { duration: 0.25 })).then(finish);
    };

    const quads = [...root.querySelectorAll<HTMLElement>("[data-q]")];
    const letters = [...root.querySelectorAll<HTMLElement>("[data-l]")];
    const sub = root.querySelector<HTMLElement>("[data-sub]")!;
    const rule = root.querySelector<HTMLElement>("[data-rule]")!;
    const mark = root.querySelector<HTMLElement>("[data-mark]")!;

    (async () => {
      // 1. the four parula tiles fly in from the corners and lock together
      const from = [
        { x: -46, y: -46 },
        { x: 46, y: -46 },
        { x: -46, y: 46 },
        { x: 46, y: 46 },
      ];
      quads.forEach((q, i) => {
        run(
          animate(
            q,
            { opacity: [0, 1], x: [from[i].x, 0], y: [from[i].y, 0], scale: [0.4, 1], rotate: [i % 2 ? 90 : -90, 0] },
            { type: "spring", stiffness: 260, damping: 22, delay: 0.12 + i * 0.07 },
          ),
        );
      });
      run(animate(mark, { rotate: [-45, 0] }, { duration: 0.9, ease: EASE_OUT, delay: 0.1 }));
      await wait(620);
      if (stopped) return;

      // 2. wordmark rises in letter by letter, then the subtitle and a parula rule
      letters.forEach((l, i) =>
        run(animate(l, { y: ["105%", "0%"], opacity: [0, 1] }, { duration: 0.6, ease: EASE_OUT, delay: i * 0.035 })),
      );
      run(animate(rule, { scaleX: [0, 1] }, { duration: 0.8, ease: EASE_INOUT, delay: 0.25 }));
      run(animate(sub, { opacity: [0, 1], y: [6, 0] }, { duration: 0.5, ease: EASE_OUT, delay: 0.4 }));
      await wait(1100);
      if (stopped) return;

      // 3. glide the lockup into the header logo (FLIP on the whole group)
      // Scale about the lockup's top-left so the big mark lands exactly on the header mark;
      // the wordmark follows because both lockups share the same proportions.
      const target = document.querySelector<HTMLElement>("[data-brand-mark]");
      run(animate([sub, rule], { opacity: 0 }, { duration: 0.25 }));
      if (target && target.getBoundingClientRect().width > 0) {
        const L = lockup.getBoundingClientRect();
        const a = mark.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const s = b.width / a.width;
        const x = b.left - L.left - s * (a.left - L.left);
        const y = b.top - L.top - s * (a.top - L.top);
        run(animate(lockup, { x, y, scale: s }, { duration: 0.8, ease: EASE_INOUT }));
      } else {
        run(animate(lockup, { opacity: 0, scale: 0.96 }, { duration: 0.5, ease: EASE_OUT }));
      }
      // backdrop lifts while the logo travels, revealing the page
      await wait(250);
      if (stopped) return;
      html.setAttribute("data-intro-reveal", "");
      await run(animate(root, { backgroundColor: "rgba(11,12,16,0)" }, { duration: 0.65, ease: EASE_OUT }));
      if (stopped) return;
      await wait(20);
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
      <div className="flex flex-col items-center">
        {/* the header logo scaled by --k (5 on desktop, 3 on phones): same proportions, so the FLIP lands exactly */}
        <div ref={lockupRef} className="intro-lockup">
          <span data-mark className="intro-mark">
            <span data-q className="intro-q-tl bg-[var(--p-indigo)] opacity-0" />
            <span data-q className="intro-q-tr bg-[var(--p-teal)] opacity-0" />
            <span data-q className="intro-q-bl bg-[var(--p-blue)] opacity-0" />
            <span data-q className="intro-q-br bg-[var(--p-yellow)] opacity-0" />
          </span>
          <span className="intro-word">
            {WORD.split("").map((c, i) => (
              <span key={i} data-l className="inline-block opacity-0">
                {c}
              </span>
            ))}
          </span>
        </div>
        <span data-rule className="parula-stripe mt-8 block h-[2px] w-[min(520px,70vw)] origin-left scale-x-0" />
        <p data-sub className="mt-4 font-mono text-[12px] tracking-[0.04em] text-[var(--muted)] opacity-0">
          MATLAB Student Ambassador club · VNRVJIET
        </p>
      </div>
    </div>
  );
}
