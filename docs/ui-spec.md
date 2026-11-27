# Mathletes UI spec v2: MATLAB landing, modern product layer

Visual reference with live specimens: https://claude.ai/artifact/G3w3tKPnpi3Rr7BxgXPWHE (HTML at /mnt/project-files/design/mathletes-design-direction.html; read it for exact CSS, classes `.mbtn .mnav .spot .pc2 .ev .mem .mfield .mstats .mhead`).
Vi's decision (27 Nov 2026): only the landing page is MATLAB-like. Every other page and component is a normal, polished modern design (Linear, Vercel, Raycast, Resend, Stripe level).

## Two layers
- Landing layer: `/` hero and the first screen and a half. Keep src/components/hero as is (logo surface morphing into parula surf). Axes frame, tick labels, colorbar, Fig. caption, datatip on hover. Add: GSAP ScrollTrigger + Lenis scrub camera from view(3) to view(2) as the hero scrolls out, ending in a contour band that hands over to the product layer. Reduced motion: no scrub.
- Product layer: everything else on `/` below the band, plus /about /team /projects /events /learn /join /contact /privacy and the member app/admin.

## Fonts (src/app/layout.tsx)
- Mona Sans (next/font/google, variable, axes wdth 75–125 + wght) replaces Schibsted Grotesk. `--font-sans`.
- JetBrains Mono (400/500) replaces IBM Plex Mono. Only for dates/times, code, landing tick labels. No uppercase mono labels on inner pages.
- STIX Two Text italic, articles/learn layout only, for inline maths.

## Tokens (src/app/globals.css)
Neutrals: bg #0B0C10, surface #11131A (cards), surface-2 #181B24 (hover, inputs, secondary button), border #232734, border-strong #323746 (#2A2F3D on inputs), fg #E8EAF0, fg-2 #C3C8D3 (body), muted #8C93A3.
Accent: #3A9BE0 (links, active, focus ring, eyebrows), press #2C7FC0, soft rgba(58,155,224,.16).
Tags (MATLAB colour order, dot + neutral pill): blue #3A9BE0, orange #EC7A45, yellow #EDB120, purple #B46BC6, green #77AC30 (also success), cyan #4DBEEE, red #E5536B (also error).
Parula: keep existing tokens + src/lib/parula.ts for the landing figure, generated avatars, and a 2px parula brand stripe on the header bottom edge and footer. Nowhere else.
Radius: card 12px, inner image 8px, button/input 8px, tags/nav pill 999px.
Depth: 1px borders; cards get inset 0 1px 0 rgba(255,255,255,.04). No shadows, glass, blur or glows.
Layout: 12 cols, content max 1200px, gutter 16px phone / 32px desktop; sections 96px apart desktop, 64px phone; card padding 20–24px.
Motion: ease-out cubic-bezier(.22,1,.36,1); ease-inout cubic-bezier(.65,0,.35,1); 150 hover, 250 state, 400 page transition.

## Type scale
| token | spec |
|---|---|
| hero (landing only) | Mona 820, wdth 125, clamp(56px,7.4vw,112px), lh .86, ls -0.045em |
| page-title | Mona 650, wdth 100, clamp(36px,5vw,60px), lh 1.02, ls -0.035em |
| h2 | Mona 600, 28–36px, lh 1.1, ls -0.025em |
| h3 | Mona 600, 18–20px, lh 1.3, ls -0.01em |
| body | Mona 400, 16–17px, lh 1.6, max 66ch, colour fg-2 |
| small/meta | Mona 500, 13–14px, muted; dates in JetBrains Mono 12–13px |
| eyebrow | Mona 600, 13px, accent colour, sentence case |

## Components
- Button primary: bg fg, text bg, 500 14px, padding 11px 16px, radius 8, arrow "→" nudges 3px on hover, active scale .98. Secondary: surface-2, border #2A2F3D, hover border #41475A. Small: 8px 12px, 13px. Text link: accent, arrow nudge. One primary per view.
- Nav/tabs/filter bars: rounded-full container (border, bg #0E1016, padding 4), items 500 13.5px muted → fg; a #1E222D pill slides under the hovered item and returns to the active one (Motion layoutId, 250ms ease-inout). SiteHeader uses this; Join is a primary small button.
- Spotlight card wrapper (used by project, event, member cards): 1px border via padding, radial-gradient(220px circle at cursor, accent 85%, transparent 65%) shown on hover. Inner bg surface, radius 11.
- Project card: cover (project figure/screenshot, 160px, radius 8, inset 6px), optional "Featured" pill, title h3 17px, one result sentence (14px muted), footer with 24px round avatar + name/branch/year and toolbox tag.
- Stats: three bordered tiles (radius 12), number Mona 650 ~38px tabular, label 13px muted; count up once in view.
- Section header (PageHeader/Section): eyebrow (accent) + h2/page-title + one-line lede, left aligned. Soft reveal: fade + 12px rise once, via Motion InView. That is the only scroll effect on inner pages.
- Event row: 52px date block (surface-2, month accent caps 11px, day 20px), title + "Sat · 10:00 to 13:00 · room", type tag, small secondary RSVP. Tag hidden < 560px.
- Member card: 56px round photo (consent) or generated parula avatar from name hash; name h3, role in accent, branch/year muted.
- Input: label 500 13.5px fg; field surface-2, border #2A2F3D, radius 8, 10px 12px; focus border accent + 3px ring rgba(58,155,224,.25); help 12.5px muted; error border/help #E5536B with fix-it wording.
- Code block: radius 10, header with filename + Copy; Shiki MATLAB; keywords #3A9BE0, comments #77AC30, strings #B46BC6, numbers #EDB120.
- Toast: bottom-right, radius 10, surface-2, spring cubic-bezier(.2,1.4,.4,1), 4s.
- SampleBadge: small round tag. Empty: dashed border card with one sentence + action.
- Page transitions: View Transitions API, 400ms fade + 8px rise.

## Pages
- `/` landing layer hero + contour band, then stats row, featured project 7/5 with two stacked, next 3 event rows, join band.
- `/team` ambassador + faculty coordinator large (6/6), leads 4/4/4, filter pill (all/core/members/alumni), member grid 3-up small cards. Year switcher tabs.
- `/projects` title + Submit button, toolbox filter pills + search, alternating 7/5 and 5/7 rows, layout animation on filter. `/projects/[slug]`: header, full-width cover, 8/4 body + sticky facts sidebar, more projects.
- `/events` tabs upcoming / past / puzzles; rows; recaps photo-led 8/4.
- `/learn` and articles: docs-style, 2px accent reading progress bar at top, toc / 66ch body / spacer, STIX maths.
- `/join` `/contact`: 5/7 split with form in a card, FAQ accordion, DPDP consent line, toast + next steps on success.
- `/app` member dashboard and admin: Linear-style shell, sidebar nav, quiet tables with tabular nums, status tags, toast on every save.

## Banned
Gradient blobs, glassmorphism, emoji icons, uniform 3-col card grids, Inter, gradient text, drop shadows/glows, border beams, meteors, "unleash/elevate" copy, stock photos, uppercase mono labels on inner pages.

Research, reference sites and the component inventory: [research-and-components.md](research-and-components.md)
