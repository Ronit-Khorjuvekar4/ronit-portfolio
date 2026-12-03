# Repository Architecture

## 1. Tech Stack

- **Framework**: Next.js `16.4.6` (App Router, Turbopack build)
- **UI Library**: React `19.2.8` / React DOM `19.2.8`
- **Language**: Strict TypeScript (`^5`)
- **Styling**: Tailwind CSS `^4` (`@theme` tokens in `src/app/globals.css`) + layered Concept D CSS
- **Scroll & Motion**: `gsap` (`^3.15.1`) + `@gsap/react` (`^2.1.2`), custom Canvas 2D renderers (`src/lib/ribbon.ts`, `ServicesExplorer.tsx`), CSS `animation-timeline: view()`, and `MotionProvider` (`src/lib/motion.tsx`)
  - *Excluded by design*: No Three.js / React Three Fiber, no Lenis or extra smooth-scroll libraries, no Framer Motion.

- **Backend & Security Modules**: `zod` (`^4.6.7`), `resend` (`^6.41.0`), `@upstash/ratelimit` (`^2.2.4`), `@upstash/redis` (`^1.41.1`), `server-only` (`^0.0.1`), and `tsx` (`^4.23.15` dev test runner) powering `POST /api/contact`.

## 2. Directory Structure

```text
public/
├── images/                      # Legacy V1 placeholder assets (unreferenced by src/)
├── og/                          # 5 static 1200×630 Concept D Open Graph PNG social cards
└── work/                        # 18 curated project screenshots (.webp)
src/
├── app/
│   ├── api/
│   │   └── contact/
│   │       └── route.ts         # Next.js Node Route Handler (`POST /api/contact`, `force-dynamic`)
│   ├── fonts/                   # Self-hosted .woff2 fonts + OFL licenses
│   ├── styles/
│   │   ├── concept-d.css        # Complete Concept D nav, hero, about, services, lab, process, contact & footer rules
│   │   ├── work-layer.css       # `@layer components` wrapper loaded by `SelectedWork` (`concept-d-work.css`)
│   │   ├── concept-d-work.css   # Selected Work sticky stack, rail & card themes
│   │   ├── case-study-layer.css # `@layer components` wrapper loaded by `/work/[slug]` (`concept-d-case-study.css`)
│   │   └── concept-d-case-study.css # Scoped Concept D /work/[slug] & 404 case study layout styles
│   ├── work/
│   │   └── [slug]/
│   │       ├── not-found.tsx    # Dedicated Concept D 404 page for unknown/unpublished slugs
│   │       └── page.tsx         # Statically generated case study route (`dynamicParams = false`)
│   ├── not-found.tsx            # Root fallback re-exporting Concept D styled 404 UI
│   ├── apple-icon.png           # Concept D 180×180 touch icon
│   ├── favicon.ico              # Multi-frame 16×16 + 32×32 Concept D r. favicon
│   ├── icon.svg                 # Scalable Concept D r. SVG icon
│   ├── robots.ts                # Environment-aware robots.txt builder
│   ├── sitemap.ts               # Dynamic XML sitemap builder (published routes only)
│   ├── globals.css              # Tailwind v4 @theme tokens + @layer components imports
│   ├── layout.tsx               # next/font/local setup, root metadata, .d wrapper, MotionProvider
│   └── page.tsx                 # SiteNav, Hero, SelectedWork, About, Services, Playground, Process, Contact, SiteFooter + JSON-LD
├── components/
│   ├── case-study/              # CaseStudyHero, Overview, Capabilities, Experience, Outcomes, CTA, Next, Motion
│   ├── contact/                 # ContactForm (Client), TurnstileWidget (Client), FormField, honeypot helper
│   ├── hero/                    # Hero (Server), HeroSculptureLazy, HeroSculpture, HeroPauseButton
│   ├── layout/                  # SiteNav (Client, pathname-aware), SiteFooter (Server), BackToTopLink (Client)
│   ├── playground/              # GeometryLab, KineticType, ExperimentControls (Client)
│   ├── process/                 # ProcessTrack & lazily loaded attachProcessTrackMotion (GSAP ScrollTrigger)
│   ├── seo/                     # JsonLd server renderer (`<script type="application/ld+json">`)
│   ├── work/                    # SelectedWork, ProjectStack, attachProjectStackMotion, ProjectCard, DeviceFrame
│   ├── services/                # ServicesExplorer (Client), TechnologyExplorer
│   ├── sections/                # Concept D About, Services, Playground, Process, Contact
│   └── ui/                      # Concept D primitives (IstClock, MagneticLink)
├── content/
│   ├── case-studies.ts          # Typed /work/[slug] dataset synchronized from `projects.ts`
│   ├── contact.ts               # Verified direct links, status copy & validation re-exports
│   ├── process.ts               # Concept D Process section copy & 4 stages (01–04)
│   ├── profile.ts               # Centralized Concept D profile, portrait & About copy
│   ├── projects.ts              # Single source of truth for Featured Work & publish status (01–05)
│   ├── services.ts              # Concept D Services (01–06) & capability mapping
│   └── site.ts                  # Centralized site identity, locale, canonical title template & verified social links
├── lib/
│   ├── seo/
│   │   ├── config.ts            # Pure `SITE_URL` HTTPS parser, preview override guard & verification env config
│   │   ├── metadata.ts          # Route metadata builders enforcing canonicals, noindex fail-closed defaults & OG/Twitter merging
│   │   └── structured-data.ts   # Schema.org JSON-LD `@graph` builders (Home + Case Studies)
│   ├── server/
│   │   ├── contact-handler.ts   # Dependency-injectable `handleContactSubmission` pipeline (`server-only`)
│   │   ├── email-utils.ts       # CRLF stripping, HTML entity escaping & Concept D email template (`server-only`)
│   │   ├── email.ts             # Resend transactional notification sender + idempotencyKey (`server-only`)
│   │   ├── env.ts               # Fail-closed operating mode resolver: disabled / mock / live (`server-only`)
│   │   ├── rate-limit.ts        # Upstash Redis sliding-window rate limiter, SHA-256 IP hashing & dedup lock (`server-only`)
│   │   ├── request-guard.ts     # JSON Content-Type, 16 KB byte limit, Origin check & non-PII structured logging (`server-only`)
│   │   └── turnstile.ts         # Cloudflare Turnstile siteverify verifier (`server-only`)
│   ├── validation/
│   │   ├── contact-constants.ts # Zero-dependency project type options, payload limits & shared TypeScript types
│   │   └── contact.ts           # Shared Zod v4 schema (`jitless: true`), strict object rules & error extractor
│   ├── canvas.ts                # DPR-capped canvas helper & viewport culling
│   ├── motion.tsx               # MotionProvider, useReducedMotion, useAnimationLoop (stopWhenPaused)
│   ├── particles.ts             # KineticType ParticleText offscreen sampler & physics engine
│   ├── ribbon.ts                # Canvas 2D torus-knot ribbon renderer & text knock-out
│   ├── useMagnetic.ts           # Pointer-follow magnetic button/link hook
│   └── utils.ts                 # Shared `cn` helper
tests/
├── contact.test.ts              # Automated Node + tsx unit and Route Handler integration suite
└── seo.test.ts                  # Automated SEO config, preview guard, metadata, sitemap, robots & JSON-LD suite

## 3. Server vs. Client Boundaries

Content and static markup remain server-rendered; `"use client"` is limited to components requiring DOM APIs, GSAP, Canvas 2D, or `MotionProvider`:

- **Server Components**:
  - `src/app/work/[slug]/page.tsx` & `not-found.tsx` — SSG case study routes (`generateStaticParams` + `dynamicParams = false`, async `params`, route `generateMetadata`, and case-study JSON-LD) plus styled 404 boundary.
  - `src/components/seo/JsonLd.tsx` — Pure server JSON-LD script renderer escaping `<`, `>`, and `&` (`buildHomeStructuredData`, `buildCaseStudyStructuredData`).
  - `src/components/case-study/` (`CaseStudyHero`, `CaseStudyOverview`, `CaseStudyCapabilities`, `CaseStudyExperience`, `CaseStudyOutcomes`, `CaseStudyCTA`, `CaseStudyNext`) — Editorial case study sections, visible `<nav aria-label="Breadcrumb">` trail, and screenshots.
  - `src/components/hero/Hero.tsx` — Hero editorial copy and server layout wrapper.
  - `src/components/work/SelectedWork.tsx`, `ProjectCard.tsx`, `DeviceFrame.tsx` — Featured Work cards and screenshots (`ProjectCard` enables `<Link>` to `caseStudyUrl` for published projects).
  - `src/components/sections/About.tsx` — `#about` section fed from `src/content/profile.ts` (renders configurable `next/image` or approved 4:5 placeholder).
  - `src/components/sections/Services.tsx` — `#services` editorial header wrapping interactive `<ServicesExplorer />`.
  - `src/components/sections/Playground.tsx` — `#lab` header, intro copy, and `<noscript>` fallback styles hosting `<GeometryLab />` & `<KineticType />`.
  - `src/components/sections/Process.tsx` — `#process` editorial header wrapping `<ProcessTrack />`.
  - `src/components/sections/Contact.tsx` — `#contact` editorial headline, verified direct links, and `<ContactForm />`.
  - `src/components/layout/SiteFooter.tsx` — Concept D dark footer supporting configurable `homePrefix` (`""` on `/` vs `"/"` on `/work/[slug]`).
- **Client Components (`"use client"`)**:
  - `src/components/case-study/CaseStudyMotion.tsx` — Lightweight native `IntersectionObserver` + `WeakSet` (`1,023 B`, zero GSAP) keeping content `opacity: 1` while coordinating subtle scroll reveals synchronized with `MotionProvider`.
  - `src/components/playground/GeometryLab.tsx` & `KineticType.tsx` (+ `ExperimentControls.tsx`) — manage Canvas 2D simulation, `ResizeObserver`, resolved `next/font/local` canvas typography (`getComputedStyle(canvas).fontFamily`), pointer/touch handlers, and demand-driven pause redraws (`stopWhenPaused` + `wakeKey`).
  - `src/components/services/ServicesExplorer.tsx` (+ `TechnologyExplorer.tsx` helper) — manages selected service (`01`–`06`), pointer/focus/click/keyboard navigation (`ArrowUp`/`ArrowDown` + `aria-pressed` + `aria-controls`), and `useAnimationLoop`-driven (`stopWhenPaused`) Canvas 2D bézier connectors with cached anchor geometry (culled when off-screen or hidden on mobile, frozen under global pause / reduced motion).
  - `src/components/work/ProjectStack.tsx` + `attachProjectStackMotion.ts` — CSS `position: sticky` wrapper that dynamically imports GSAP `ScrollTrigger` on scroll/approach (`focusin` uncover + depth/counter scrub + `MotionProvider` pause fallback).
  - `src/components/process/ProcessTrack.tsx` + `attachProcessTrackMotion.ts` — dynamically imports GSAP `ScrollTrigger` + `gsap.matchMedia()` near `#process` (`scaleX` desktop / `scaleY` mobile) integrated with `MotionProvider`.
  - `src/components/contact/ContactForm.tsx` & `TurnstileWidget.tsx` — Production project enquiry form (`useMagnetic` submit CTA, jitless Zod validation, deferred interaction-triggered Cloudflare Turnstile widget with `role="group"` & `pagehide`/`pageshow` bf-cache cleanup, same-`submissionId` retry preservation, input preservation across errors, `<noscript>` direct-contact fallback, and zero client storage/query leaks).
  - `src/app/api/contact/route.ts` & `src/lib/server/` (`server-only`) — Node.js `POST /api/contact` pipeline enforcing `application/json`, `16 KB` ceiling, strict `Origin` / `Sec-Fetch-Site`, `TRUSTED_PROXY_PLATFORM` verified IP extraction, fail-closed config resolution, Upstash Redis per-IP + global sliding-window rate limits + owner-locked atomic Lua 3-state deduplication (`pending`/`ambiguous`/`delivered`), Cloudflare Turnstile `siteverify`, escaped HTML/plain-text Resend delivery with `Idempotency-Key` & deterministic timestamps, `Cache-Control: no-store`, and non-PII structured logs.
  - `src/lib/motion.tsx` (`MotionProvider`), `SiteNav.tsx` (`usePathname` cross-route `prefetch={false}` links + `.nav--case`), `BackToTopLink.tsx`, `HeroSculptureLazy.tsx` (post-load idle dynamic import), `HeroSculpture.tsx`, `HeroPauseButton.tsx`, `MagneticLink.tsx` (Next.js `<Link>` for internal routes), `IstClock.tsx`.

## 4. Service-to-Technology Explorer Mechanics

`ServicesExplorer.tsx` renders zero layout shift across state transitions:
1. All six service buttons and six tool rows stay statically laid out in CSS Grid (`svc__body`), with `tools` sticky at `top: 104px`.
2. Selecting a row updates React state (`sel`), triggering `.is-on` classes, `aria-pressed`, and `aria-live="polite"` without changing geometry.
3. While on screen (`useAnimationLoop` with `stopWhenPaused` + cached `prepCanvas`), `ServicesExplorer` caches live anchor coordinates across steady frames (recomputing only on selection change, scroll, or resize) and paints dashed lime cubic bézier curves (`[6, 8]` dash, `-t * 40` offset, `6px` end squares). When `paused` is true, `t` freezes while frame redraws keep curves synced to sticky scroll and newly clicked rows.

## 5. Creative Playground Canvas Lifecycle (`src/lib/motion.tsx`, `src/lib/particles.ts`, `src/lib/ribbon.ts`)

Both experiments share `useAnimationLoop(canvas, frame, !paused, { stopWhenPaused: true, wakeKey })` plus `prepCanvas`:
- **Viewport & Visibility Culling**: `IntersectionObserver` (`rootMargin: '100px'`) and `document.visibilitychange` halt all continuous `requestAnimationFrame` loops when off-screen or in background tabs, and reset `last = performance.now()` on wake to prevent frame-delta spikes.
- **Demand-Driven Paused Rendering (`stopWhenPaused`)**: When `MotionProvider` `paused` is `true`, continuous rAF loops stop completely (`0` idle frames). Changing sliders, form, text, resizing via `ResizeObserver`, or moving the pointer (`GeometryLab`) wakes a single `requestAnimationFrame` tick via `wakeKey` / `wake()` to update the settled static frame.
- **Typography & Bounded Particle Field (`ParticleText`)**: `KineticType` reads `getComputedStyle(canvas).fontFamily` (resolving hashed `next/font/local` `Space Grotesk`) and awaits `document.fonts.load('700 100px ...')`. Text is capped at `18` characters and sampled with step `Math.max(3, Math.round(fs / 30))`, morphing existing particles on edits (`!settle`) or spawning directly at home coordinates when paused/reduced (`settle`).

## 6. V1 Section Cleanup & Isolation

- Task 04 replaced V1 `Projects` (deleting `sections/Projects.tsx` and `ui/ProjectCard.tsx`).
- Task 05 replaced V1 `About` and `Services`, and removed redundant V1 `CapabilityMarquee` and `WhyWorkWithMe` sections along with unreferenced `sections/CapabilityMarquee.tsx`, `sections/WhyWorkWithMe.tsx`, `ui/ServiceCard.tsx`, `data/services.ts`, and `types/service.ts`.
- Task 07 replaced V1 `Process`, `Contact`, and `Footer`, removed V1 `FAQ`, removed `.legacy-v1` and `src/app/styles/legacy-sections.css`, and deleted unreferenced V1 primitives/data/types (`ui/Button.tsx`, `ui/Container.tsx`, `ui/ScrollReveal.tsx`, `ui/ScrollToTop.tsx`, `ui/Section.tsx`, `ui/SectionHeading.tsx`, `ui/SectionLabel.tsx`, `data/*`, `types/*`).
- `docs/new/**` remains excluded in `tsconfig.json` and `eslint.config.mjs`.
