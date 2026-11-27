"use client";

import { useState } from "react";
import type { Photo as PhotoT } from "@/content/photos";
import { unsplash } from "@/content/photos";

/**
 * A photo that fills its box. Remote images load lazily and fade in; until a
 * photo exists for the slot, a dark parula wash stands in so layouts hold.
 */
export function Photo({
  photo,
  width = 1200,
  height,
  className = "",
  imgClassName = "",
  priority = false,
}: {
  photo: PhotoT | null | undefined;
  width?: number;
  height?: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  // callers often pass `absolute inset-0`; adding `relative` too would win and collapse the box
  const position = /\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative";
  return (
    <div className={`${position} overflow-hidden bg-[var(--surface-2)] ${className}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote stock photos, sized through the CDN query
        <img
          src={unsplash(photo.src, width, height)}
          alt={photo.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          ref={(el) => {
            if (el?.complete && el.naturalWidth) setLoaded(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out)] ${
            loaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 20% 0%, rgba(21,177,180,.22), transparent 60%), radial-gradient(90% 70% at 100% 100%, rgba(53,42,135,.45), transparent 60%), var(--surface-2)",
          }}
        />
      )}
    </div>
  );
}
