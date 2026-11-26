import Link from "next/link";
import { club, college } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 text-[14px] text-[var(--muted)] sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-bold text-[var(--fg)]">{club.name}</p>
          <p className="mt-2 max-w-[34ch] leading-[1.6]">
            MATLAB Student Ambassador club at {college.short}, {college.city}.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-[12px] uppercase tracking-[0.08em] md:col-span-4">
          {[
            ["/about", "About"],
            ["/team", "Team"],
            ["/projects", "Projects"],
            ["/events", "Events"],
            ["/learn", "Learn"],
            ["/join", "Join"],
            ["/contact", "Contact"],
            ["/privacy", "Privacy"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="hover:text-[var(--fg)]">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="font-mono text-[11px] leading-[1.7] md:col-span-3">
          MATLAB and Simulink are registered trademarks of The MathWorks, Inc. This is a student club site and is not run by MathWorks.
        </p>
      </div>
    </footer>
  );
}
