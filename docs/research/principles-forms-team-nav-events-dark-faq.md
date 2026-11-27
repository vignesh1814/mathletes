# UI/UX principles: forms, team, navigation, events, dark UI, accordions

Rules extracted from 28 articles (27 Nov 2026). Paraphrased.

## Forms and contact
- One column; labels above fields; never placeholder-as-label (Smashing 2018 https://www.smashingmagazine.com/2018/03/ux-contact-forms-essentials-conversions).
- Five to seven fields at a time; "Optional" word not asterisk; no reset button; verb button labels (Smashing 2017 https://www.smashingmagazine.com/2017/06/designing-efficient-web-forms).
- Validate on blur or at full length; clear error the moment it is fixed; positive check on valid fields; keep an error summary at submit (Baymard https://baymard.com/blog/inline-form-validation).
- Labels above, 48px targets, 16px+ controls (no iOS zoom), focus first invalid on submit, correct input types (web.dev https://web.dev/learn/forms/design-basics).
- One "Full name" field, explain why sensitive data is asked, disable submit after tap (Smashing mobile https://www.smashingmagazine.com/2018/08/best-practices-for-mobile-form-design).
- Accept loose formats, keep entered data after errors, no "oops/wrong" wording (CXL https://cxl.com/blog/form-validation/).

## Team pages and profile cards
- Consistent headshots and one illustration style for missing photos; photo, name, title for everyone (HubSpot https://blog.hubspot.com/marketing/creative-agency-team-pages).
- Category filter past ~20 people; no masonry for directories; reveal socials on hover for long rosters; hover cue that a card is interactive; photo is the largest element (The Plus Addons https://theplusaddons.com/blog/best-team-page-examples/).
- Descriptive roles plus one personal detail; LinkedIn for formal, broader socials for casual; a group photo (Shopify https://www.shopify.com/blog/meet-the-team-page-examples).
- Short intro per member; restrained open transition (UX Planet https://uxplanet.org/awesome-meet-the-team-pages-that-you-absolutely-need-to-see-25a61483629d).
- >10 people: categorise on one page or split; alumni separate (Stanford https://med.stanford.edu/design-everest/people-pages.html).

## Navigation and header
- Sticky bar ≤5–7 items, compact, scroll-padding for anchors, slide-in 300–400ms (Smashing https://www.smashingmagazine.com/2023/05/sticky-menus-ux-guidelines/).
- 48px targets, active-page highlight, "Menu" label on mobile toggle, logo links home (DreamHost https://www.dreamhost.com/blog/navigation-menu-design/).
- Active page marked by colour and weight; mobile header under 20–30% of screen; footer grouped by intent (Lovable https://lovable.dev/guides/website-navigation-best-practices-that-convert).

## Event pages
- Core info above the fold; cohesive RSVP with confirmation; mobile first (Splash https://splashthat.com/blog/event-landing-page-design-best-practices).
- 50/50 card for one featured event; list for upcoming; filters by type (Harvard https://designsystem.harvardsites.harvard.edu/design-effective-event-landing-pages).
- Why attend, who should attend, one CTA, other upcoming events (Liquid Web https://www.liquidweb.com/blog/tips/anatomy-of-an-awesome-event-page/).
- Name, date/time, venue, link at a glance; icons + short bullets (TicketFairy https://www.ticketfairy.com/blog/the-essentials-of-creating-a-stunning-event-page).
- Brief titles, key info in first sentences, full address for map apps, 4:3 images (CDC https://www.cdc.gov/wcms/4.0/cdc-wp/special-purpose/event-calendar.html).

## Dark UI
- Layered surfaces for hierarchy; desaturated accents; no auto-invert (LogRocket https://blog.logrocket.com/ux-design/dark-mode-ui-design-best-practices-and-examples/).
- No pure black; 4.5:1 body text; 3–4 elevation levels, lighter = higher; 2–3 accents (Toptal https://www.toptal.com/designers/ui/dark-ui-design).
- Desaturated error colour; ~12% overlay for hover/pressed; elevation by lighter layers not shadows (Uxcel https://uxcel.com/blog/12-principles-of-dark-mode-design-627).
- Dimmed white text, text emphasis tiers (87/60/38%), dim bright images (Netguru https://www.netguru.com/blog/tips-dark-mode-ui).

## Accordions and FAQ
- Caret icon; whole header clickable; allow several open; never hide crucial info (NN/g https://www.nngroup.com/articles/accordions-on-desktop/).
- Icon at the end; >44px tap rows; aria-expanded/controls; short animation (LogRocket https://blog.logrocket.com/ux-design/accordion-ui-design/).
- Only non-critical info inside; default closed (Balsamiq https://balsamiq.com/learn/accordions/).
- Down caret to expand, up to collapse; don't auto-close others (Coyle https://coyleandrew.medium.com/design-better-accordions-c67ae38e6713).
- ≤10 questions; brief answers; question text must match answer (Towson https://www.towson.edu/web-guidelines-resources/content-standards-best-practices/writing/frequently-asked-questions.html).
