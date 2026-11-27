import { avatarUri } from "@/lib/avatar";

/** Round avatar: the member's photo when there is one, otherwise their illustrated avatar. */
export function Avatar({ name, src, size = 56, className = "" }: { name: string; src?: string | null; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- inline SVG data URI or a small remote photo
    <img
      aria-hidden
      alt=""
      src={src || avatarUri(name)}
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 rounded-full bg-[var(--surface-2)] object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
