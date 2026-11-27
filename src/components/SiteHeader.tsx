"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { PillNav } from "@/components/ui/PillNav";
import { useMe } from "@/lib/backend";

const NAV = [
  { key: "/about", href: "/about", label: "About" },
  { key: "/team", href: "/team", label: "Team" },
  { key: "/projects", href: "/projects", label: "Projects" },
  { key: "/events", href: "/events", label: "Events" },
  { key: "/learn", href: "/learn", label: "Learn" },
  { key: "/contact", href: "/contact", label: "Contact" },
];

/** The club mark: the L-shaped membrane, cut from the hero's own render. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static mark, also the intro's landing target
    <img aria-hidden data-brand-mark src="/brand/mark.png" alt="" width={size} height={size} draggable={false} className="shrink-0 select-none" />
  );
}

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { me } = useMe();
  const active = NAV.find((n) => path === n.href || path.startsWith(`${n.href}/`))?.key;
  return (
    <header className="sticky top-0 z-30 bg-[var(--ink)]">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" data-brand className="flex items-center gap-2.5 rounded-md" aria-label="Mathletes home">
          <Mark />
          <span className="text-[16px] font-[650] tracking-[-0.02em]">Mathletes</span>
        </Link>
        <nav aria-label="Primary" className="hidden md:block">
          <PillNav label="Primary" items={NAV} active={active} />
        </nav>
        <div className="flex items-center gap-2">
          {me ? (
            <ButtonLink href="/app" size="sm" variant={path.startsWith("/app") ? "secondary" : "primary"}>
              Dashboard
            </ButtonLink>
          ) : (
            <>
              <Link href="/app" className="hidden rounded-lg px-3 py-2 text-[13px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--fg)] sm:block">
                Sign in
              </Link>
              <ButtonLink href="/join" size="sm">
                Join
              </ButtonLink>
            </>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
            className="rounded-lg border border-[var(--border-input)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-medium md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-[var(--border)] px-4 pb-3 pt-2 md:hidden">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === n.key ? "page" : undefined}
                  className="block rounded-lg px-3 py-3 text-[16px] font-medium text-[var(--fg-2)] aria-[current=page]:bg-[var(--surface-2)] aria-[current=page]:text-[var(--fg)]"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="parula-stripe" />
    </header>
  );
}
