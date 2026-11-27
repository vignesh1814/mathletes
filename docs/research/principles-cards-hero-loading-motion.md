# UI/UX principles: cards, hero, loading/intro, motion

Rules extracted from 19 articles (27 Nov 2026). Paraphrased. NN/g skeleton-screens page failed to load.

## Cards
- Fixed width, variable height; whole card is the target; secondary actions below a divider; lists beat cards for comparing (NN/g https://www.nngroup.com/articles/cards-component/).
- Image, heading, short text, one CTA; identical layout across siblings; focus state; no hover-only info (UX Design Institute https://www.uxdesigninstitute.com/blog/card-design-for-ui/).
- Titles ≥20px, body ≥16px; 4px spacing base; define default/hover/active/focus states, focus ≥3:1 (uxdesign.cc https://uxdesign.cc/8-best-practices-for-ui-card-design-898f45bb60cc).
- One card one topic; 8pt grid; subtle depth; empty cards get a sentence + action; skeletons for loading (Simple Thread https://www.simplethread.com/card-components-best-practices/).
- Consistent image style, hi-DPI images, rounded corners, one animated feature per card at most (Eleken https://www.eleken.co/blog-posts/card-ui-examples-and-best-practices-for-product-owners).

## Hero
- Heading, supporting line, CTA, visual and nothing else; one primary CTA; test at four widths (LogRocket https://blog.logrocket.com/ux-design/hero-section-examples-best-practices/).
- Animate one element and keep the rest still; on mobile stack visual and text as separate blocks (Progress https://www.progress.com/blogs/web-design-best-practices-hero-section).
- Imagery that shows the offer, headline 5–7 words, description ≤20 words, verb CTA (Babich https://babich.biz/blog/website-hero-section-6-design-best-practices/).
- Benefit-led headline; text and CTA paint before media; social proof such as a statistic (Prismic https://prismic.io/blog/website-hero-section).
- Short bold headline, expanding subheading, action CTA "Join today" (Elegant Themes https://www.elegantthemes.com/blog/design/how-to-design-a-hero-section).

## Loading and intro animation
- Lightweight CSS/SVG loaders; animated logo suits creative/tech brands; one-off intros may finish; fade or slide away to reveal (Webflow https://webflow.com/blog/loading-animation).
- Splash is a short brand moment; remove loaders as soon as possible (UserGuiding https://userguiding.com/blog/preloader-design-tips-and-inspirations).
- GPU-friendly transforms at 60fps; skeletons placed where content lands (uxdesign.cc https://uxdesign.cc/performance-design-designing-for-the-illusion-of-speed-576110e9e558).
- Skeleton matches final layout; animate if >1s; ARIA busy states (LogRocket https://blog.logrocket.com/ux-design/skeleton-loading-screen-design/).

## Motion
- 100–500ms; 100 for toggles, 200–300 for modals, ~400 for large moves; enter longer than exit; ease-out default; frequent = shorter; respect reduced motion (NN/g https://www.nngroup.com/articles/animation-duration/).
- Motion as feedback and state change; limit simultaneous animations; no gratuitous loops (NN/g https://www.nngroup.com/articles/animation-purpose-ux/).
- Justify >300ms; honour prefers-reduced-motion; ≤3 flashes/second (Fronteers https://www.fronteers.nl/en/blog/2024/12/microanimations).
- Cap animations at 3–5s; motion in under a third of a page; no parallax/bounce (U-M Library https://design-system.lib.umich.edu/visual-elements/motion).
- Ease-out to enter, ease-in to leave, ease-in-out within; stagger lists 20–25ms; one central moving object (uxdesign.cc https://uxdesign.cc/the-ultimate-guide-to-proper-use-of-animation-in-ux-10bd98614fa9).
