import Image from "next/image";
import { FigureCover } from "@/components/ui/FigureCover";
import { CentralIcon, GitHubIcon, GlobeIcon, InstagramIcon, LinkedInIcon } from "@/components/ui/Icons";
import { personPhoto, unsplash } from "@/content/photos";
import { team, type Links, type Person } from "@/content/site";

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

function photoFor(p: Person) {
  if (p.photo) return p.photo;
  // stand-in photos only for the listed placeholder team, never for a real member's profile
  const i = team.findIndex((t) => t.name === p.name);
  const stand = i < 0 ? null : personPhoto(p.name, i);
  return stand ? unsplash(stand.src, 640, 800) : null;
}

/** Photo with consent (or a stand-in photo), otherwise a generated parula field with initials. */
export function Portrait({ p, sizes }: { p: Person; sizes: string }) {
  const src = photoFor(p);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[var(--surface-2)]">
      {src ? (
        <Image
          src={src}
          alt={`Photo of ${p.name}`}
          fill
          sizes={sizes}
          unoptimized={/^https?:/.test(src)}
          className="object-cover grayscale-[.6] transition duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover/card:scale-[1.04] group-hover/card:grayscale-0"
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
            className="pointer-events-none absolute left-4 top-3 text-[clamp(44px,6vw,64px)] font-[820] leading-none tracking-[-0.04em] text-white/90 [font-stretch:125%] [text-shadow:0_2px_18px_rgba(0,0,0,.35)]"
          >
            {initials(p.name)}
          </span>
        </>
      )}
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" aria-hidden />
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
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/45 text-white/80 backdrop-blur-md transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--fg)]"
          >
            <Icon size={14} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Portrait team card: the photo is the card; name and role sit on it, links show on hover. */
export function ProfileCard({ p, as = "li" }: { p: Person; as?: "li" | "div" }) {
  const Tag = as;
  return (
    <Tag className="group/card relative aspect-[4/5] min-w-0">
      <Portrait p={p} sizes="(min-width: 1024px) 300px, 50vw" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="text-[17px] font-semibold leading-tight tracking-[-0.01em] text-white">{p.name}</h3>
        <p className="mt-1 text-[13.5px] text-white/70">{p.position}</p>
      </div>
      <div className="absolute right-3 top-3 transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 [@media(hover:hover)]:group-focus-within/card:opacity-100">
        <SocialLinks p={p} />
      </div>
    </Tag>
  );
}

/** Wide card for the ambassador. */
export function FeatureProfileCard({ p, label }: { p: Person; label?: string }) {
  return (
    <li className="group/card grid min-w-0 items-center gap-8 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-12">
      <div className="aspect-[4/5]">
        <Portrait p={p} sizes="(min-width: 1024px) 480px, 100vw" />
      </div>
      <div className="min-w-0">
        {label && <p className="t-eyebrow">{label}</p>}
        <h3 className="t-display mt-5">{p.name}</h3>
        <p className="t-lede mt-5">{p.focus}</p>
        <div className="mt-8">
          <SocialLinks p={p} />
        </div>
      </div>
    </li>
  );
}
