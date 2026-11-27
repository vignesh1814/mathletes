// Bundle the landing page into one static HTML file (plus hero assets) for
// sharing a clickable preview without deploying.
//   node scripts/build-preview.mjs [outDir=preview-dist]
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = process.argv[2] ?? "preview-dist";
mkdirSync(path.join(out, "hero"), { recursive: true });

const js = await build({
  entryPoints: ["scripts/preview/entry.tsx"],
  bundle: true,
  minify: process.env.PREVIEW_DEBUG ? false : true,
  write: false,
  format: "iife",
  jsx: "automatic",
  target: "es2020",
  alias: {
    "next/link": "./scripts/preview/link.ts",
    "next/image": "./scripts/preview/image.ts",
    "next/dynamic": "./scripts/preview/dynamic.ts",
    "next/navigation": "./scripts/preview/navigation.ts",
    "next/script": "./scripts/preview/script.ts",
    "@": "./src",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_ASSET_BASE": '"."',
    // the preview always runs the in-browser demo backend
    "process.env.NEXT_PUBLIC_SUPABASE_URL": '""',
    "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""',
    // inline the height map so the preview is a page plus one image
    "process.env.NEXT_PUBLIC_HEIGHTMAP_URL": JSON.stringify(
      "data:application/octet-stream;base64," + readFileSync("public/hero/heightmap.bin").toString("base64"),
    ),
  },
  logLevel: "warning",
});

const cssSrc = readFileSync("src/app/globals.css", "utf8");
const css = await postcss([tailwind({ base: root, optimize: true })]).process(cssSrc, { from: path.join(root, "src/app/globals.css") });

const html = `<title>Mathletes</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Mona+Sans:wdth,wght@75..125,200..900&display=swap">
<style>
:root{--font-mona:"Mona Sans",ui-sans-serif,system-ui,sans-serif;--font-jetbrains:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;color-scheme:dark}
${css.css}
body{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
</style>
<div id="root"></div>
<script>${js.outputFiles[0].text.replace(/<\/script/g, "<\\/script")}</script>
`;
writeFileSync(path.join(out, "index.html"), html);
cpSync("public/hero/poster.webp", path.join(out, "hero/poster.webp"));
console.log(`wrote ${out}/index.html (${(html.length / 1024).toFixed(0)} KB)`);
