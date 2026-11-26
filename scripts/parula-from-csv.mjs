// Bake MATLAB's exact parula(256) into src/lib/parula.ts.
//   MATLAB:  writematrix(parula(256), "parula256.csv")
//   Shell:   node scripts/parula-from-csv.mjs parula256.csv
import { readFileSync, writeFileSync } from "node:fs";

const rows = readFileSync(process.argv[2], "utf8")
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split(",").map(Number));
if (rows.length !== 256 || rows.some((r) => r.length !== 3 || r.some(Number.isNaN))) {
  console.error("expected 256 rows of r,g,b");
  process.exit(1);
}
const file = "src/lib/parula.ts";
let src = readFileSync(file, "utf8");
const body = rows.map((r) => `  [${r.map((v) => +v.toFixed(6)).join(", ")}],`).join("\n");
src = src.replace(/const P64[\s\S]*?\n\];/, `const P64: ReadonlyArray<readonly [number, number, number]> = [\n${body}\n];`);
src = src.replace("export const PARULA_EXACT = false;", "export const PARULA_EXACT = true;");
src = src.replace(/\/\/ TODO\(parula\)[\s\S]*?screen sizes\.\n/, "// Exact parula(256) exported from MATLAB.\n");
writeFileSync(file, src);
console.log("updated", file);
