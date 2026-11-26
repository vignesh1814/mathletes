// Turn a flat logo (SVG or PNG/JPG) into the hero height map.
//
//   node scripts/logo-to-heightmap.mjs <logo> [options]
//
// Options:
//   --out <file>        output (default public/hero/heightmap.bin)
//   --size <px>         grid size (default 192)
//   --channel <c>       alpha | luma   (default: alpha if the image has one)
//   --invert            treat dark pixels as the logo (luma only)
//   --bevel <0..1>      how far slopes reach into the shape (default 0.06)
//   --blur <px>         extra Gaussian blur after the distance field (default 1.5)
//   --floor <0..1>      height of the ground plane relative to the logo (default 0)
//
// Steps: rasterise -> binary mask -> signed distance field -> smooth bevel -> blur.
import sharp from "sharp";
import { parseArgs } from "node:util";
import { writeHeightmap } from "./heightmap-format.mjs";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: "string", default: "public/hero/heightmap.bin" },
    size: { type: "string", default: "192" },
    channel: { type: "string" },
    invert: { type: "boolean", default: false },
    bevel: { type: "string", default: "0.06" },
    blur: { type: "string", default: "1.5" },
    floor: { type: "string", default: "0" },
  },
});
const input = positionals[0];
if (!input) {
  console.error("usage: node scripts/logo-to-heightmap.mjs <logo.svg|png> [--out file]");
  process.exit(1);
}
const size = Number(opt.size);
const pad = Math.round(size * 0.1);
const inner = size - 2 * pad;

const meta = await sharp(input).metadata();
const channel = opt.channel ?? (meta.hasAlpha ? "alpha" : "luma");
const { data } = await sharp(input, { density: 600 })
  .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const N = size * size;
const inside = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  const [r, g, b, a] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]];
  let v;
  if (channel === "alpha") v = a / 255;
  else {
    const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    v = (opt.invert ? 1 - l : l) * (a / 255);
  }
  inside[i] = v > 0.5 ? 1 : 0;
}

// Exact Euclidean distance transform (Felzenszwalb & Huttenlocher).
function edt1d(f, n) {
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const p = v[k];
      s = (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
    } while (s <= z[k] && --k >= 0);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
  return d;
}
function distanceTo(target) {
  const INF = 1e20;
  const g = new Float64Array(N);
  for (let i = 0; i < N; i++) g[i] = target[i] ? 0 : INF;
  const col = new Float64Array(size);
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) col[y] = g[y * size + x];
    const d = edt1d(col, size);
    for (let y = 0; y < size; y++) g[y * size + x] = d[y];
  }
  const row = new Float64Array(size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) row[x] = g[y * size + x];
    const d = edt1d(row, size);
    for (let x = 0; x < size; x++) g[y * size + x] = Math.sqrt(d[x]);
  }
  return g;
}
const outsideMask = Uint8Array.from(inside, (v) => 1 - v);
const dIn = distanceTo(outsideMask); // distance to the edge, measured inside
const dOut = distanceTo(inside); // distance to the logo, measured outside

const bevel = Number(opt.bevel) * size;
const floor = Number(opt.floor);
const height = new Float64Array(N);
for (let i = 0; i < N; i++) {
  const sd = inside[i] ? dIn[i] : -dOut[i];
  const t = Math.min(1, Math.max(0, (sd + bevel * 0.25) / bevel));
  const s = t * t * (3 - 2 * t);
  height[i] = floor + (1 - floor) * s;
}

// Separable Gaussian blur to soften the creases.
const sigma = Number(opt.blur);
if (sigma > 0) {
  const r = Math.ceil(sigma * 3);
  const kern = [];
  let sum = 0;
  for (let i = -r; i <= r; i++) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    kern.push(w);
    sum += w;
  }
  const tmp = new Float64Array(N);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let a = 0;
      for (let k = -r; k <= r; k++) a += kern[k + r] * height[y * size + Math.min(size - 1, Math.max(0, x + k))];
      tmp[y * size + x] = a / sum;
    }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let a = 0;
      for (let k = -r; k <= r; k++) a += kern[k + r] * tmp[Math.min(size - 1, Math.max(0, y + k)) * size + x];
      height[y * size + x] = a / sum;
    }
}

writeHeightmap(opt.out, size, size, height, null);
console.log(`wrote ${opt.out} (${size}x${size}) from ${input} using ${channel}`);
