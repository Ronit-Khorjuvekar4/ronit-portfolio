# Concept D — Design System ("Digital Craftsmanship")

This portfolio uses **Concept D — Digital Craftsmanship**, frozen from the approved developer handoff in `docs/new/ronit-concept-d-handoff-final/ronit-concept-d-handoff/`.

> [!IMPORTANT]
> The approved visual design, typography, spacing, section order, button treatments, project card composition, and animation timings are frozen. Do not reinterpret or redesign Concept D.

## 1. Colour Palette

### Core Palette
- **Ink**: `#101110`
- **Ivory**: `#F3F3EC`
- **Lime**: `#D2FA75`
- **Surface**: `#222420`

### Project Card Brand Themes (`src/app/styles/concept-d-work.css`)
Each Featured Work card applies its client-specific theme via `--c-bg`, `--c-fg`, and `--c-accent`:

| Order | Project | Selector | `--c-bg` | `--c-fg` | `--c-accent` |
| --- | --- | --- | --- | --- | --- |
| `01` | The Kerala Table | `.scard--kerala` | `#1E3326` | `#F3EEDF` | `#D4AE5A` |
| `02` | Practice Architects | `.scard--practice` | `#ECEBE7` | `#111111` | `#111111` |
| `03` | Only Test Series | `.scard--ots` | `#3337B4` | `#F5F5FF` | `#F6CB72` |
| `04` | Only Education | `.scard--oe` | `#EE7D23` | `#101110` | `#101110` |
| `05` | Yes It's Pawsible | `.scard--paws` | `#2E2620` | `#F3EEE6` | `#E3C9A0` |

## 2. Typography

Fonts are self-hosted in `src/app/fonts/` (`.woff2` with bundled OFL licenses) and loaded via `next/font/local` in `src/app/layout.tsx`:
- **Display / Headings**: `Space Grotesk`
- **Body**: `Manrope`
- **Technical / Meta / Index**: `IBM Plex Mono`

## 3. Section Specifications Implemented

### Navigation (`SiteNav`) & Hero (`#top`)
- **SiteNav**: Single-row desktop navigation (`Work`, `About`, `Expertise`, `Let's Connect`), live IST indicator (`IstClock`), magnetic CTA, scroll hide/reveal (`> 520px`), and accessible mobile modal drawer (`#d-menu`).
- **Hero**: Full-viewport dark section with immediately visible `dHeroSettle`/`dHeroFade` typography, deferred interactive Canvas 2D torus-knot ribbon sculpture (`HeroSculptureLazy` / `HeroSculpture`, mobile `1.2x` DPR & `~30 fps` cadence), `[data-knock]` luminance knock-out, and split `HeroPauseButton` (`MotionProvider` pause/resume control).

### Selected Work (`#work`)
- **Heading**: `Less talking.` / `More building.`
- **Placement**: Immediately after `<Hero />`.
- **Card Composition**: Left metadata/title/description/feature chips/CTAs (`View Case Study →` enabled for published case studies `01`–`04`; omitted on unpublished `05` where `caseStudyUrl` is `null`); right desktop browser frame (`16:10` with 7s hover/focus vertical scroll across full-page WebP captures) + overlapping mobile phone frame (`DeviceFrame`), or explicit `.ph` pending placeholders for `05 — Yes It's Pawsible`. Closing CTA links `#contact`.

### Case Study Pages (`/work/[slug]`, Shared Editorial Template)
- **Visual System**: Extends Concept D tokens (`Ink`, `Ivory`, `Lime`, `Surface`) cleanly via scoped styles (`src/app/styles/concept-d-case-study.css`), paired with each project's card brand palette (`#1E3326` Kerala, `#ECEBE7` Practice, `#3337B4` Only Test Series, `#EE7D23` Only Education) with guaranteed WCAG contrast.
- **Cross-Route Navbar Treatment**: On non-homepage routes (`.nav--case`), the top-left `ronit.` brand mark adopts an obsidian backdrop pill matching `.nav__bar` so it remains high-contrast across bright (`#ECEBE7`) and warm orange (`#EE7D23`) hero sections.
- **Refined Horizontal Banner (`CaseStudyHero`)**: Compact metadata header (`← BACK TO SELECTED WORK` beside subtle visible breadcrumb `Home / {study.title}` in `.cs-crumb__trail` matching JSON-LD `BreadcrumbList`) sits above asymmetric split typography/facts (`cs-title` at `clamp(38px, 6.2vw, 92px)`) and a compact side-by-side two-column device stage (`.cs-stage`: desktop preview `minmax(0, 1fr)` on the left, mobile preview `minmax(0, 0.28fr)` vertically centered beside it on the right at `>=700px`; desktop-only `--single` fallback when `mobile` is null; vertical stack on mobile `<=699px`).
- **Editorial Section Flow**: Hero → `(01) Overview & Context` (ivory `#F3F3EC`) → `(02) Role & Capabilities` (ink `#101110`, transparently distinguishing portfolio attribution from publicly observable live capabilities) → `(03) Website Experience` (surface `#222420`, paired captures + sticky full-scroll architecture guide + Only Education 6-module screen grid) → Optional `(04) Outcomes` (omitted when unverified) → Lime Closing CTA (`Want to discuss this build or connect?` / `Let's Connect →`) → `Next Case Study` cycling published routes (`01 -> 02 -> 03 -> 04 -> 01`) + `SiteFooter`.
- **Branded Icons & Social Previews (`src/app/` + `public/og/`)**: Concept D Ink/Ivory/Lime `r.` app icons (`icon.svg`, multi-frame `favicon.ico`, `apple-icon.png`) and five `1200×630` PNG social cards aligned to the homepage dark/lime canvas aesthetic and each case study's brand palette.

### About (`#about`, Ivory `#F3F3EC`)
- **Label & Headline**: `(02) ABOUT` — `Curious by nature.` / `Creative by choice.` inside `.rail-head` with light/bold weight contrast.
- **Editorial Layout (`.about__body`)**:
  - **Left (`4` cols desktop / `5` cols tablet)**: `4:5` portrait figure (`.portrait.rv`) bordered by four `22px` corner crop marks (`.cm`), caption `RONIT KHORJUVEKAR — MUMBAI`, configurable via `profile.portrait.src` in `src/content/profile.ts` (renders striped `.portrait__frame` placeholder until a high-resolution `4:5` photo is supplied).
  - **Right (`7` cols desktop/tablet)**: Positioning lead, bio paragraph, and 3-column numbered principles (`i — Listen` / `Purpose first`, `ii — Shape` / `A point of view`, `iii — Build` / `Made to last`).
  - **Bottom Statement Bar (`.statement`)**: `Beautiful on the outside.` / `Powerful under the hood.` (bottom lime highlighter band on bold line) paired with right-aligned `4+` / `YEARS OF SOFTWARE DEVELOPMENT`.

### Expertise & Technology Explorer (`#services`, Ink `#101110`)
- **Label & Headline**: `(03) EXPERTISE` — `Good ideas deserve` / `great websites.` (`dim` second line) inside `.sec-head`.
- **Two-Column Layout (`>=700px`)**:
  - **Left (`8` cols desktop / `7` cols tablet)**: Six interactive `<button className="srow">` controls (`01`–`06`) separated by hairline rules (`--on-ink-line`). Selecting via hover, focus, click/tap, or `ArrowUp`/`ArrowDown` sets `aria-pressed="true"`, lime index number, ivory title shifted `12px` right (on tablet/desktop), without changing row height or shifting layout.
  - **Right (`3` cols desktop / `4` cols tablet, `position: sticky; top: 104px`)**: `TechnologyExplorer` (`#svc-tools-panel`) listing all six capabilities (`Next.js`, `Node.js`, `Python`, `MySQL`, `AI Integration & Automation`, `Technical SEO`). Active capabilities show a `2px` lime left rail, crisp `8px × 8px` (`flex: none`) lime square marker, bright ivory label, and screen-reader status; inactive capabilities dim subtly while remaining legible.
  - **Canvas Overlay (`.svc__map`)**: Animated dashed lime cubic bézier curves (`dash [6, 8]`, `lineDashOffset = -t * 40`, `6px` square anchors) connecting the active expertise row to each mapped tool on every frame.
- **Mobile (`<=699px`)**: Hides `.svc__map` and `aside.tools`, displaying `CORE STACK: ...` inline inside each full-width tap row and disabling horizontal title translation so content never wraps unexpectedly or overflows.

### Creative Playground (`#lab`, Raised Surface `#222420`)
- **Label & Headline**: `(04) PLAYGROUND` — `Because the web should` / `never be boring.` (`dim` second line) inside `.sec-head`.
- **Two-Column Asymmetric Layout (`.lab__grid`, desktop `7` / `5` cols)**:
  - **Experiment 01 — Geometry Lab (`GeometryLab.tsx`)**: Shares `src/lib/ribbon.ts` (`Trefoil (2,3)`, `Cinquefoil (2,5)`, `Lattice (3,5)`), defaults `Cinquefoil · twist 4 · width 45`, `Experiment 01` tag + live readout, range sliders (`Twist 0–8`, `Width 10–90` step `5`), segmented Form selector, and `Reset`. Pointer/touch tilt and push displace nearby segments in lime (`#D2FA75`).
  - **Experiment 02 — Kinetic Type (`KineticType.tsx`)**: Canvas 2D particle field sampled from `Space Grotesk 700` via `src/lib/particles.ts` (`"Built different"` default = `2,388` particles at `1440×900`), `Your words` input capped at `18` characters (`{len}/18`), `Force` segmented modes (`Repel`, `Attract`, `Swirl`), `Scatter` button, and spring-return physics with lime highlight above `1.4 px/frame`.
- **Stage Touch & Responsive Rules**: Desktop `clamp(340px, 35vw, 500px)` height; Tablet full-width stack; Mobile square `1:1` (`GeometryLab`) and `4:3.4` (`KineticType`), full-width segmented controls, `touch-action: pan-y` on `.xp__stage` so vertical scrolling is never trapped.

### How I Build (`#process`, Ivory `#F3F3EC`)
- **Label & Headline**: `(05) HOW I BUILD` — `From idea` / **to experience.** inside `.rail-head` with hairline separator.
- **Timeline Layout (`.steps`)**: Four numbered stages (`01 Discover`, `02 Design`, `03 Develop`, `04 Launch`) topped by `.step__node` `22px` square markers (hover/focus rotate `45deg` in lime `#D2FA75`) along `.steps__track` (`2px`).
- **Scroll Progression (`ProcessTrack.tsx`)**: Desktop (`>=1100px`) animates `.steps__fill` horizontally (`scaleX`), mobile (`<=699px`) stacks vertically (`50px` left gutter) and animates `scaleY`, tablet (`700–1099px`) switches to a `2×2` grid with track hidden; static full line under global pause / `prefers-reduced-motion`, CSS `animation-timeline: view()` fallback without JS.

### Contact (`#contact`, Lime `#D2FA75`)
- **Label & Headline**: `(06) CONTACT — LET'S CONNECT` — oversized display headline `GOOD THINGS / START WITH A / CONVERSATION.` on the left beside `#101110` direct contact rows (`ronit.khorjuvekar04@gmail.com`, `+91 98206 97345` WhatsApp).
- **Contact Form (`ContactForm.tsx`)**: Underline-styled inputs (`Name`, `Email`, `Topic`, `Message`), accessible burgundy (`#8F1D18`) inline validation errors (`aria-invalid`, `aria-describedby`), focus movement to first invalid field, deferred interaction-triggered Cloudflare Turnstile widget (`TurnstileWidget.tsx` inside `role="group"` with `pagehide`/`pageshow` bf-cache cleanup), off-screen `hp_guard` honeypot field, magnetic ink submit button (`Send Message` / `Sending message...` disabled lock), and high-contrast ink `role="status"` / `role="alert"` banners for `success`, `error`, `rate-limited`, and `unavailable` states preserving user input and retry `submissionId` across failures.

### Footer (`SiteFooter`)
- **Dark Ground (`#101110`)**: Four-column grid (`Intro + Let's Connect →`, `Index` links `#work`/`#about`/`#services`/`#contact` with `prefetch={false}` on cross-route destinations, confirmed `Contact` links + `Mumbai, India`, and non-link `Social — links pending` placeholders with zero `href="#"`), bar (`© 2026 Ronit Khorjuvekar`, `RONIT — Built different`, `Back to top ↑` via `BackToTopLink`), and `27.5vw` `ronit.` `.foot__mark` (`#5F625B`, `>3.1:1` contrast) contained cleanly via `overflow: hidden`.

## 4. Responsive, Accessibility & Motion Summary

- **Breakpoints**: Desktop `>=1100px`, Tablet `700–1099px`, Mobile `<=699px`, plus short-viewport `max-height: 620px` stack fallback (`.is-flat`) and viewport-fit mobile sticky toggle (`.is-mstick`).
- **Scroll Reveals**: `#about` portrait (`.rv`) and section `.mline > span` headings use CSS `animation-timeline: view()` inside `@supports`; elsewhere content stays immediately visible.
- **Global Pause (`#d-root.is-paused`) & Reduced Motion (`prefers-reduced-motion: reduce`)**:
  - Hero Pause button syncs `.is-paused` on `#d-root` via `MotionProvider` (`src/lib/motion.tsx`): freezes hero sculpture time `t`, switches Selected Work to `.stack.is-paused` static list, disables `.about` / `.svc` / `.lab` / `.proc` CSS reveal & transition durations (`0.01ms`), freezes Services dashed curves, halts idle rAF loops (`stopWhenPaused`) on both Playground canvases, switches `.steps__fill` to a static full bar, and makes `Back to top ↑` jump without smooth scrolling.
  - Under `prefers-reduced-motion: reduce`, `MotionProvider` starts paused (`"Resume motion"`), Kinetic Type spawns settled at home without fly-in, Process renders a static completed bar, and global CSS disables animations/transitions inside `.d`.
- **Off-Screen & Background Tab Culling**: `useAnimationLoop` stops continuous `requestAnimationFrame` via `IntersectionObserver` (`100px` rootMargin) + `visibilitychange` whenever a canvas scrolls off-screen or its tab is hidden, resuming without elapsed-time accumulation.
- **No-JS Fallback**: Server-rendered sections (`Hero`, `SelectedWork`, `About`, `Services`, `Playground`, `Process`, `Contact`, `SiteFooter`) remain legible with JS disabled. Inside `#lab`, `<noscript>` hides non-functional `.controls` and displays honest canvas fallbacks; inside `#contact`, `method="post"` + `<noscript>` hides the non-JS submit button and surfaces direct Email/WhatsApp links so personal data never leaks into page URLs.
