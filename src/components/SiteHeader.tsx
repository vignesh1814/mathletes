"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/about", label: "About" },
  { href: "/team", label: "Team" },
  { href: "/projects", label: "Projects" },
  { href: "/events", label: "Events" },
  { href: "/learn", label: "Learn" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-20 border-b border-[var(--line)]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Mathletes home">
          <span aria-hidden className="grid h-5 w-5 grid-cols-2 grid-rows-2 gap-px">
            <span className="bg-[var(--p-indigo)]" />
            <span className="bg-[var(--p-teal)]" />
            <span className="bg-[var(--p-blue)]" />
            <span className="bg-[var(--p-yellow)]" />
          </span>
          <span className="text-[15px] font-bold tracking-[-0.02em]">Mathletes</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={path === n.href ? "page" : undefined}
                  className="px-3 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--muted)] transition-colors hover:text-[var(--fg)] aria-[current=page]:text-[var(--fg)]"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/join"
            className="ml-2 border border-[var(--line-strong)] px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--fg)] transition-colors hover:border-[var(--p-yellow)] hover:text-[var(--p-yellow)]"
          >
            Join
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
            className="ml-1 px-2 py-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--muted)] md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </div>
      {open && (
        <ul id="mobile-nav" className="border-t border-[var(--line)] px-4 py-2 md:hidden">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} onClick={() => setOpen(false)} className="block py-2.5 font-mono text-[13px] uppercase tracking-[0.08em] text-[var(--fg)]">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
