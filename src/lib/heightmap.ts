export type Heightmap = {
  width: number;
  height: number;
  /** z in [0, 1], row 0 = top of the source image (far edge, -z in three space) */
  z: Float32Array;
  /** 1 where the surface exists */
  mask: Uint8Array;
};

export async function loadHeightmap(url: string): Promise<Heightmap> {
  let buf: ArrayBuffer;
  if (url.startsWith("data:")) {
    // inlined map (static previews): decode without a network request
    const bin = atob(url.slice(url.indexOf(",") + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    buf = bytes.buffer;
  } else {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`height map ${url}: ${res.status}`);
    buf = await res.arrayBuffer();
  }
  const view = new DataView(buf);
  const magic = String.fromCharCode(...new Uint8Array(buf, 0, 4));
  if (magic !== "MHM1") throw new Error("not a MHM1 height map");
  const width = view.getUint32(4, true);
  const height = view.getUint32(8, true);
  const n = width * height;
  const z = new Float32Array(n);
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const v = view.getUint16(12 + i * 2, true);
    mask[i] = v === 0 ? 0 : 1;
    z[i] = v === 0 ? 0 : (v - 1) / 65534;
  }
  return { width, height, z, mask };
}

/** Bilinear sample at u, v in [0, 1] (v = 0 is the top row). Returns -1 outside the mask. */
export function sampleHeight(hm: Heightmap, u: number, v: number) {
  if (u < 0 || u > 1 || v < 0 || v > 1) return -1;
  const x = u * (hm.width - 1);
  const y = v * (hm.height - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(hm.width - 1, x0 + 1);
  const y1 = Math.min(hm.height - 1, y0 + 1);
  const fx = x - x0;
  const fy = y - y0;
  const at = (xx: number, yy: number) => hm.z[yy * hm.width + xx];
  const m = (xx: number, yy: number) => hm.mask[yy * hm.width + xx];
  const nearest = m(fx < 0.5 ? x0 : x1, fy < 0.5 ? y0 : y1);
  if (!nearest) return -1;
  return (
    at(x0, y0) * (1 - fx) * (1 - fy) +
    at(x1, y0) * fx * (1 - fy) +
    at(x0, y1) * (1 - fx) * fy +
    at(x1, y1) * fx * fy
  );
}
