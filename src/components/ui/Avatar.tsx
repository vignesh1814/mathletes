import { parulaCss } from "@/lib/parula";
import { hash } from "./Tag";

/** Generated avatar for members without a (consented) photo: two parula tones from the name. */
export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const h = hash(name);
  const a = parulaCss(((h & 0xff) / 255) * 0.55);
  const b = parulaCss(0.45 + (((h >> 8) & 0xff) / 255) * 0.55);
  const angle = (h >> 16) % 360;
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-semibold text-white/90"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: `linear-gradient(${angle}deg, ${a}, ${b})`,
        textShadow: "0 1px 2px rgba(0,0,0,.35)",
      }}
    >
      {initials}
    </span>
  );
}
