"use client";

import { useEffect, useRef, useState } from "react";
import { PARULA_256 } from "@/lib/parula";

/**
 * The hand-over strip under the landing hero: contour lines of the membrane-like
 * field, as if the figure above had been flattened to view(2) and stretched across.
 */
export function ContourBand() {
  // Drawn once into an offscreen canvas and shown as an image, so the page keeps a
  // single composited canvas (the hero) and Chrome never clips one against the other.
  const boxRef = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const c = document.createElement("canvas");
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(box.clientWidth * dpr * 0.5);
      const H = Math.round(box.clientHeight * dpr * 0.5);
      if (!W || !H) return;
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(W, H);
      const aspect = W / H;
      const levels = 16;
      for (let j = 0; j < H; j++) {
        const y = (j / H) * 2 - 1;
        for (let i = 0; i < W; i++) {
          const x = ((i / W) * 2 - 1) * aspect * 0.5;
          // a few smooth bumps, peaks()-like, fading towards the edges
          const v =
            0.9 * Math.exp(-((x + 1.6) ** 2 + (y + 0.2) ** 2) * 1.2) +
            0.7 * Math.exp(-((x - 0.4) ** 2 + (y - 0.4) ** 2) * 1.6) -
            0.5 * Math.exp(-((x - 2.4) ** 2 + (y + 0.5) ** 2) * 1.4) +
            0.35 * Math.sin(0.9 * x + 1.3) * Math.cos(1.2 * y);
          const t = Math.min(1, Math.max(0, (v + 0.6) / 1.6));
          const lv = t * levels;
          const d = Math.abs((lv % 1) - 0.5); // 0.5 at a level line
          const line = Math.max(0, (d - 0.42) / 0.08);
          const fade = Math.sin(((j + 0.5) / H) * Math.PI) ** 0.6;
          const k = (j * W + i) * 4;
          const idx = Math.round(t * 255) * 3;
          img.data[k] = PARULA_256[idx] * 255;
          img.data[k + 1] = PARULA_256[idx + 1] * 255;
          img.data[k + 2] = PARULA_256[idx + 2] * 255;
          img.data[k + 3] = Math.round(255 * line * fade * 0.9);
        }
      }
      ctx.putImageData(img, 0, 0);
      setSrc(c.toDataURL("image/png"));
    };
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === lastW) return;
      lastW = box.clientWidth;
      draw();
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={boxRef} aria-hidden className="relative h-[120px] w-full overflow-hidden sm:h-[160px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
