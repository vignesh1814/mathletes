"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { loadHeightmap, type Heightmap } from "@/lib/heightmap";
import { Colorbar } from "./Colorbar";

const SurfaceScene = dynamic(() => import("./SurfaceScene"), { ssr: false });

const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
const HEIGHTMAP_URL = process.env.NEXT_PUBLIC_HEIGHTMAP_URL ?? `${ASSET_BASE}/hero/heightmap.bin`;
const POSTER_URL = `${ASSET_BASE}/hero/poster.webp`;
// Swap these when the club logo replaces the placeholder (see scripts/README.md).
const CAPTION = "surf(membrane(1))";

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
  }, []);

  const live = env?.webgl && hm && !failed;

  return (
    <figure className="relative flex h-full w-full flex-col border border-[var(--line)] bg-[var(--figure)]">
      <figcaption className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2 font-mono text-[11px] text-[var(--muted)]">
        <span>
          <span className="text-[var(--fg)]">Figure 1</span>
          <span className="mx-2 text-[var(--line-strong)]">|</span>
          {CAPTION}
        </span>
        <span className="hidden sm:inline">{env?.touch ? "tap the surface" : "drag to rotate"}</span>
      </figcaption>

      <div className="relative flex min-h-0 flex-1">
        <div className="relative min-h-0 flex-1">
          {/* poster underneath: shown while loading, and as the fallback */}
          <Image
            src={POSTER_URL}
            alt="3D surface plot of the club logo, coloured with the parula colormap"
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className={`object-contain transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
            draggable={false}
          />
          {live && env && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
              <SurfaceScene
                heightmap={hm}
                stride={env.lowPower ? 2 : 1}
                reducedMotion={env.reducedMotion}
                touch={env.touch}
                onReady={() => setReady(true)}
              />
            </div>
          )}
        </div>
        <div className="flex w-11 shrink-0 py-8 pr-2 sm:w-16 sm:py-10 sm:pr-3">
          <Colorbar />
        </div>
      </div>
    </figure>
  );
}
