# Mathletes website

Website for Mathletes, the MATLAB Student Ambassador club at VNRVJIET (Hyderabad). It has a public site and a member platform with admin.

## Rules (from Vi, the owner)

- Never add AI, Claude, tool or co-author attribution anywhere: commits, PRs, code comments or site copy. No `Co-Authored-By` lines.
- Commit regularly with plain messages.
- Ask before creating or pushing to a GitHub repo, and before deploying.
- Only the landing page hero is MATLAB-styled (the logo surface, figure window chrome, parula). Every other page is a clean modern site.
- Keep copy short. Lead with photos, big type and space. One idea per section. Vi rejected an earlier version for having too much text.
- Placeholder content is fine, but never label it "sample" on the site.
- The backend is Supabase, with a keep-alive ping.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
```

With no Supabase keys, the member platform runs on a demo backend in localStorage. Sign in from /app and pick a role. To use Supabase, copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and run `supabase/migrations/0001_member_platform.sql`.

## Stack

- Next.js 16 (App Router) with React 19, TypeScript and Tailwind v4.
- Motion 12. Hero 3D uses three, React Three Fiber and drei.
- Fonts: Mona Sans and JetBrains Mono.

## Where things are

- `src/content/site.ts`: all club content (team, projects, events, resources, puzzles, college facts). Facts taken from the web carry a `source` URL.
- `src/content/photos.ts`: stand-in stock photos (Unsplash). Swap them for real club photos before launch and keep the keys. `projectPhotos` holds one real-world photo per project; a project's own `cover` figure wins over it.
- `src/lib/avatar.ts`: illustrated avatars (DiceBear Notionists, CC0) seeded by name, used wherever a member has no photo (`Avatar`, team cards).
- `public/brand/mark.png` and `src/app/icon.png`: the club mark, cut from the hero render (the MathWorks logo surface). The header, footer, favicon and intro all use it.
- `src/app/*`: the pages. The member app is under `src/app/app/*` and `src/components/app/*`.
- `src/components/hero/*`: the landing figure.
  - The L-shaped membrane is the MathWorks logo surface: 40*membrane(1,25), drawn by `SurfaceScene.tsx` from `public/hero/heightmap.bin`.
  - Hover shows MATLAB-style datatips that snap to vertices. Click pins one.
  - `AxesToolbar.tsx` is MATLAB's axes toolbar: export PNG, data tips (several pins), rotate, pan, zoom in/out (click or wheel, only while the tool is on) and restore view. Esc leaves a tool.
  - Scrolling flattens the surface to a contour map.
  - `npm run hero:poster` regenerates `public/hero/poster.webp`. If the poster changes, re-cut `public/brand/mark.png` and update `POSTER_LOGO` and `MARK_OUTLINE` in `src/components/hero/assets.ts`.
- `src/components/intro/Intro.tsx`: the first-visit intro, modelled on the GDGC VNRVJIET loader.
  - The mark's outline is traced in parula, the rendered surface fills in, "Mathletes" slides in beside it and the lockup pops.
  - Then the mark glides (FLIP) into the header logo and the word onto the hero headline (`data-hero-title`). Off the home page the word fades.
  - It runs once per tab session, never under reduced motion, and any input skips it.
- `src/lib/backend/*`: the `Backend` interface, with `supabase.ts` and `demo.ts` implementations, and the `useMe()` hook.
- `src/app/globals.css`: design tokens and the type scale (`t-hero`, `t-page`, `t-display`, `t-h2`, `t-lede`, `t-body`, `t-eyebrow`).
- `docs/`: UI spec, design research, reference sites and the component plan.
- `scripts/build-preview.mjs`: a static single-file preview with hash routes, used for sharing.

## Conventions

- React compiler ESLint rules are on:
  - no setState directly inside an effect;
  - refs are named `fooRef`;
  - no components created during render.
- Enter animations are CSS (`.reveal`, `.page-enter`), so reduced motion never causes hydration mismatches.
- Grids that hold cards use `grid-cols-[minmax(0,1fr)]` and `min-w-0` so nothing overflows on phones.

## Still waiting on Vi

- Real logo, photos and team list.
- Faculty coordinator.
- Club email and socials.
- College email domain (used to check join requests).
- Supabase project keys.
- Whether to create a GitHub repo, and where to deploy (Vercel planned).

## Ideas Vi liked

- The weekly puzzles on the events page.
- Possible future variants:
  - a light-mode site;
  - a site where everything is a signal simulation;
  - a site built entirely from MATLAB UI.
