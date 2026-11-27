"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { club, college } from "@/content/site";

const LINKS = [
  ["/about", "About"],
  ["/team", "Team"],
  ["/projects", "Projects"],
  ["/events", "Events"],
  ["/learn", "Learn"],
  ["/join", "Join"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy"],
];

export function SiteFooter() {
  const path = usePathname();
  if (path === "/app" || path.startsWith("/app/")) return null;
  return (
    <footer className="mt-auto">
      <div className="parula-stripe" />
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 text-[14px] text-[var(--muted)] sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="flex items-center gap-2.5 text-[16px] font-[650] tracking-[-0.02em] text-[var(--fg)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny static mark */}
            <img src="/brand/mark.png" alt="" width={28} height={28} />
            {club.name}
          </p>
          <p className="mt-2 max-w-[36ch] leading-[1.6]">
            The MATLAB Student Ambassador club at {college.short}, {college.city}.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 md:col-span-4">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="transition-colors hover:text-[var(--fg)]">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-[12.5px] leading-[1.65] md:col-span-3">
          MATLAB and Simulink are registered trademarks of The MathWorks, Inc. This is a student club site and is not run by MathWorks.
        </p>
      </div>
    </footer>
  );
}
