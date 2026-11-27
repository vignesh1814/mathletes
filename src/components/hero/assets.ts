const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";

export const POSTER_URL = `${ASSET_BASE}/hero/poster.webp`;
/** Intrinsic size of the poster, used to place it exactly as `object-contain` does. */
export const POSTER_W = 1310;
export const POSTER_H = 1598;
/** Where the logo surface sits inside the poster, as fractions of its width and height.
 * This is exactly the square cut out as /brand/mark.png. */
export const POSTER_LOGO = { x0: 0.1756, x1: 0.7885, y0: 0.291, y1: 0.7935 };
export const MARK_URL = `${ASSET_BASE}/brand/mark.png`;
/** The mark's outline and lit crest, traced from the render, in a 0..100 box. */
export const MARK_OUTLINE =
  "M42.3 1.9 L40.2 2.4 L37.1 4.5 L35.4 6.4 L33.0 9.8 L27.9 19.9 L21.7 34.5 L17.7 41.6 L14.8 44.6 L9.5 46.9 L9.3 47.3 L44.0 91.7 L44.6 92.9 L45.5 93.6 L48.8 98.0 L49.2 98.0 L82.8 79.6 L82.4 78.6 L68.9 63.6 L65.4 58.0 L63.8 54.9 L63.6 53.9 L73.2 48.9 L73.8 49.1 L74.0 48.6 L86.8 42.1 L87.8 41.8 L90.5 40.2 L69.7 19.6 L67.9 19.7 L59.0 12.1 L56.4 9.5 L49.8 4.4 L46.6 2.5 Z";
export const MARK_CREST = "M43.0 8.6 C45 20 47 30 50 40 S56 60 60 71 S64 80 67.7 85.3";
