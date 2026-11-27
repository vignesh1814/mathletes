// Capture the hero's static fallback image from a running dev server.
//   npm run dev   (in another terminal)
//   node scripts/capture-poster.cjs [url=http://localhost:3000]
// Needs Playwright with Chromium available.
const { chromium } = require("playwright");
const sharp = require("sharp");

(async () => {
  const url = process.argv[2] ?? "http://localhost:3000";
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "figure p { visibility: hidden !important }" });
  await page.waitForSelector("figure canvas");
  await page.waitForTimeout(2500);
  const area = page.locator("figure canvas").first();
  const png = await area.screenshot({ omitBackground: true });
  await sharp(png).webp({ quality: 82 }).toFile("public/hero/poster.webp");
  console.log("wrote public/hero/poster.webp");
  await browser.close();
})();
