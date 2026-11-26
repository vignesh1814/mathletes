// Shared writer for hero height maps.
// Format (little endian):
//   bytes 0-3   magic "MHM1"
//   bytes 4-7   width  (uint32)
//   bytes 8-11  height (uint32)
//   then width*height uint16 samples, row-major, row 0 = top of the image.
//   0 means "no surface here" (masked out), 1..65535 maps to z in [0, 1].
import { writeFileSync } from "node:fs";

export function writeHeightmap(path, width, height, values, mask) {
  const buf = Buffer.alloc(12 + width * height * 2);
  buf.write("MHM1", 0, "ascii");
  buf.writeUInt32LE(width, 4);
  buf.writeUInt32LE(height, 8);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    if (mask && !mask[i]) continue;
    min = Math.min(min, values[i]);
    max = Math.max(max, values[i]);
  }
  const span = max - min || 1;
  for (let i = 0; i < values.length; i++) {
    const masked = mask && !mask[i];
    const v = masked ? 0 : 1 + Math.round(((values[i] - min) / span) * 65534);
    buf.writeUInt16LE(v, 12 + i * 2);
  }
  writeFileSync(path, buf);
  return { min, max };
}
