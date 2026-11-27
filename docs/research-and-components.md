# Mathletes: research, references and component inventory

Companion to [ui-spec.md](ui-spec.md). Written 27 Nov 2026 for Vi's polish round.
Raw article notes: [principles-cards-hero-loading-motion.md](research/principles-cards-hero-loading-motion.md), [principles-forms-team-nav-events-dark-faq.md](research/principles-forms-team-nav-events-dark-faq.md).

## 1. What we read

47 articles, at least 5 per component type. NN/g, Smashing, Baymard, web.dev, LogRocket, uxdesign.cc, UX Planet, CXL, Toptal, Uxcel, Fronteers, U-M Library and Harvard design systems, Stanford Medicine and others. The rules we adopted are below; full notes with links are in `research/`.

| Area | Rules we follow |
|---|---|
| Hero | One primary CTA plus one secondary. Headline in 5–7 words. Animate one element (the figure) and keep the copy still. On phones, the visual and the text stack as separate blocks. |
| Intro / loader | A short brand moment, under 3 s. Transform-only motion at 60 fps. Skippable. Never shown under reduced motion. Shown once per session. |
| Motion | 100–500 ms. Ease-out to enter, ease-in to leave, ease-in-out within the page. Entering takes longer than exiting. Stagger lists 20–35 ms. One focal motion at a time. No parallax on inner pages. |
| Cards | The whole card is the target. One topic per card. Defined states: hover, focus, active. No information that only appears on hover. Empty cards get a sentence and an action. |
| Team | Photo, name, role for everyone. One consistent portrait style, generated when there is no photo. Group by team. Filter beyond about 20 people. Alumni separate. LinkedIn plus relevant dev profiles. |
| Forms | One column. Labels above the field. Validate on blur and clear the moment the field is fixed. Positive check marks. Verb button labels. Focus the first error on submit. 16 px inputs. Say why the data is needed. |
| Navigation | At most 7 items. Active state shown by colour and weight. Mobile toggle labelled "Menu". 48 px targets. Sticky and compact. |
| Events | Name, date, time and venue at a glance. RSVP inline with a confirmation. Filters by type. Full address for map apps. |
| Dark UI | Never pure black. Layered surfaces for elevation instead of shadows. Desaturated accent. Contrast 4.5:1 or better. Dim large images. |
| FAQ | 10 questions or fewer. Whole row clickable. Caret at the end. Several can be open at once. Nothing crucial hidden inside. |

## 2. Reference sites (what we take from each)

**Product and dev tools (polish, type, motion restraint)**
- linear.app: app shell, sidebar, quiet tables, keyboard-first feel. Used for the member app.
- vercel.com: hairline borders, mono for numbers, grid discipline.
- raycast.com: card spotlight borders, dark surface layering.
- resend.com: minimal forms, typographic hero.
- stripe.com: section rhythm, data-dense yet calm.
- cal.com and clerk.com: auth and onboarding flows, sign-in card layout.
- supabase.com launch weeks: event and ticket presentation, dark theme.
- railway.com and neon.tech: dashboard empty states.
- mintlify.com: docs layout, TOC, reading progress (Learn).
- liveblocks.io: product cards with live previews.

**Design-led sites (intro, motion craft)**
- rauno.me and family.co: micro-interactions, sliding highlight pills.
- arc.net: playful but disciplined brand motion.
- framer.com: page transitions, hero choreography.
- read.cv: profile cards and people pages.
- figma.com/config and githubuniverse.com: event pages, speaker grids.

**Student and community clubs (our peers)**
- gdgcvnrvjiet.org: intro logo animation that hands over to the layout (our intro is our own version of the idea).
- turinghut.org/team: roster structure (faculty, founders, student coordinators by role, year switcher).
- edu.ieee.org/in-vnrvjiet/contact-us: contact layout (mail, map, form).
- hackclub.com, mlh.io: community energy, event listings.
- Stanford ACM, Berkeley clubs: member directories, alumni sections.

**Component sources (patterns we rebuild ourselves, no copied code)**
- 21st.dev, Aceternity UI, Magic UI, motion-primitives, React Bits, Cult UI, Origin UI, shadcn/ui, Animata.

## 3. Component inventory and how each is built

| Component | Where | Pattern and source of the idea | How we build it |
|---|---|---|---|
| Intro loader | first visit, any page | GDG VNRVJIET logo hand-off; Webflow and UserGuiding loader guidance | `components/intro/Intro.tsx`. The four parula tiles spring in from the corners, the wordmark rises letter by letter, then a FLIP glides the whole lockup into the header logo while the page fades up. A gate in `<head>` sets `html[data-intro]` before paint, so there is no flash or hydration mismatch. Once per tab, skipped on any input, off under reduced motion, CSS failsafe at 6 s. |
| Landing figure | `/` right half | MATLAB `logo.m`, Aceternity-style 3D hero | R3F surface with Phong lights matching the MATLAB logo. Hover morphs it into a parula surf plot with a datatip. Scroll scrubs `view(3)` to `view(2)` into the contour band. |
| Site header | all | Linear and Vercel nav; Family pill | Sticky, solid background. PillNav with a sliding `layoutId` highlight. Join, or Dashboard when signed in. Parula hairline. |
| PillNav (tabs, filters) | header, team, projects, events, app | Rauno, Family | One component with link and tab modes and roving highlight. |
| Spotlight card | projects, events, team, forms | Raycast, Magic UI "magic card" | A 1 px border with a radial gradient that follows the cursor, using CSS variables set on pointer move. |
| Profile card | `/team`, app preview | Turing Hut, read.cv, HubSpot team-page rules | 4:5 portrait (consented photo, or a generated parula field with initials). Name, role in accent, branch and year, icon links that are always visible. Hover zooms the portrait and draws a parula underline. |
| Feature profile | ambassador, faculty | Stripe customer cards | Wide card: portrait on the left, bio and links on the right. |
| Team roster | `/team` | Turing Hut | Year switcher, role filter, groups per team with counts, layout animation on filter, then an alumni section. |
| Project card and browser | `/projects` | Linear changelog, Vercel templates | Cover figure, result sentence, author and toolbox. Filter pills, search, layout animation, alternating 7/5 rows. |
| Event row and RSVP | `/`, `/events`, app | Luma, Supabase launch week | 52 px date block, type tag. RSVP toggles in place with optimistic count and toast; signed-out visitors go to sign in. |
| Contact page | `/contact` | IEEE VNRVJIET layout, Resend forms | Mail tile with copy, map card (drawn stand-in that loads the live Google map on demand, tinted dark), "To: core team" composer header, topic chips with sliding pill, inline validation, character count, animated sent state. |
| Forms (Join, Contact, Profile, Submit) | many | Baymard, Smashing, web.dev | Field component, labels above, blur validation, focus the first error, 16 px inputs, toasts. |
| Toast | global | Sonner-style | Bottom right, spring in, 4 s, `toast()` callable from anywhere. |
| Member app shell | `/app/*` | Linear, Cal.com | Sidebar with counts, Overview tiles, quiet tables with tabular numbers, status tags, skeleton loading, empty states. |
| Markdown renderer | submissions | GitHub | A safe subset rendered to React elements, so no HTML injection. |
| Reading progress and TOC | `/learn` | Mintlify | 2 px accent bar, sticky TOC. |
| FAQ accordion | join, contact | NN/g accordion research | Whole row clickable, plus/caret at the end, several open at once. |
| Stats | `/` | Vercel, Stripe | Bordered tiles that count up once in view. |
| Contour band | `/` | MATLAB `contour` | A canvas rendered once to an image (one composited WebGL layer on the page). |

## 4. Functionality status

| Feature | State |
|---|---|
| Join form → join requests → approval | Works (demo backend in the browser; Supabase tables and RLS written) |
| Contact form → inbox → replied or archived | Works |
| Sign in (email link) | Demo signs in instantly. Supabase sends a magic link. |
| Profile with public consent → team page | Works |
| Project and article submission → review → published on Projects and Learn | Works |
| RSVP with counts | Works |
| Roles (member, core, alumni, admin) | Works. Admin-only role changes go through a security-definer function. |
| Keep-alive for free Supabase | `/api/keepalive` plus a daily Vercel cron |

Waiting on: a Supabase project (URL and anon key), club email and socials, faculty coordinator, college email domain.
