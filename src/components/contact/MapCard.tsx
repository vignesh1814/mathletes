"use client";

import { useState } from "react";
import { ArrowUpRightIcon, PinIcon } from "@/components/ui/Icons";

/**
 * Campus map. Starts as a drawn stand-in so Google loads nothing (no cookies,
 * no 1 MB of map JS) until the visitor asks for the live map, which is then
 * tinted to match the site.
 */
export function MapCard({ query, label, address }: { query: string; label: string; address: string }) {
  const [live, setLive] = useState(false);
  const q = encodeURIComponent(query);
  const open = `https://www.google.com/maps/search/?api=1&query=${q}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  return (
    <figure className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0d0f15] sm:aspect-[16/10]">
        {live ? (
          <iframe
            title={`Map of ${label}`}
            src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
            className="absolute inset-0 h-full w-full border-0 [filter:invert(.92)_hue-rotate(180deg)_saturate(.55)_brightness(.95)_contrast(.92)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <MapArt />
        )}
        {!live && (
          <div className="absolute inset-0 flex items-end justify-between gap-3 p-4">
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--ink)]/80 px-3 py-1.5 text-[12.5px] font-medium text-[var(--fg-2)]">
              {label}
            </span>
            <button
              type="button"
              onClick={() => setLive(true)}
              className="rounded-lg bg-[var(--fg)] px-3 py-2 text-[13px] font-medium text-[var(--ink)] transition-transform duration-150 active:scale-[.98]"
            >
              Show live map
            </button>
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[var(--border)] px-4 py-3.5">
        <span className="flex min-w-0 flex-1 items-start gap-2.5 text-[14px] leading-[1.45] text-[var(--fg-2)]">
          <PinIcon size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
          {address}
        </span>
        <span className="flex gap-2">
          <a href={open} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1 rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium hover:border-[#41475a]">
            Open in Maps
            <ArrowUpRightIcon size={13} className="transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px" />
          </a>
          <a href={directions} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1 rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium hover:border-[#41475a]">
            Directions
            <ArrowUpRightIcon size={13} className="transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px" />
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

/** Drawn stand-in: a quiet street grid, a main road, and a pulsing pin. Not to scale. */
function MapArt() {
  return (
    <svg aria-hidden viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#1a1e28" strokeWidth="1" />
        </pattern>
        <radialGradient id="map-fade" cx="50%" cy="48%" r="65%">
          <stop offset="0" stopColor="#0d0f15" stopOpacity="0" />
          <stop offset="1" stopColor="#0d0f15" stopOpacity=".9" />
        </radialGradient>
      </defs>
      <rect width="400" height="250" fill="url(#map-grid)" />
      {/* blocks */}
      <g fill="#141822" stroke="#1d2230">
        <rect x="42" y="38" width="70" height="44" rx="4" />
        <rect x="126" y="30" width="54" height="60" rx="4" />
        <rect x="236" y="34" width="92" height="40" rx="4" />
        <rect x="58" y="150" width="84" height="52" rx="4" />
        <rect x="250" y="148" width="64" height="66" rx="4" />
        <rect x="326" y="150" width="48" height="40" rx="4" />
      </g>
      {/* lake */}
      <path d="M30 104c18-14 46-10 60 2 10 9 4 26-16 28-24 3-58-14-44-30Z" fill="#12243a" stroke="#1b3a5e" />
      {/* roads */}
      <path d="M-10 120C80 112 150 96 210 112S330 140 410 128" fill="none" stroke="#2a3040" strokeWidth="11" strokeLinecap="round" />
      <path d="M-10 120C80 112 150 96 210 112S330 140 410 128" fill="none" stroke="#3a4256" strokeWidth="1" strokeDasharray="6 6" />
      <path d="M196 -10C200 60 204 160 214 260" fill="none" stroke="#232836" strokeWidth="7" />
      <path d="M120 260C140 200 170 160 196 128" fill="none" stroke="#202533" strokeWidth="5" />
      <path d="M300 -10C296 60 286 100 270 124" fill="none" stroke="#202533" strokeWidth="5" />
      {/* campus */}
      <rect x="180" y="128" width="58" height="42" rx="6" fill="#16243a" stroke="#3a9be0" strokeOpacity=".6" />
      <rect width="400" height="250" fill="url(#map-fade)" />
      {/* pin */}
      <g transform="translate(209 138)">
        <circle r="26" fill="none" stroke="#3a9be0" strokeOpacity=".5" className="map-ping" />
        <circle r="26" fill="none" stroke="#3a9be0" strokeOpacity=".5" className="map-ping [animation-delay:1.2s]" />
        <circle r="6" fill="#3a9be0" />
        <circle r="2.4" fill="#0b0c10" />
      </g>
    </svg>
  );
}
