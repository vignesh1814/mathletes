const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";

export const POSTER_URL = `${ASSET_BASE}/hero/poster.webp`;
/** Intrinsic size of the poster, used to place it exactly as `object-contain` does. */
export const POSTER_W = 1310;
export const POSTER_H = 1598;
/** Where the logo surface sits inside the poster, as fractions of its width and height. */
export const POSTER_LOGO = { x0: 0.23, x1: 0.73, y0: 0.3, y1: 0.78 };
