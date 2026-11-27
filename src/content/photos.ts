/**
 * Stand-in photography until the club has its own. Every entry is a free
 * Unsplash photo (Unsplash License) of people who are not club members, so
 * swap each one for a real club photo before launch: replace `src` and `credit`,
 * keep the key.
 */
export type Photo = { src: string; alt: string; credit?: { name: string; url: string } };

const U = (id: string) => `https://images.unsplash.com/${id}`;

export const scenes: Record<
  "hero" | "workshop" | "laptops" | "lab" | "hackathon" | "electronics" | "campus" | "lecture" | "celebrate",
  Photo | null
> = {
  hero: null,
  workshop: null,
  laptops: null,
  lab: null,
  hackathon: null,
  electronics: null,
  campus: null,
  lecture: null,
  celebrate: null,
};

/** Portraits, assigned to team entries by index. */
export const portraits: Photo[] = [];

export function unsplash(src: string, w: number, h?: number) {
  if (!src.startsWith("https://images.unsplash.com/")) return src;
  const q = new URLSearchParams({ w: String(w), q: "72", auto: "format", fit: "crop" });
  if (h) q.set("h", String(h));
  return `${src}?${q}`;
}

export { U as unsplashUrl };

/** Team member name → portrait, until members upload their own. */
export function personPhoto(name: string, index: number): Photo | null {
  void name;
  return portraits.length ? portraits[index % portraits.length] : null;
}

/** Project slug → photo shown on its tile. */
export const projectPhotos: Record<string, keyof typeof scenes> = {
  "minidrone-line": "electronics",
  "ecg-noise": "lab",
  "bus-load": "campus",
  "solar-mppt": "hackathon",
};

/** Event kind → photo shown when an event has none of its own. */
export const eventPhotos: Record<string, keyof typeof scenes> = {
  Workshop: "workshop",
  Talk: "lecture",
  Contest: "hackathon",
  Social: "celebrate",
};
