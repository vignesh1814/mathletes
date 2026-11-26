// TODO(parula): replace with exact values exported from MATLAB.
//   In MATLAB:  writematrix(parula(256), "parula256.csv")
//   Then:       node scripts/parula-from-csv.mjs parula256.csv
// Until then this is the published 64-entry parula table, linearly
// interpolated to 256 entries. Visually indistinguishable at screen sizes.

export const PARULA_EXACT = false;

const P64: ReadonlyArray<readonly [number, number, number]> = [
  [0.2081, 0.1663, 0.5292], [0.2116, 0.1898, 0.5777], [0.2123, 0.2138, 0.627], [0.2081, 0.2386, 0.6771],
  [0.1959, 0.2645, 0.7279], [0.1707, 0.2919, 0.7792], [0.1253, 0.3242, 0.8303], [0.0591, 0.3598, 0.8683],
  [0.0117, 0.3875, 0.882], [0.006, 0.4086, 0.8828], [0.0165, 0.4266, 0.8786], [0.0329, 0.443, 0.872],
  [0.0498, 0.4586, 0.8641], [0.0629, 0.4737, 0.8554], [0.0723, 0.4887, 0.8467], [0.0779, 0.504, 0.8384],
  [0.0793, 0.52, 0.8312], [0.0749, 0.5375, 0.8263], [0.0641, 0.557, 0.824], [0.0488, 0.5772, 0.8228],
  [0.0343, 0.5966, 0.8199], [0.0265, 0.6137, 0.8135], [0.0239, 0.6287, 0.8038], [0.0231, 0.6418, 0.7913],
  [0.0228, 0.6535, 0.7768], [0.0267, 0.6642, 0.7607], [0.0384, 0.6743, 0.7436], [0.059, 0.6838, 0.7254],
  [0.0843, 0.6928, 0.7062], [0.1133, 0.7015, 0.6859], [0.1453, 0.7098, 0.6646], [0.1801, 0.7177, 0.6424],
  [0.2178, 0.725, 0.6193], [0.2586, 0.7317, 0.5954], [0.3022, 0.7376, 0.5712], [0.3482, 0.7424, 0.5473],
  [0.3953, 0.7459, 0.5244], [0.442, 0.7481, 0.5033], [0.4871, 0.7491, 0.484], [0.53, 0.7491, 0.4661],
  [0.5709, 0.7485, 0.4494], [0.6099, 0.7473, 0.4337], [0.6473, 0.7456, 0.4188], [0.6834, 0.7435, 0.4044],
  [0.7184, 0.7411, 0.3905], [0.7525, 0.7384, 0.3768], [0.7858, 0.7356, 0.3633], [0.8185, 0.7327, 0.3498],
  [0.8507, 0.7299, 0.336], [0.8824, 0.7274, 0.3217], [0.9139, 0.7258, 0.3063], [0.945, 0.7261, 0.2886],
  [0.9739, 0.7314, 0.2666], [0.9938, 0.7455, 0.2403], [0.999, 0.7653, 0.2164], [0.9955, 0.7861, 0.1967],
  [0.988, 0.8066, 0.1794], [0.9789, 0.8271, 0.1633], [0.9697, 0.8481, 0.1475], [0.9626, 0.8705, 0.1309],
  [0.9589, 0.8949, 0.1132], [0.9598, 0.9218, 0.0948], [0.9661, 0.9514, 0.0755], [0.9763, 0.9831, 0.0538],
];

function resample(table: ReadonlyArray<readonly [number, number, number]>, n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * (table.length - 1);
    const a = Math.floor(t);
    const b = Math.min(table.length - 1, a + 1);
    const f = t - a;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = table[a][c] * (1 - f) + table[b][c] * f;
  }
  return out;
}

/** 256 x RGB in 0..1 */
export const PARULA_256 = resample(P64, 256);

export function parulaAt(t: number): [number, number, number] {
  const i = Math.round(Math.min(1, Math.max(0, t)) * 255);
  return [PARULA_256[i * 3], PARULA_256[i * 3 + 1], PARULA_256[i * 3 + 2]];
}

export function parulaCss(t: number) {
  const [r, g, b] = parulaAt(t);
  return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;
}

/** CSS gradient through n stops, bottom (0) to top (1) by default. */
export function parulaGradient(direction = "to top", stops = 16) {
  const parts = [];
  for (let i = 0; i < stops; i++) {
    const t = i / (stops - 1);
    parts.push(`${parulaCss(t)} ${(t * 100).toFixed(1)}%`);
  }
  return `linear-gradient(${direction}, ${parts.join(", ")})`;
}
