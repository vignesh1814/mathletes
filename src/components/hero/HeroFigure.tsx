"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadHeightmap, type Heightmap } from "@/lib/heightmap";
import { POSTER_URL } from "./assets";
import { Colorbar } from "./Colorbar";
import { heroScroll } from "./scroll";
import type { Look, SceneApi, Tool } from "./SurfaceScene";
import { AxesToolbar, TOOL_HINT } from "./AxesToolbar";

const SurfaceScene = dynamic(() => import("./SurfaceScene"), { ssr: false });

const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
const HEIGHTMAP_URL = process.env.NEXT_PUBLIC_HEIGHTMAP_URL ?? `${ASSET_BASE}/hero/heightmap.bin`;
// Swap these when the club logo replaces the placeholder (see README).
const CAPTION = { logo: "logo", surf: "surf(membrane(1))" } as const;
const IDLE_MS = 5000;

type Env = { webgl: boolean; touch: boolean; reducedMotion: boolean; lowPower: boolean };

function detect(): Env {
  const canvas = document.createElement("canvas");
  const webgl = !!canvas.getContext("webgl2");
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowPower = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || window.innerWidth < 768;
  return { webgl, touch, reducedMotion, lowPower };
}

export function HeroFigure() {
  const [env, setEnv] = useState<Env | null>(null);
  const [hm, setHm] = useState<Heightmap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [look, setLook] = useState<Look>("logo");
  const pinned = useRef(false);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // let text and poster paint first, then detect the device and pull in three.js
    const start = () => {
      const e = detect();
      setEnv(e);
      if (!e.webgl) return;
      loadHeightmap(HEIGHTMAP_URL)
        .then(setHm)
        .catch(() => setFailed(true));
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 800 });
    else setTimeout(start, 200);
    return () => {
      if (idle.current) clearTimeout(idle.current);
    };
  }, []);

  // Pointer activity turns the logo into the plot; it settles back after a pause.
  const onInteract = useCallback(() => {
    setLook("surf");
    if (idle.current) clearTimeout(idle.current);
    idle.current = setTimeout(() => {
      if (!pinned.current) setLook("logo");
    }, IDLE_MS);
  }, []);

  const choose = (l: Look) => {
    pinned.current = l === "surf";
    if (idle.current) clearTimeout(idle.current);
    setLook(l);
  };

  // MATLAB's axes toolbar: a mode (datatip, rotate, pan, zoom) plus one-shot actions
  const [tool, setTool] = useState<Tool>("none");
  const api = useRef<SceneApi | null>(null);
  const pickTool = (t: Tool) => {
    const next = t === tool ? "none" : t;
    setTool(next);
    if (next !== "none") choose("surf");
  };
  useEffect(() => {
    if (tool === "none") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTool("none");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tool]);

  // once scrolling starts, the figure is a plot (it ends as a contour map)
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => heroScroll.subscribe((p) => setScrolled(p > 0.02)), []);
  const shownLook: Look = scrolled ? "surf" : look;

  const live = env?.webgl && hm && !failed;

  return (
    <figure
      data-look={shownLook}
      // while a zoom tool is on, the wheel zooms the plot instead of scrolling the page
      data-lenis-prevent={tool === "zoomin" || tool === "zoomout" ? "" : undefined}
      className="group/fig relative flex h-full w-full flex-col border-y border-[var(--line)] bg-[var(--figure)] lg:border-y-0 lg:border-l"
    >
      <figcaption className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)]">
        <span className="truncate">
          <span className="text-[var(--fg)]">Figure 1</span>
          <span className="mx-2 text-[var(--line-strong)]">|</span>
          {scrolled ? "contour(membrane(1))" : CAPTION[look]}
        </span>
        {live && (
          <span role="group" aria-label="Figure view" className="flex shrink-0 border border-[var(--line)]">
            {(["logo", "surf"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={shownLook === l}
                onClick={() => choose(l)}
                className={`px-2 py-0.5 transition-colors ${
                  shownLook === l ? "bg-[var(--line)] text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                {l}
              </button>
            ))}
          </span>
        )}
      </figcaption>

      <div className="relative flex min-h-0 flex-1">
        <div data-hero-art className="relative min-h-0 flex-1">
          {/* poster underneath: shown while loading, and as the fallback */}
          <Image
            src={POSTER_URL}
            alt="The club logo rendered as a lit 3D surface"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-contain transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
            draggable={false}
          />
          {live && env && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
              <SurfaceScene
                heightmap={hm}
                look={shownLook}
                tool={tool}
                apiRef={api}
                onInteract={onInteract}
                stride={env.lowPower ? 2 : 1}
                reducedMotion={env.reducedMotion}
                touch={env.touch}
                onReady={() => setReady(true)}
              />
            </div>
          )}
          {live && ready && (
            <AxesToolbar
              tool={tool}
              touch={!!env?.touch}
              onTool={pickTool}
              onExport={() => api.current?.exportPng("mathletes-figure1.png")}
              onRestore={() => {
                api.current?.restoreView();
                api.current?.clearDatatips();
              }}
            />
          )}
          {tool === "none" ? (
            <p className="pointer-events-none absolute bottom-3 left-3 font-mono text-[11px] text-[var(--muted)] transition-opacity duration-700 group-data-[look=surf]/fig:opacity-0">
              {env?.touch ? "tap for a datatip" : "hover for values · click to pin · drag to turn"}
            </p>
          ) : (
            <p className="pointer-events-none absolute bottom-3 left-3 font-mono text-[11px] text-[var(--fg-2)]">
              {TOOL_HINT[tool]} <span className="text-[var(--muted)]">· esc to exit</span>
            </p>
          )}
        </div>
        <div className="flex w-12 shrink-0 py-8 pr-1 transition-opacity duration-700 group-data-[look=logo]/fig:opacity-0 sm:w-16 sm:py-10 sm:pr-3">
          <Colorbar max={1} />
        </div>
      </div>
    </figure>
  );
}
