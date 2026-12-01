# Agent Engineering Guide — `ronit-portfolio` (Concept D Migration)

> Note: Next.js version-specific rules live in `AGENTS.md` (auto-maintained by `next dev`). Preserve that file intact.

## 1. Repository & Branch Rules

- **Working branch**: `new-design` exclusively.
- **Restrictions**: Never modify or merge `main`, never rewrite Git history, never push or deploy without explicit approval, and never modify the frozen handoff directory under `docs/new/`.
- **Frozen Design**: Concept D ("Digital Craftsmanship") is locked. Preserve its approved palette (`#101110`, `#F3F3EC`, `#D2FA75`, `#222420`), typography (`Space Grotesk`, `Manrope`, `IBM Plex Mono`), spacing, section order, button treatments, project card composition, and motion timings.
- **No Fabricated Content**: Never invent project metrics, client testimonials, role labels, tech stacks, or `href="#"` placeholders. Omit unavailable CTAs (`caseStudyUrl === null`) and mark unconfirmed projects explicitly as pending.

## 2. Integration Architecture

- **Framework & Tooling**: Next.js `16.3.4` (App Router, Turbopack), React `19.2.8`, TypeScript `^5`, Tailwind CSS `^4`.
- **Source Layout**: Adapted under `src/` (`src/app/`, `src/components/`, `src/content/`, `src/lib/`).
- **CSS Layering**: `src/app/globals.css` defines Tailwind v4 `@theme` tokens and imports `src/app/styles/concept-d.css`, `src/app/styles/concept-d-work.css`, and `src/app/styles/concept-d-case-study.css` inside `@layer components`.
- **Legacy Cleanup**: All V1 sections (`Projects`, `About`, `Services`, `CapabilityMarquee`, `WhyWorkWithMe`, `Process`, `FAQ`, `Contact`, `Footer`), `.legacy-v1`, `legacy-sections.css`, `src/data/*`, `src/types/*`, and obsolete V1 UI primitives have been removed (`src/lib/utils.ts` and `public/images/` retained).
- **Config Exclusions**: `docs/new/**` is excluded in `tsconfig.json` and `eslint.config.mjs`.
- **Server / Client Split**:
  - Server Components handle markup and content (`Hero`, `SelectedWork`, `ProjectCard`, `DeviceFrame`, `About`, `Services`, `Playground`, `Process`, `Contact`, `SiteFooter`, `work/[slug]/page.tsx`, and `components/case-study/` except `CaseStudyMotion`); backend delivery modules live under `src/lib/server/` (`import 'server-only'`) and `src/app/api/contact/route.ts`.
  - Client Components (`"use client"`) isolate browser-dependent interactions (`SiteNav` with `usePathname` + `.nav--case`, `BackToTopLink`, `HeroSculpture`, `HeroSculptureLazy`, `HeroPauseButton`, `ProjectStack`, `ServicesExplorer` + `TechnologyExplorer`, `GeometryLab`, `KineticType`, `ProcessTrack`, `CaseStudyMotion`, `ContactForm` + `TurnstileWidget`, `MagneticLink`, `IstClock`, `MotionProvider`).

## 3. Documentation Map

- `docs/DESIGN.md` — Concept D tokens, typography, card brand colours, breakpoints, and frozen UI + case study specs.
- `docs/ARCHITECTURE.md` — Directory layout, CSS layers, GSAP + sticky scroll model, `/work/[slug]` SSG routing, `/api/contact` security pipeline, and server/client boundaries.
- `docs/CONTENT.md` — Profile, Services, Process, Contact, Featured Work & Case Study verification schema, and 18 verified `.webp` assets in `public/work/`.
- `docs/CONTACT-SETUP.md` — Resend, Cloudflare Turnstile, Upstash Redis, `.env.example`, Vercel deployment variables, and launch verification checklist.
- `docs/ROADMAP.md` — Completed milestones (`Task 03`–`Task 09`) and upcoming follow-ups.

## 4. Motion Implementation Strategy

- **Hero Sculpture**: Canvas 2D torus-knot ribbon renderer (`src/lib/ribbon.ts`, `src/lib/canvas.ts`) with viewport culling and text knock-out compositing (no Three.js / WebGL).
- **Selected Work Scroll Stack (`src/components/work/ProjectStack.tsx`)**: Uses native CSS `position: sticky` inside card slots paired with GSAP `ScrollTrigger` (`scrub`) + `@gsap/react` (`useGSAP`) + `gsap.matchMedia()` to animate buried card scale (`1` → `0.95` desktop / `0.97` phone, `-0.016` deeper) and overlay shading (`0` → `0.42` desktop / `0.32` phone, `+0.08` deeper, max `0.6`). Do **not** introduce Lenis, Framer Motion, or GSAP `pin`.
- **Services Explorer (`src/components/services/ServicesExplorer.tsx`)**: Viewport-culled Canvas 2D (`useAnimationLoop` + `prepCanvas`) paints dashed lime cubic béziers from the active service row to each highlighted tool in `TechnologyExplorer`. Supports hover, focus, click/tap, and `ArrowUp`/`ArrowDown`; hides canvas/aside on mobile (`<=699px`) in favour of inline tool lists.
- **Creative Playground (`src/components/playground/GeometryLab.tsx`, `KineticType.tsx`, `src/lib/particles.ts`)**: Uses `useAnimationLoop(..., { stopWhenPaused: true, wakeKey })` + `ResizeObserver` + `IntersectionObserver` + `visibilitychange`. Continuous rAF halts completely when off-screen, in hidden tabs, or paused, while sliders/inputs redraw updated settled static frames on demand. `KineticType` reads `getComputedStyle(canvas).fontFamily` to resolve hashed `next/font/local` `Space Grotesk` for offscreen glyph sampling.
- **Process Track (`src/components/process/ProcessTrack.tsx`)**: Uses GSAP `ScrollTrigger` (`scrub`) + `gsap.matchMedia()` to drive `.steps__fill` (`scaleX` on desktop `>=1100px`, `scaleY` on mobile `<=699px`; hidden track on `700–1099px` tablet). Sets `data-gsap-track="true"` on client mount so CSS `@supports (animation-timeline: view())` remains intact only without JS, and resets to a static completed bar when `paused || reduced`.
- **Case Study Reveals (`src/components/case-study/CaseStudyMotion.tsx`)**: Keeps all content `opacity: 1` immediately and applies a subtle `y: 18 -> 0` `ScrollTrigger` glide (`once: true`) unless `paused || reduced`.
- **Global Motion Control**: `MotionProvider` (`src/lib/motion.tsx`) tracks both `prefers-reduced-motion` and the Hero Pause toggle, syncing `#d-root.is-paused`. `ProjectStack` switches to `.stack.is-paused`, `.about`/`.svc`/`.lab`/`.proc` CSS scroll/transition rules halt cleanly, Playground canvases freeze at idle, `ProcessTrack` renders a static full line, and `BackToTopLink` jumps without smooth scrolling.
- **Accessibility & Responsive Fallbacks**: `measureStackFits` disables mobile sticky stacking (`.is-mstick`) on shorter viewports (`390x844`, `360x740`, `320x640`); `max-height: 620px` switches to `.is-flat`; `focusin` scrolls to uncover obscured cards on keyboard navigation. `ContactForm` pairs shared Zod v4 validation (`src/lib/validation/contact.ts`) with `aria-invalid`, `aria-describedby`, first-invalid focus, `TurnstileWidget` lazy explicit rendering, duplicate-submit locking, `POST /api/contact`, `method="post"` + `<noscript>` safe direct-contact fallback, and zero client storage/URL/console leaks.

## 5. Dependencies

- Installed production stack: `next` (`16.3.4`), `react` (`19.2.8`), `react-dom` (`19.2.8`), `gsap` (`^3.15.1`), `@gsap/react` (`^2.1.2`), `zod` (`^4.6.7`), `resend` (`^6.41.0`), `@upstash/ratelimit` (`^2.2.4`), `@upstash/redis` (`^1.41.1`), `server-only` (`^0.0.1`), plus dev test runner `tsx` (`^4.23.15`).
- Excluded libraries (per frozen architecture): Three.js, React Three Fiber, Lenis, Framer Motion, Express.
- Note for Windows environments: invoke npm via `npm.cmd` in PowerShell.

## 6. Milestone Status

- **Task 03 (Complete)**: Design tokens, self-hosted fonts (`next/font/local`), `SiteNav` + mobile dialog, `MotionProvider`, `MagneticLink`, `IstClock`, Hero + Canvas 2D sculpture, and `.legacy-v1` isolation.
- **Task 04 (Complete)**: Scroll-driven Selected Work (`#work`) section (`SelectedWork`, `ProjectStack`, `ProjectCard`, `DeviceFrame`, `src/content/projects.ts`, `src/app/styles/concept-d-work.css`) immediately following `<Hero />`, legacy Projects removed, verified via `typecheck`, `lint`, `next build`, and headless Chromium playback.
- **Task 05 (Complete)**: Concept D `About` (`src/content/profile.ts`, configurable `4:5` placeholder) and interactive `Services` + `TechnologyExplorer` (`src/content/services.ts`, `ServicesExplorer`, Canvas 2D lime bézier connectors) integrated outside `.legacy-v1`; superseded V1 `About`, `Services`, `CapabilityMarquee`, and `WhyWorkWithMe` removed.
- **Task 06 (Complete)**: Creative Playground (`#lab` — `GeometryLab` reusing `src/lib/ribbon.ts`, `KineticType` + `src/lib/particles.ts`, `stopWhenPaused` offscreen/visibility culling, `<noscript>` fallback) integrated outside `.legacy-v1`.
- **Task 07 (Complete)**: Concept D `Process` (`#process` + `ProcessTrack`), `Contact` (`#contact` + `ContactForm` + `FormField`), and `SiteFooter` (`BackToTopLink`) integrated; `.legacy-v1` and obsolete V1 files removed.
- **Task 08 (Complete)**: Reusable `/work/[slug]` SSG case study template (`the-kerala-table`, `practice-architects`, `only-test-series`, `only-education`; `yes-its-pawsible` kept unpublished at 404), horizontal side-by-side device banner refinement, cross-route nav & `.nav--case` pill, recaptured Only Education logo screenshots, and homepage `View Case Study →` CTAs enabled.
- **Task 09 (Complete — Code & Mocked Tests Verified)**: Shared Zod v4 schema (`src/lib/validation/contact.ts`), fail-closed Node.js Route Handler (`POST /api/contact`), Resend HTML/plain-text delivery (`src/lib/server/email.ts`), Cloudflare Turnstile integration (`TurnstileWidget.tsx` + `src/lib/server/turnstile.ts`), Upstash Redis sliding-window rate limiter & replay deduplication (`src/lib/server/rate-limit.ts`), non-intrusive honeypot, `.env.example`, `tests/contact.test.ts`, and `docs/CONTACT-SETUP.md`. Live credential configuration and real inbox delivery check remain pending owner setup.

## 7. Known Limitations & Pending Assets

1. **About Section Portrait (`src/content/profile.ts`)**: `profile.portrait.src` remains `null` (using approved `4:5` placeholder) until Ronit supplies a high-resolution `4:5` natural-light photograph (legacy `314×795` cutout `rk.png` was rejected).
2. **Per-Project Attribution, Tech & Outcomes (`src/content/case-studies.ts`)**: Case study pages display verified portfolio attribution and live-inspected observable functionality; detailed responsibility splits (`confirmedRole`), stack specifics (`confirmedTechnologies`), and measured results (`verifiedOutcomes`) remain pending owner confirmation.
3. **Yes It's Pawsible (`05`)**: URL, real desktop/mobile/scroll screenshots, and confirmed brand colours are pending; remains unpublished (`published: false`, HTTP 404 on `/work/yes-its-pawsible`, `.ph` placeholders and no case study button on homepage).
4. **Live Contact Credentials, Social Links & SEO**: Live Resend / Cloudflare Turnstile / Upstash Redis environment variables (`docs/CONTACT-SETUP.md`) and real inbox testing remain pending owner setup (default fails closed at `503`); verified social URLs (`[LinkedIn]`, `[GitHub]`, `[Instagram]`) and Task 10 canonical/OG/structured-data SEO remain pending.
