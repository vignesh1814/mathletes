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

const credit = (name: string, user: string) => ({ name, url: `https://unsplash.com/@${user}` });

/** Project slug → photo of the thing the project is about, shown on its cards and page. */
export const projectPhotos: Record<string, Photo> = {
  "minidrone-line": {
    src: U("photo-1504890135076-e4fcdd71043c"),
    alt: "A small white and black quadcopter on a table",
    credit: credit("Dose Media", "dose"),
  },
  "ecg-noise": {
    src: U("photo-1682706841281-f723c5bfcd83"),
    alt: "ECG and other vital-sign traces on a patient monitor",
    credit: credit("Joshua Chehov", "joshua_chehov"),
  },
  "bus-load": {
    src: U("photo-1607767583400-9e207dbb6e5c"),
    alt: "A yellow college bus waiting on a busy street in India",
    credit: credit("Aditya Rathod", "adityareds"),
  },
  "solar-mppt": {
    src: U("photo-1780445392628-d6f5b9e5609b"),
    alt: "Rows of solar panels on a metal rooftop",
    credit: credit("Sergio Martins", "smartins20"),
  },
};

/** The picture for a project: its own exported figure first, then its stand-in photo. */
export function projectImage(p: { slug: string; title: string; cover?: string }): Photo | null {
  if (p.cover) return { src: p.cover, alt: `Figure from ${p.title}` };
  return projectPhotos[p.slug] ?? null;
}

/** Event kind → photo shown when an event has none of its own. */
export const eventPhotos: Record<string, keyof typeof scenes> = {
  Workshop: "workshop",
  Talk: "lecture",
  Contest: "hackathon",
  Social: "celebrate",
};
