import Image from "next/image";
import { SampleBadge } from "@/components/site/PageHeader";
import { FigureCover } from "@/components/ui/FigureCover";
import { CentralIcon, GitHubIcon, GlobeIcon, InstagramIcon, LinkedInIcon } from "@/components/ui/Icons";
import { Spotlight } from "@/components/ui/Spotlight";
import type { Links, Person } from "@/content/site";

const LINKS: { key: keyof Links; label: string; Icon: (p: { size?: number }) => React.ReactNode }[] = [
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { key: "github", label: "GitHub", Icon: GitHubIcon },
  { key: "central", label: "MATLAB Central", Icon: CentralIcon },
  { key: "site", label: "Website", Icon: GlobeIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Photo with consent, otherwise a generated parula field with the person's initials. */
export function Portrait({ p, sizes }: { p: Person; sizes: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[8px] bg-[var(--surface-2)]">
      {p.photo ? (
        <Image
          src={p.photo}
          alt={`Photo of ${p.name}`}
          fill
          sizes={sizes}
          unoptimized={/^https?:/.test(p.photo)}
          className="object-cover grayscale-[.85] transition duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/card:scale-[1.035] group-hover/card:grayscale-0"
        />
      ) : (
        <>
          <FigureCover
            seed={p.name}
            w={192}
            h={240}
            className="opacity-70 saturate-[.8] transition duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/card:scale-[1.035] group-hover/card:opacity-100 group-hover/card:saturate-100"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-2 left-3 text-[clamp(44px,6vw,64px)] font-[820] leading-none tracking-[-0.04em] text-white/90 [font-stretch:125%] [text-shadow:0_2px_18px_rgba(0,0,0,.35)]"
          >
            {initials(p.name)}
          </span>
        </>
      )}
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" aria-hidden />
      <span aria-hidden className="parula-stripe absolute inset-x-0 bottom-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-hover/card:scale-x-100" />
    </div>
  );
}

export function SocialLinks({ p }: { p: Person }) {
  const items = LINKS.filter((l) => p.links?.[l.key]);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={p.links![key]}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} on ${label}`}
            title={label}
            className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border-input)] bg-[var(--surface-2)] text-[var(--muted)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--fg)]"
          >
            <Icon size={14} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Meta({ p }: { p: Person }) {
  return (
    <p className="mt-0.5 text-[13px] text-[var(--muted)]">
      {p.branch} · {p.role === "alumni" ? `alumni, ${p.cohort}` : `year ${p.year}`}
    </p>
  );
}

/** Portrait team card: photo or generated portrait on top, name, role, links. */
export function ProfileCard({ p, as = "li" }: { p: Person; as?: "li" | "div" }) {
  return (
    <Spotlight as={as} className="group/card h-full" innerClassName="flex h-full flex-col p-1.5">
      <div className="aspect-[4/5]">
        <Portrait p={p} sizes="(min-width: 1024px) 280px, 50vw" />
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[16px] font-semibold leading-tight tracking-[-0.01em]">
          {p.name} {p.sample && <SampleBadge />}
        </h3>
        <p className="mt-1 text-[13.5px] font-medium text-[var(--accent)]">{p.position}</p>
        <Meta p={p} />
        <div className="mt-auto pt-3">
          <SocialLinks p={p} />
        </div>
      </div>
    </Spotlight>
  );
}

/** Wide card for the ambassador and the faculty coordinator. */
export function FeatureProfileCard({ p, label }: { p: Person; label?: string }) {
  return (
    <Spotlight as="li" className="group/card min-w-0" innerClassName="grid h-full grid-cols-[40%_minmax(0,1fr)] gap-3.5 p-1.5 sm:grid-cols-[42%_minmax(0,1fr)] sm:gap-5">
      <div className="aspect-[4/5]">
        <Portrait p={p} sizes="(min-width: 1024px) 240px, 40vw" />
      </div>
      <div className="flex min-w-0 flex-col py-2 pr-2 sm:py-3 sm:pr-3">
        {label && <p className="text-[13px] font-semibold text-[var(--accent)]">{label}</p>}
        <h3 className="mt-2 flex flex-wrap items-center gap-2 text-[clamp(20px,2.2vw,26px)] font-[650] leading-[1.1] tracking-[-0.025em]">
          {p.name} {p.sample && <SampleBadge />}
        </h3>
        <p className="mt-1.5 text-[14px] font-medium text-[var(--fg-2)]">{p.position}</p>
        <Meta p={p} />
        <p className="mt-4 max-w-[34ch] text-[14.5px] leading-[1.55] text-[var(--fg-2)]">{p.focus}</p>
        <div className="mt-auto pt-4">
          <SocialLinks p={p} />
        </div>
      </div>
    </Spotlight>
  );
}
