# RONIT — Concept D · Digital Craftsmanship
## Developer handoff (final) · Next.js · TypeScript · Tailwind CSS v4 · GSAP

**Status:** design approved 30 Nov 2026. **Do not redesign.** Build exactly what `prototype/index.html` shows.
**Goal of the site:** win freelance clients (MSMEs, startups, premium brands). Every section leads to "Start a Project".
**Design canvas (source of the approval):** https://claude.ai/artifact/1MLiHwoodFXPHoBGevLsHB → page "D — Final".

---

## 0. Quick start (2 minutes)

1. Unzip the folder anywhere.
2. Open **`prototype/index.html`** in Chrome, Edge, Safari or Firefox (double-click works; no server, no build, no internet).
3. Scroll through it. This page *is* the reference: same markup, same CSS, every interaction working.
4. To try the production version: `cd nextjs-reference && npm install && npm run dev` → http://localhost:3000.

If a browser blocks something on `file://`, run a tiny local server instead:
`cd prototype && python3 -m http.server 8080` → http://localhost:8080.

**Source-of-truth order:** `prototype/` (markup + CSS + behaviour) → `docs/*.md` (written specs) → `visual-reference/`
(screenshots) → `nextjs-reference/` (a verified port). If two disagree, the prototype wins.

---

## 1. What is in this folder

| Path | What it is |
|---|---|
| `prototype/index.html` | **Complete interactive prototype.** Static HTML, plain scripts, self-hosted fonts. Works offline. |
| `prototype/css/concept-d.css` | Main stylesheet: tokens (`:root`), base, every section, tablet and mobile media queries, keyframes, reduced motion. The old Selected Work rules in it (`.proj*`, `.pair`, `.stage*`, `.pv--*`, `.toggle`, `.oe*`, `.shot*`, `.paws*`, `.tag`, `.marquee`) are **superseded and unused** — do not port them. `.browser__dots` and `.ph` are still used. |
| `prototype/css/concept-d-work.css` | Selected Work: sticky stack, card layout, brand colours per card, counter, mobile rules, fallbacks. Loads after `concept-d.css`. |
| `prototype/css/fonts.css` + `prototype/fonts/` | Self-hosted Space Grotesk (variable), Manrope (variable), IBM Plex Mono 400/500 (Fontsource woff2) + OFL licences. |
| `prototype/js/*.js` | All behaviour, one file per interaction (see §5). No dependencies. Load order: util → ribbon → particles → project-stack → services → nav → lab → form → main. |
| `prototype/assets/work/*.webp` | **Real screenshots** of the four live client sites, captured 30 Nov 2026 (see §7). |
| `nextjs-reference/` | Runnable Next.js 16 + TypeScript + Tailwind v4 + GSAP port of the whole page. Type-checked, built and compared against the prototype (§9). |
| `design/tokens.json` | All design tokens + project-card colours + stack sizes + motion constants. |
| `design/tailwind-theme.css` | The tokens as a Tailwind v4 `@theme` block. |
| `docs/responsive-spec.md` | Desktop / tablet / mobile behaviour of every section, with measured page heights. |
| `docs/component-spec.md` | Every component: markup, props, states, sizes. |
| `docs/motion-spec.md` | Every animation: trigger, property, values, duration, easing, delay, reduced-motion fallback. |
| `specs/*.html` / `*.png` | The approved token, motion and component boards (open the HTML in a browser). |
| `visual-reference/*.jpg` | Full-page renders at 1440 / 768 / 390 and screenshots of key interaction states. |
| `canvas-source/*.dc.html` | Original design-canvas files (only render inside the canvas; kept for traceability). |
| `AGENTS.md` | Short build rules for Codex / coding agents. |

---

## 2. Stack and versions

Latest stable versions on npm when this handoff was prepared (checked 30 Nov 2026, publish dates from the npm registry).
The reference app pins these exact versions and builds cleanly with them.

| Package | Version | Published |
|---|---|---|
| `next` | 16.4.6 | 9 Nov 2026 |
| `react`, `react-dom` | 19.3.1 | 14 Oct 2026 |
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | 6 Nov 2026 |
| `gsap` (includes ScrollTrigger) | 3.15.1 | 4 Nov 2026 |
| `@gsap/react` (`useGSAP`) | 2.1.2 | 15 Jan 2025 |
| `typescript` | 5.9.3 (used for the check; TypeScript 7.0.2 is newer, not tested here) | — |

- **Rendering:** App Router, static output. Only the interactive pieces are client components.
- **Fonts:** `next/font/google` (Space Grotesk variable, Manrope variable, IBM Plex Mono 400 + 500), `display: 'swap'`,
  exposed as `--font-space-grotesk`, `--font-manrope`, `--font-ibm-plex-mono` (see `app/layout.tsx`).
- **Styling:** Tailwind v4 CSS-first config. The approved CSS is imported **unchanged** into `@layer components`, and the tokens
  are exposed through `@theme` (see `app/globals.css`). Utilities can be used for new work; do not restyle approved parts.
- **Images:** `next/image` with `fill` + `sizes` for the project screenshots.
- **Motion:** CSS for load, hover and scroll-driven reveals; GSAP ScrollTrigger only for the project stack; Canvas 2D for the
  ribbon, particles and service curves.

---

## 3. The Next.js reference (`nextjs-reference/`)

```
nextjs-reference/
  app/layout.tsx            fonts (next/font), <html lang="en">, metadata, .d wrapper, MotionProvider
  app/page.tsx              skip link, SiteNav, sections in order, footer
  app/globals.css           Tailwind import + approved CSS in @layer components + @theme tokens + font mapping
  components/SiteNav.tsx                    nav + mobile menu (client)
  components/hero/Hero.tsx                  hero markup (server)
  components/hero/HeroSculptureLazy.tsx     next/dynamic, ssr:false (client)
  components/hero/HeroSculpture.tsx         ribbon canvas + Pause button (client)
  components/work/SelectedWork.tsx          section (server)
  components/work/ProjectStack.tsx          GSAP ScrollTrigger stack (client)
  components/work/ProjectCard.tsx           one card, works without JS (server)
  components/services/ServicesExplorer.tsx  rows + tools + connection canvas (client)
  components/lab/GeometryLab.tsx            experiment 01 (client)
  components/lab/KineticType.tsx            experiment 02 (client)
  components/contact/ContactForm.tsx        validation, not connected (client)
  components/sections/StaticSections.tsx    About, Playground wrapper, Process, Contact, Footer (server)
  components/ui/MagneticLink.tsx, IstClock.tsx
  content/projects.ts, content/services.ts  all project and service copy (single source of truth)
  lib/ribbon.ts, lib/particles.ts, lib/canvas.ts   renderers (typed ports — maths identical to the prototype)
  lib/motion.tsx            useReducedMotion, MotionProvider (pause state), useAnimationLoop
  lib/useMagnetic.ts
  scripts/copy-assets.mjs   copies prototype CSS → app/styles and screenshots → public/work (runs before dev/build)
```

Commands: `npm install`, `npm run dev`, `npm run build`, `npm start`, `npm run typecheck`.

To move it into a real repo: copy the folders, copy `prototype/css/concept-d*.css` into `app/styles/` and
`prototype/assets/work/` into `public/work/` once, then delete `scripts/copy-assets.mjs` and its `predev`/`prebuild` hooks.

**Font gotcha (already handled):** `next/font` renames families (e.g. `__Space_Grotesk_1a2b3c`). Canvas text cannot read CSS
variables, so `KineticType` reads the resolved `--font-display` stack with `getComputedStyle` and passes it to the particle
renderer. Do the same for any future canvas text.

---

## 4. Page order and section rhythm

Nav → Hero (`#top`, dark) → Selected Work (`#work`, dark with brand-coloured cards) → About (`#about`, ivory) → Services
(`#services`, dark) → Playground (`#lab`, raised dark #222420) → Process (ivory) → Contact (`#contact`, lime) → Footer (dark).

Breakpoints: **desktop ≥ 1100px, tablet 700–1099px, mobile ≤ 699px**; content max width 1440px; page margin
`clamp(20px, 5.6vw, 80px)`. Full per-section table: `docs/responsive-spec.md`.

---

## 5. How each interaction works

Each block lists: **how it works · dependencies · responsive behaviour · timings · reduced-motion fallback · files.**

### 5.1 Ribbon sculpture (hero)
- **How it works.** A ribbon is swept along a (p,q) torus knot: centre line
  `c(φ) = [(2+cos qφ)·cos pφ, (2+cos qφ)·sin pφ, −sin qφ]`. For each of N samples the code builds a frame (tangent from a
  central difference, normal from the second difference, binormal = T × N), then spreads S strands across the ribbon in the
  direction `d = cos α·N + sin α·B`, with `α = twist·φ/2 + 0.3·t`. An odd twist gives a Möbius join (strand k joins strand
  S−1−k at the seam). Width breathes ±12%. Points are rotated, given perspective `12/(12−z)`, and drawn as thin strokes:
  back strands 9%, inner 26%, edges 62% ivory; every 3rd sample gets a rung; every 20th a small square node.
  - **Pointer:** the tilt eases toward the pointer (5% per frame); points within 20% of min(w,h) of the pointer are pushed
    away (heat² × 34px) and turn lime.
  - **Scan line:** a horizontal line sweeps at `y = cy + sin(0.5t)·0.32h`; rungs it crosses light up lime.
  - **Text knock-out:** every element in the hero with `data-knock` (identity block, figure note, the three headline lines)
    is measured each frame; ribbon segments behind them drop to 5% opacity, so the headline always stays readable.
- **Dependencies.** None (Canvas 2D). React: `HeroSculpture` + `useAnimationLoop` + `MotionProvider`.
- **Responsive.** Desktop: square `min(51vw, 720px)` top-right. Tablet: 76vw, partly off the right edge. Mobile: 122vw at
  72% opacity behind the headline, 3 strands × 150 samples instead of 4 × 240.
- **Timings.** Spin 0.0024 rad/frame; twist travel 0.3 rad/s; scan sweep ≈ 12.6s; tilt easing 5%/frame; DPR capped at 2;
  skipped when off-screen or the tab is hidden.
- **Reduced motion.** Starts **paused**: a still frame, no spin, no scan line. The pointer still tilts and pushes it.
  "Resume motion" opts in. The Pause button works for everyone (WCAG 2.2.2).
- **Files.** `prototype/js/ribbon.js`, `main.js` · `nextjs-reference/lib/ribbon.ts`, `components/hero/HeroSculpture.tsx`.
  Load it after hydration (`HeroSculptureLazy`) so the headline (LCP) never waits for it.

### 5.2 Selected Work — scroll-driven sticky stacking cards
- **How it works.** The five cards are `li.stack__slot` elements in one `<ol>`, each `position: sticky` with
  `top: clamp(84px, 9vh, 120px) + 14px × index`. Because they are siblings, each new card scrolls up over the one before and
  sticks 14px lower, leaving a layered edge. `margin-bottom: clamp(96px, 20vh, 220px)` is the scroll distance between cards.
  When the list ends, the whole stack releases and the page carries on. **No pinning, no scroll hijacking, works without JS.**
  - **Depth (JS):** while card n+1 travels from the bottom of the viewport to its sticky top, card n scales 1 → 0.95
    (origin top centre) and its shade layer goes 0 → 0.42 black. Deeper cards lose another 1.6% scale and gain 8% shade each
    (shade capped at 0.6). Scrubbed 1:1 with scroll, so it reverses naturally.
  - **Counter (≥1100px):** sticky rail in the right margin. Number = last card more than half way in; lime fill
    `scaleY((1 + Σprogress)/5)`.
  - **Keyboard:** when focus enters a card that later cards cover, the page scrolls so that card is the top of the stack.
  - **Screenshot hover-scroll:** hovering or focusing a card slides its tall desktop capture from top to bottom over 7s.
- **Dependencies.** CSS sticky; GSAP 3 + ScrollTrigger + `@gsap/react` (`useGSAP`, `gsap.matchMedia`). Prototype uses the
  same maths in plain JS.
- **Responsive.** Desktop: 4/12 text + 8/12 media, card `clamp(540px, 80vh, 800px)` tall. Tablet: single-column card, same
  sticky behaviour, no counter. Mobile: content-height cards; sticky (top 72px, 8px edge, scale 0.97, shade 0.32) **only if
  every card fits** under its top (`.is-mstick`) — otherwise a normal list with 20px gaps. Short desktop windows (≤ 620px
  tall, or a card taller than the window → `.is-flat`) also become a list.
- **Timings.** Scrub (no duration). Screenshot scroll 7s `cubic-bezier(.45,0,.55,1)`. Hint fade 0.4s.
- **Reduced motion.** Plain list (32px gaps): no sticky, no scale, no shade, no counter; screenshot jumps instead of sliding.
- **Files.** `prototype/js/project-stack.js`, `css/concept-d-work.css` · `components/work/ProjectStack.tsx`,
  `ProjectCard.tsx`, `SelectedWork.tsx`, `content/projects.ts`. Call `ScrollTrigger.refresh()` after fonts and images load
  (done in the component).

### 5.3 Geometry Lab (Playground, experiment 01)
- **How it works.** The hero renderer with live controls: **Form** (Trefoil 2,3 · Cinquefoil 2,5 · Lattice 3,5),
  **Twist** 0–8 half-turns, **Width** 10–90 (→ 0.10–0.90), **Reset** (Cinquefoil · 4 · 45). The readout and the canvas
  `aria-label` update with every change. Pointer/finger pushes the ribbon (force 44px). No text knock-out.
- **Dependencies.** None beyond `lib/ribbon.ts`.
- **Responsive.** Desktop columns 1–7, stage `clamp(340px, 35vw, 500px)` tall. Tablet full width. Mobile 1:1 stage, full-width
  segmented buttons, 180 samples instead of 260. `touch-action: pan-y` keeps vertical page scrolling.
- **Timings.** Same as the hero; controls apply instantly.
- **Reduced motion.** Starts paused (still frame); every control and the pointer still work.
- **Files.** `prototype/js/lab.js`, `ribbon.js` · `components/lab/GeometryLab.tsx`.

### 5.4 Kinetic Typography (Playground, experiment 02)
- **How it works.** The text (max 18 characters, upper-cased) is drawn in Space Grotesk 700 on an offscreen canvas: 42% of the
  stage height, split into two lines if wider than 86% (font capped at 34% of the height), then shrunk to fit. The alpha
  channel is sampled every `max(3, fontSize/30)` px; each opaque sample becomes a particle with a home position (≈ 2,300 for
  "BUILT DIFFERENT" at 1440). Every frame: inside `R = max(70px, 22% of min(w,h))` of the pointer, **Repel** pushes out
  (3.4), **Attract** pulls in (1.6), **Swirl** pushes sideways (3); a spring (0.05) pulls each particle home; damping 0.84.
  Fast particles (> 1.4px/frame) are lime. **Scatter** kicks every particle (±30px/frame). Editing the text morphs existing
  particles instead of resetting.
- **Dependencies.** None (Canvas 2D). Waits for Space Grotesk to load, then rebuilds (so the shapes use the real font).
- **Responsive.** Desktop columns 8–12; tablet full width; mobile stage aspect 4 : 3.4. Rebuilds on resize.
- **Timings.** Physics per frame; the count readout updates when the particle set changes.
- **Reduced motion.** Particles start at home (no fly-in). Nothing moves unless the visitor moves the pointer or presses Scatter.
- **Files.** `prototype/js/particles.js`, `lab.js` · `lib/particles.ts`, `components/lab/KineticType.tsx`.

### 5.5 Services explorer
- **How it works.** Hover, focus or tap a service row to select it (`aria-pressed`). The panel lights its typical tools and
  announces the service (`aria-live="polite"`). A canvas behind everything draws dashed lime curves from the row to each tool
  (dash 6/8, flowing at 40px/s). Only colours and a 12px title shift change — the layout never moves.
- **Dependencies.** None (Canvas 2D + DOM rects read each frame).
- **Responsive.** Desktop: rows 1–8, sticky tools panel 10–12 (top 104px). Tablet: rows 1–7, panel 9–12. Mobile: canvas and
  panel hidden; each row shows "Typical tools: …" in lime.
- **Timings.** Title colour 0.3s, title shift 0.55s ease-out, tool rail 0.35s, tool square 0.4s.
- **Reduced motion.** Selection still works; transitions are instant; the dashes stand still.
- **Files.** `prototype/js/services.js` · `components/services/ServicesExplorer.tsx`, `content/services.ts`.

### 5.6 Navigation and mobile menu
- **How it works.** Sticky, zero-height nav over the hero. Hides after 520px when scrolling down (> 6px), returns on any
  scroll up. The active section (IntersectionObserver, band 40–45% from the top, only after the first scroll) gets a lime
  dot. Below 700px the links become a **Menu** button that opens a full-screen dialog (clip-path wipe, staggered links).
  Focus moves to Close, Esc/Close return focus to Menu, a link closes it, and page scroll is locked while it is open.
- **Dependencies.** None.
- **Responsive.** Desktop/tablet: link bar + Let's Talk. Mobile: Menu + Let's Talk (no arrow).
- **Timings.** Hide 0.55s ease-out; label roll 0.45s; dot 0.4s; menu wipe 0.6s ease-in-out; links 0.5s/0.7s with 0.16–0.34s
  stagger; focus moves after 80ms.
- **Reduced motion.** Everything instant; behaviour unchanged.
- **Difference from the canvas version:** the **menu scroll lock** was added in the standalone prototype and the Next.js port
  (the canvas could not lock the page). It is a production requirement, not a design change.
- **Files.** `prototype/js/nav.js` · `components/SiteNav.tsx`.

### 5.7 Magnetic buttons
- **How it works.** Elements with `.mag` (nav Let's Talk, hero CTAs, work CTA, form submit) follow the pointer by 22% (x) /
  32% (y) of its offset from the button centre and spring back via the button's own 0.55s ease-out transform transition.
- **Dependencies.** None. **Responsive:** ignored for touch pointers. **Reduced motion:** off.
- **Files.** `prototype/js/util.js` · `lib/useMagnetic.ts`, `components/ui/MagneticLink.tsx`.

### 5.8 Load sequence and scroll-driven reveals
- **Load:** the three headline lines rise from behind a mask (1.2s, ease-out, 0.15 / 0.28 / 0.41s), then identity (0.9s),
  lead + CTAs (1.0s) and figure note (1.1s) fade up 12px over 1.2s.
- **Scroll:** every section-heading line rises as it enters (CSS `animation-timeline: view()`, entry 5% → cover 28%); the About
  portrait fades up 48px; the Process line fills (horizontal on desktop, vertical on mobile). Browsers without
  `animation-timeline` simply show the content.
- **Dependencies.** CSS only. **Reduced motion:** all of it is off; content is visible immediately.
- **Files.** `concept-d.css` (keyframes `dRise`, `dFade`, `dRv`, `dFill`, `dFillY`).

### 5.9 Contact form
- **How it works.** Client-side checks on submit: name required, email pattern, description ≥ 10 characters. Errors appear
  under the fields (`aria-invalid`, `aria-describedby`) and focus jumps to the first one. On success a dark panel thanks the
  visitor by name and explains the form is not connected yet. **Nothing is sent.**
- **Production work:** Server Action or Route Handler, an email service, server-side validation and spam protection
  (honeypot or Turnstile). Keep the "Prototype" note until it is live.
- **Files.** `prototype/js/form.js` · `components/contact/ContactForm.tsx`.

### 5.10 Mumbai clock
Shows the current time in Asia/Kolkata (`HH:MM`) in the hero and the menu; updates every 20s. Renders `--:--` on the server
to avoid a hydration mismatch. Files: `main.js` · `components/ui/IstClock.tsx`.

### 5.11 One animation loop
The prototype runs one `requestAnimationFrame` loop for all canvases and the stack (`main.js`). Animation time `t` only
advances while motion is running, so Pause freezes everything time-based while pointer reactions keep working. The Next.js
port gives each canvas its own loop (`useAnimationLoop`) that runs only while the canvas is on screen and the tab is visible.

---

## 6. Accessibility checklist
- Skip link to `#work`; one `h1`; headings in order; landmarks (`header`, `nav`, `main`, `footer`).
- Real `<a>` and `<button>` elements, all ≥ 44px tall; service rows and segmented buttons use `aria-pressed`.
- Project cards: `<article>` inside an ordered list, labelled by their `h3`; shade layers and decorative canvases are `aria-hidden`;
  Playground canvases are `role="img"` with live labels.
- Focus ring: 2px, 3px offset — lime on dark, ink on ivory/lime, the card's text colour on cards.
- Contrast: ivory on ink 17.0:1, lime on ink 15.9:1, muted text on ink 10.0:1, card text 6.8–15.8:1. Lime is never text on ivory.
- Pause control for ambient motion; no auto-advancing content; full reduced-motion support.
- The mobile menu is a modal dialog with focus management and Esc.

## 7. Screenshots and visual assets
| File | Size | Use |
|---|---|---|
| `{kerala,practice,ots,oe}-scroll.webp` | 1600 × 4000 | tall desktop capture inside each card (hover-scroll) |
| `{kerala,practice,ots,oe}-mobile.webp` | 780 × 1688 (390 × 844 @2x) | phone frame on each card |
| `{kerala,practice,ots,oe}-desktop.webp` | 1920 × 1200 | first-screen captures (case studies, social sharing) |
| `oe-screen-1…6.webp` | 1280 × 800 | six Only Education homepage sections, for its case-study page |

Captured from the live sites on 30 Nov 2026. Yes It's Pawsible has **no** screenshots yet (labelled placeholders). There is no
portrait yet (4:5 placeholder). No logos, icons or illustrations are used besides the CSS/canvas graphics.

## 8. Performance
- LCP = hero headline (text). The sculpture loads after hydration; screenshots are lazy-loaded through `next/image`.
- Canvases: DPR ≤ 2, paused off-screen and in hidden tabs, frame delta capped at 50ms.
- ScrollTrigger: one trigger per card transition, transforms and opacity only, no layout animation, no pinning.
- Target Lighthouse ≥ 90 (mobile) for Performance and Accessibility, no font layout shift.

## 9. Verification done for this handoff (30 Nov 2026, Chromium)
- Prototype: no console errors; no horizontal overflow on mobile; reduced-motion full-page renders captured.
- Next.js reference: `tsc` clean; `next build` succeeds (static); rendered page heights **identical** to the prototype at
  1440, 768 and 390 (12,591 / 13,432 / 15,337px with reduced motion); pixel difference 0.09–0.16% (font rasterisation and image
  resampling); GSAP stack values identical to the prototype (e.g. card 3 stuck → 0.934·0.50 / 0.950·0.42 / 1·0); menu focus,
  Esc, scroll lock, service selection, particle count (2,303) and form errors all behave the same; no console errors.
- **Not tested:** real iOS/Android devices, Firefox, Safari, screen readers, Lighthouse scores. Test these before launch.

## 10. Open items — confirm with Ronit before launch
1. **Contact details shown:** email `ronit.khorjuvekar04@gmail.com` and WhatsApp `+91 98206 97345`, both taken from his current
   site. Confirm he wants both public.
2. **Social links:** none supplied — the footer shows "[LinkedIn] [GitHub] [Instagram]" placeholders.
3. **Case-study pages:** every "View Case Study" points to `#` (`caseStudyUrl: null`). Suggested route `/work/[slug]`.
4. **Yes It's Pawsible:** URL, screenshots and brand colours are pending (current card colours are placeholders).
5. **Portrait photo** (4:5) for About.
6. **Only Education screenshots:** the logo did not load during capture (its image host was unreachable from the capture
   environment), so the logo corner is blank. **Recapture before launch.**
7. **Role labels per project** (design, development, SEO…): add only once Ronit confirms. The chips currently describe what is
   on each live site, not his role.
8. **Copy approval:** project descriptions, chips, "How I work" principles, service and tool descriptions, availability status.
9. **Form backend** (see §5.9).
10. **Metadata:** page title/description in `app/layout.tsx` are drafts; add Open Graph image, favicon and analytics (none designed).
