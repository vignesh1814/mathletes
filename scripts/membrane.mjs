// Placeholder hero surface: first eigenfunction of the L-shaped membrane,
// the shape behind the MathWorks logo (MATLAB's `membrane(1)`).
// Solved with finite differences + inverse power iteration (CG inner solve).
//
//   node scripts/membrane.mjs [out=public/hero/heightmap.bin] [n=161]
//
// Once the club logo exists, use scripts/logo-to-heightmap.mjs instead.
import { writeHeightmap } from "./heightmap-format.mjs";

const out = process.argv[2] ?? "public/hero/heightmap.bin";
const n = Number(process.argv[3] ?? 161); // grid points per side (odd)
const h = 2 / (n - 1);

// Domain: [-1,1]^2 minus the quadrant x > 0, y < 0 (image row 0 = y = +1).
const inside = new Uint8Array(n * n);
for (let r = 0; r < n; r++) {
  for (let c = 0; c < n; c++) {
    const x = -1 + c * h;
    const y = 1 - r * h;
    const boundary = r === 0 || c === 0 || r === n - 1 || c === n - 1;
    const cut = x >= -1e-9 && y <= 1e-9;
    inside[r * n + c] = boundary || cut ? 0 : 1;
  }
}

const idx = [];
for (let i = 0; i < n * n; i++) if (inside[i]) idx.push(i);

function applyA(u, outv) {
  // negative discrete Laplacian with Dirichlet zero outside the domain
  for (const i of idx) {
    outv[i] = (4 * u[i] - u[i - 1] - u[i + 1] - u[i - n] - u[i + n]) / (h * h);
  }
}

function dot(a, b) {
  let s = 0;
  for (const i of idx) s += a[i] * b[i];
  return s;
}

function solve(b) {
  const x = new Float64Array(n * n);
  const r = Float64Array.from(b);
  const p = Float64Array.from(b);
  const Ap = new Float64Array(n * n);
  let rr = dot(r, r);
  for (let k = 0; k < 2000 && rr > 1e-22; k++) {
    applyA(p, Ap);
    const alpha = rr / dot(p, Ap);
    for (const i of idx) {
      x[i] += alpha * p[i];
      r[i] -= alpha * Ap[i];
    }
    const rr2 = dot(r, r);
    const beta = rr2 / rr;
    rr = rr2;
    for (const i of idx) p[i] = r[i] + beta * p[i];
  }
  return x;
}

let u = new Float64Array(n * n);
for (const i of idx) u[i] = 1;
let lambda = 0;
for (let it = 0; it < 40; it++) {
  const v = solve(u);
  const norm = Math.sqrt(dot(v, v));
  for (const i of idx) v[i] /= norm;
  const Av = new Float64Array(n * n);
  applyA(v, Av);
  const next = dot(v, Av);
  u = v;
  if (Math.abs(next - lambda) < 1e-10) break;
  lambda = next;
}

// The L is three unit squares; Moler's reference value is lambda1 = 9.6397238.
console.log(`lambda1 ~ ${lambda.toFixed(4)}  (reference 9.6397238)`);

// Mask: keep the L itself including its boundary so the edges reach z = 0.
const mask = new Uint8Array(n * n);
for (let r = 0; r < n; r++) {
  for (let c = 0; c < n; c++) {
    const x = -1 + c * h;
    const y = 1 - r * h;
    mask[r * n + c] = x > 1e-9 && y < -1e-9 ? 0 : 1;
  }
}
const sign = u[idx[Math.floor(idx.length / 2)]] < 0 ? -1 : 1;
const values = Float64Array.from(u, (v) => v * sign);
writeHeightmap(out, n, n, values, mask);
console.log(`wrote ${out} (${n}x${n})`);
