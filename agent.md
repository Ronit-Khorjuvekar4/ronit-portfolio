# AI Agent Context & Instruction Manual (`agent.md`)

This document is the architectural reference and integration manual for AI agents working on the **Ronit Khorjuvekar Portfolio** repository (`Ronit-Khorjuvekar4/ronit-portfolio`, working branch `new-design`).

---

## 1. Approved Source-of-Truth Directory

The frozen **Concept D — Digital Craftsmanship** handoff archive is stored at:

`docs/new/ronit-concept-d-handoff-final/ronit-concept-d-handoff/`

Do not modify files inside `docs/new/`. Follow this source-of-truth priority order:
1. `prototype/` (`index.html`, `css/concept-d.css`, `css/concept-d-work.css`, `js/*.js`)
2. `docs/` (`component-spec.md`, `responsive-spec.md`, `motion-spec.md`)
3. `design/tokens.json` and `design/tailwind-theme.css`
4. `visual-reference/`
5. `nextjs-reference/`

---

## 2. Integration Architecture

- **Adapting Reference Paths to `src/`**:
  - `nextjs-reference/app/*` → `src/app/` (`layout.tsx`, `page.tsx`, `globals.css`, `styles/concept-d.css`, `fonts/`)
  - `nextjs-reference/components/*` → `src/components/` (`layout/SiteNav.tsx`, `hero/Hero.tsx`, `hero/HeroSculpture.tsx`, `hero/HeroSculptureLazy.tsx`, `ui/IstClock.tsx`, `ui/MagneticLink.tsx`)
  - `nextjs-reference/lib/*` → `src/lib/` (`canvas.ts`, `motion.tsx`, `ribbon.ts`, `useMagnetic.ts`)
  - `prototype/assets/work/*.webp` → `public/work/`
- **CSS Layering & Isolation**:
  - `src/app/globals.css` imports Tailwind CSS v4 (`@import "tailwindcss";`) and loads `src/app/styles/concept-d.css` into `@layer components`.
  - Superseded Selected Work v1 rules from `prototype/css/concept-d.css` (`.proj*`, `.pair`, `.stage*`, `.pv--*`, `.toggle`, `.oe*`, `.shot*`, `.paws*`, `.tag`, `.marquee`, `.browser`, `.phone`) are **not ported**. Only `.browser__dots` and `.ph` are retained for future `ProjectCard` usage.
  - Temporarily retained V1 sections below the Hero (`CapabilityMarquee`, `Services`, `About`, `Projects`, `Process`, `WhyWorkWithMe`, `FAQ`, `Contact`, `Footer`) are isolated inside `.legacy-v1` via `src/app/styles/legacy-sections.css` so Concept D `@theme` tokens stay strictly aligned with `design/tokens.json`.
- **Fonts**:
  - `src/app/layout.tsx` uses `next/font/local` with the supplied Fontsource `.woff2` files in `src/app/fonts/` (and retains the OFL licenses in `src/app/fonts/licenses/`).
  - Font CSS variables `--font-space-grotesk`, `--font-manrope`, and `--font-ibm-plex-mono` are attached to `<html>` and mapped in `:root` and `@theme` inside `src/app/globals.css`.
- **Server / Client Boundaries**:
  - `src/app/page.tsx` and `src/components/hero/Hero.tsx` remain Server Components so headline and primary copy render without JS.
  - Interactive islands declare `'use client'`: `MotionProvider` (`src/lib/motion.tsx`), `SiteNav` (`src/components/layout/SiteNav.tsx`), `HeroSculptureLazy` / `HeroSculpture` / `HeroPauseButton` (`src/components/hero/`), `IstClock` (`src/components/ui/IstClock.tsx`), and `MagneticLink` (`src/components/ui/MagneticLink.tsx`).
  - `HeroSculptureLazy` uses `next/dynamic(..., { ssr: false })` inside a Client Component so the text headline LCP never waits for Canvas 2D code.
- **Lint & TypeScript Scope**:
  - `tsconfig.json` excludes `docs/new` and `eslint.config.mjs` ignores `docs/new/**` so read-only handoff files are not checked against root `src/` path aliases.

---

## 3. Design Tokens (`design/tokens.json` & `src/app/globals.css`)

- **Approved Palette**:
  - Ink: `#101110` (`--ink`, `--color-ink`)
  - Ink Raised: `#181917` (`--ink-raised`, `--color-ink-raised`)
  - Surface: `#222420` (`--surface`, `--color-surface`)
  - Ivory: `#F3F3EC` (`--ivory`, `--color-ivory`)
  - Ivory Deep: `#E6E5DC` (`--ivory-deep`, `--color-ivory-deep`)
  - Lime: `#D2FA75` (`--lime`, `--color-lime`)
  - Error: `#7A0E0E` (`--error`, `--color-error`)
- **Approved Typography**:
  - Display: `Space Grotesk` (`--font-display`, weights 300–700)
  - Body: `Manrope` (`--font-body`, weights 200–800)
  - Mono: `IBM Plex Mono` (`--font-mono`, weights 400 & 500)
- **Approved Breakpoints**:
  - Desktop `>= 1100px` (`--breakpoint-desk: 1100px`)
  - Tablet `700px – 1099px` (`--breakpoint-tab: 700px`)
  - Mobile `<= 699px`
  - Page margin: `clamp(20px, 5.6vw, 80px)`, max width `1440px`.

---

## 4. Motion Implementation Strategy

- **CSS Entrances & Micro-interactions**:
  - Hero headline `.ln > span` uses `dRise` (`1.2s cubic-bezier(.16,.84,.2,1)` at `.15s / .28s / .41s` delays).
  - Hero metadata blocks (`.hero__id`, `.hero__foot`, `.hero__fig`) use `dFade` (`1.2s` at `.9s / 1.0s / 1.1s` delays).
  - Navigation slide hide/reveal (`0.55s ease-out`), label roll (`0.45s ease-out`), active dot (`0.4s ease-out`), mobile menu clip-path wipe (`0.6s cubic-bezier(.7,0,.2,1)` with staggered item transitions `.16s–.34s`).
  - Reduced motion (`@media (prefers-reduced-motion: reduce)`) disables all CSS animations and sets transitions to `0.01ms`.
- **Canvas 2D Ribbon Sculpture (`src/lib/ribbon.ts`, `src/lib/canvas.ts`)**:
  - Trefoil `(2,3)` torus knot, twist `3` (Möbius join), width `0.42`, `4×240` strands/samples (`3×150` below `700px`).
  - DPR capped at `2`; `useAnimationLoop` uses `IntersectionObserver` (`rootMargin: '100px'`) and `visibilitychange` to pause rendering off-screen or in hidden tabs; delta capped at `50ms`.
  - `[data-knock]` bounding rects dim overlapping ribbon segments to `5%` opacity for text legibility.
  - Pointer tilts sculpture (`0.05` easing) and displaces strands (`heat² × 34px`) in `#D2FA75` lime; sweeping scan line highlights rungs in lime while running.
  - `MotionProvider` defaults `paused` to `true` when `prefers-reduced-motion: reduce` is active (rendering a still frame with pointer interactions kept active) and exposes `HeroPauseButton` (`Pause motion` / `Resume motion`, `aria-pressed`).
- **Magnetic Buttons (`src/lib/useMagnetic.ts`)**:
  - `.mag` CTAs follow pointer offsets by `22%` (X) and `32%` (Y), disabled for `pointerType === 'touch'` and `prefers-reduced-motion: reduce`.
- **Upcoming Selected Work Stack (Task 04)**:
  - Must use CSS `position: sticky` + GSAP ScrollTrigger (`scrub: true` only for scale `0.95` / shade `0.42`, `14px` edge, counter rail, keyboard focus reveal). Never use ScrollTrigger `pin` or smooth-scroll libraries like Lenis.

---

## 5. Dependencies

Currently installed runtime dependencies (unchanged from repository baseline):
- `next`: `16.3.4`
- `react`: `19.2.8`
- `react-dom`: `19.2.8`

Deferred until **Task 04 (Selected Work)**:
- `gsap` (for `ScrollTrigger` stack depth & counter)
- `@gsap/react` (`useGSAP`)

---

## 6. Milestone Status

### Completed (Task 03)
- Integrated Concept D design tokens, Tailwind v4 `@theme`, `concept-d.css`, and self-hosted OFL fonts via `next/font/local`.
- Implemented `MotionProvider`, `useReducedMotion`, `useAnimationLoop`, `prepCanvas`, `drawRibbon`, `useMagnetic`, `MagneticLink`, and `IstClock`.
- Implemented `SiteNav` (active section tracking via `IntersectionObserver`, hide-on-scroll-down > 520px, return-on-scroll-up, animated label rolls, accessible full-screen mobile dialog with focus management, Tab trap, Escape-to-close, and scroll locking).
- Implemented Concept D `Hero` with Canvas 2D ribbon sculpture (`HeroSculptureLazy` / `HeroSculpture`), `[data-knock]` text knock-out, `HeroPauseButton`, and staggered entrance animations.
- Isolated temporarily retained V1 sections under `.legacy-v1` (`src/app/styles/legacy-sections.css`) and staged `public/work/*.webp` screenshots.

### Remaining Tasks
- **Task 04**: Install `gsap` + `@gsap/react`, import `concept-d-work.css`, implement `SelectedWork` (`ProjectStack`, `ProjectCard`, `src/content/projects.ts`) using existing V1-confirmed copy/status restrictions.
- **Task 05+**: Implement Concept D `About`, `Services` explorer, `Playground` (`GeometryLab`, `KineticType`), `Process`, `Contact` + `ContactForm` (preserving prototype notice until backend is wired), and `SiteFooter`; then remove `.legacy-v1` isolation and superseded V1 files.

---

## 7. Known Limitations & Pending Content

- **Temporary V1 Sections Below Hero**: Sections below `#top` on `/` still render V1 styling inside `.legacy-v1` until replaced in Tasks 04+. Because V1 `Services` sits above `About` and `Projects` (`#work`), the V1 anchor order differs from Concept D's final section order (`#work` → `#about` → `#services`).
- **Pending Content (Do Not Fabricate)**:
  - **Yes It's Pawsible**: Live URL, screenshots, and final brand colours remain pending confirmation (do not claim it is launching soon without confirmation).
  - **About Portrait**: 4:5 portrait photo remains pending (existing `public/images/ronit/rk.png` is used only in the temporary V1 About section).
  - **Case-Study Pages**: `/work/[slug]` routes do not exist yet; case-study links must not be presented as functional until built.
  - **Contact Form & Social Links**: Contact form must not pretend to send until backend delivery is connected; LinkedIn/GitHub/Instagram URLs and verified role/outcome/tech-stack labels remain pending confirmation.
  - **Only Education Logo Capture**: Stored `.webp` captures from the handoff reflect the original capture environment (missing OE header logo); verify/recapture before production launch.

---

## 8. Coding Guidelines & Verification

- Use strict TypeScript (no `any`), `@/*` path aliases (`./src/*`), and named exports (`export function ComponentName()`).
- Verify before committing:
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
  - `git diff --check`
