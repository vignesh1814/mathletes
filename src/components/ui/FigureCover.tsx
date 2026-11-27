"use client";

import { useEffect, useRef } from "react";
import { PARULA_256 } from "@/lib/parula";
import { hash } from "./Tag";

/**
 * Stand-in cover for projects without a figure yet: a parula heat map with
 * contour lines of a few Gaussians seeded from the project slug.
 */
export function FigureCover({ seed, className = "", w = 240, h = 120 }: { seed: string; className?: string; w?: number; h?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const W = w;
    const H = h;
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let s = hash(seed);
    const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0), (s % 10000) / 10000);
    const bumps = Array.from({ length: 4 }, () => ({ x: rnd(), y: rnd(), w: 0.08 + rnd() * 0.18, a: rnd() > 0.3 ? 1 : -0.7 }));
    const f = new Float32Array(W * H);
    let min = Infinity;
    let max = -Infinity;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = i / W;
        const y = j / H;
        let v = 0;
        for (const b of bumps) v += b.a * Math.exp(-((x - b.x) ** 2 + ((y - b.y) * (H / W)) ** 2) / (2 * b.w * b.w));
        f[j * W + i] = v;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    const img = ctx.createImageData(W, H);
    const levels = 12;
    for (let k = 0; k < W * H; k++) {
      const t = (f[k] - min) / (max - min || 1);
      const idx = Math.round(t * 255) * 3;
      const band = Math.abs((t * levels) % 1 - 0.5);
      // soft-edged contour line (no stair-stepping at small sizes)
      const e = Math.min(1, Math.max(0, (band - 0.4) / 0.1));
      const line = 1 - 0.45 * e * e * (3 - 2 * e);
      img.data[k * 4] = PARULA_256[idx] * 255 * line;
      img.data[k * 4 + 1] = PARULA_256[idx + 1] * 255 * line;
      img.data[k * 4 + 2] = PARULA_256[idx + 2] * 255 * line;
      img.data[k * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [seed, w, h]);
  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} style={{ imageRendering: "auto" }} />;
}
