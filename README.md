# Mathletes

Website for Mathletes, the MATLAB Student Ambassador club at VNRVJIET.

Next.js (App Router) + TypeScript + Tailwind. The landing hero is a React Three Fiber surface plot.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck && npm run lint
```

## Hero surface

The hero draws a height map (`public/hero/heightmap.bin`) as a `surf`-style plot: displacement in the vertex
shader, `parula` colour lookup in the fragment shader, mesh lines, axes box, colorbar and datatips.

| Step | Command |
| --- | --- |
| Placeholder (L-shaped membrane, the MathWorks logo surface) | `npm run heightmap:membrane` |
| Club logo (SVG/PNG) to height map | `npm run heightmap:logo -- path/to/logo.svg` |
| Refresh the static fallback image (dev server running) | `npm run hero:poster` |
| Exact MATLAB colormap | in MATLAB `writematrix(parula(256),"parula256.csv")`, then `node scripts/parula-from-csv.mjs parula256.csv` |

`logo-to-heightmap` options: `--channel alpha|luma`, `--invert`, `--bevel`, `--blur`, `--floor`, `--size`.
After swapping the logo, update `CAPTION` in `src/components/hero/HeroFigure.tsx`.

Fallbacks: the poster image shows while three.js loads and when WebGL2 is missing; phones and low-power
devices get half the mesh resolution and auto-rotation instead of drag; `prefers-reduced-motion` stops the idle
motion and ripples.

## Static preview

`node scripts/build-preview.mjs preview-dist` bundles the landing page into one HTML file for sharing.
