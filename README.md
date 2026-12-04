# Ronit Khorjuvekar Portfolio (V2 — Concept D · Digital Craftsmanship)

Personal portfolio website for **Ronit Khorjuvekar**, integrating the approved **Concept D — Digital Craftsmanship** design system.

## Tech stack

- **Framework**: Next.js 16.4.6 (App Router) with React 19.2.8
- **Language**: TypeScript 5 (`strict: true`, `noEmit`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), approved Concept D stylesheet (`src/app/styles/concept-d.css`), and `@theme` tokens (`src/app/globals.css`)
- **Typography**: Self-hosted OFL fonts (`Space Grotesk` 300–700, `Manrope` 200–800, `IBM Plex Mono` 400 & 500) loaded via `next/font/local` (`src/app/fonts/`)
- **Linting & Quality**: ESLint 9 (`eslint-config-next`), TypeScript strict checking
- **Package Manager**: `npm`

## Source of truth

The frozen Concept D developer handoff archive lives at:

`docs/new/ronit-concept-d-handoff-final/ronit-concept-d-handoff/`

Priority order:
1. `prototype/` (HTML, CSS, JavaScript)
2. `docs/` (`component-spec.md`, `responsive-spec.md`, `motion-spec.md`)
3. `design/tokens.json` & `design/tailwind-theme.css`
4. `visual-reference/`
5. `nextjs-reference/`

The production app in `src/` and `public/` has zero runtime dependencies on `docs/new/`.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## Available scripts

```bash
npm run dev        # Start the development server
npm run build      # Create a production build
npm run start      # Serve the production build
npm run lint       # Run ESLint
npm run typecheck  # Run the TypeScript compiler without emitting files
npm run test       # Run automated unit and backend route tests
```

## Current structure

```text
├── docs/
│   ├── DESIGN.md                    # Concept D design tokens, colours, typography, breakpoints
│   ├── ARCHITECTURE.md              # Next.js App Router, CSS layers, lazy GSAP stack, contact API & canvas architecture
│   ├── CONTENT.md                   # Profile, Services, Process, Contact, Featured Work & public/work specs
│   ├── CONTACT-SETUP.md             # Resend, Cloudflare Turnstile, Upstash Redis & trusted proxy setup guide
│   ├── ROADMAP.md                   # Completed milestones (Tasks 03–11) and launch follow-ups
│   ├── SEO-SETUP.md                 # Canonical domain, preview guards, JSON-LD, Search Console & SEO baseline
│   ├── PERFORMANCE-AUDIT.md         # Task 11 profiling, optimizations, bundle deltas & Lighthouse 3-run medians
│   ├── SECURITY-AUDIT.md            # Task 11 dependency audit, HTTP security headers, proxy IP trust & Lua idempotency
│   ├── ACCESSIBILITY-AUDIT.md       # Task 11 accessibility fixes, ARIA/contrast verification & manual caveats
│   ├── LAUNCH-CHECKLIST.md          # Pre-launch verified checks vs. production domain/DNS/content tasks
│   ├── home-page/                   # Earlier reference documentation
│   ├── new/                         # Frozen Claude Design Concept D handoff (reference only)
│   └── reference/                   # Earlier reference documentation
public/
├── images/
├── og/                          # 5 Concept D Open Graph social cards (1200×630 PNG)
└── work/                        # 18 curated client project screenshots (.webp)
src/
├── app/
│   ├── api/contact/route.ts     # Node.js Route Handler (`POST /api/contact`)
│   ├── fonts/                   # Self-hosted woff2 fonts + OFL licenses
│   ├── styles/
│   │   ├── concept-d.css        # Complete Concept D stylesheet across all sections & breakpoints
│   │   ├── concept-d-work.css   # Selected Work sticky stack, rail & project brand themes
│   │   └── concept-d-case-study.css # Scoped /work/[slug] & 404 case study layout rules
│   ├── work/[slug]/             # SSG case study dynamic route (`page.tsx`) & 404 page
│   ├── not-found.tsx            # Root fallback re-exporting Concept D 404 UI
│   ├── apple-icon.png           # Concept D 180×180 touch icon
│   ├── favicon.ico              # Concept D multi-frame r. favicon
│   ├── icon.svg                 # Concept D scalable vector icon
│   ├── robots.ts                # Environment-aware robots.txt rules
│   ├── sitemap.ts               # Dynamic XML sitemap (published routes when indexable)
│   ├── globals.css              # Tailwind v4 + @theme Concept D tokens + stylesheet imports
│   ├── layout.tsx               # next/font/local variables, metadata, .d wrapper, MotionProvider
│   └── page.tsx                 # Skip link, SiteNav, Hero, SelectedWork, About, Services, Playground, Process, Contact, SiteFooter
├── components/
│   ├── case-study/              # CaseStudyHero, Overview, Capabilities, Experience, Outcomes, CTA, Next, Motion
│   ├── contact/                 # ContactForm, TurnstileWidget, FormField & honeypot helper
│   ├── hero/                    # Hero (server), HeroSculptureLazy, HeroSculpture + HeroPauseButton
│   ├── layout/                  # SiteNav (pathname-aware), SiteFooter, BackToTopLink
│   ├── playground/              # GeometryLab, KineticType & ExperimentControls (Canvas 2D)
│   ├── process/                 # ProcessTrack & lazily loaded attachProcessTrackMotion (GSAP ScrollTrigger)
│   ├── seo/                     # JsonLd server renderer (`<script type="application/ld+json">`)
│   ├── services/                # ServicesExplorer (Client) & TechnologyExplorer
│   ├── work/                    # SelectedWork, ProjectStack, attachProjectStackMotion, ProjectCard, DeviceFrame
│   ├── sections/                # Concept D About, Services, Playground, Process, Contact
│   └── ui/                      # Concept D primitives (IstClock, MagneticLink)
├── content/
│   ├── case-studies.ts          # Typed /work/[slug] metadata & verification-safe copy synced with `projects.ts`
│   ├── contact.ts               # Direct links, topic form copy & shared validation re-exports
│   ├── process.ts               # Concept D How I Build section copy & stages (01–04)
│   ├── profile.ts               # Centralized Concept D profile, portrait config & About copy
│   ├── projects.ts              # Concept D Featured Work data & publication gating (projects 01–05)
│   ├── services.ts              # Concept D Expertise (01–06) & stack mapping
│   └── site.ts                  # Centralized SEO baseline (`siteConfig`, locale, verified social links)
├── lib/
│   ├── seo/                     # `config.ts`, `metadata.ts`, and `structured-data.ts` JSON-LD builders
│   ├── server/                  # `server-only` contact handler, Resend email, Turnstile, Upstash rate limiter & env config
│   ├── validation/              # `contact-constants.ts` (zero-dep types/limits) + `contact.ts` (jitless Zod v4 schema)
│   ├── canvas.ts                # DPR-capped canvas prep & viewport culling
│   ├── motion.tsx               # useReducedMotion, MotionProvider, useAnimationLoop
│   ├── particles.ts             # Kinetic Type Canvas 2D particle engine
│   ├── ribbon.ts                # Canvas 2D torus-knot ribbon renderer & text knock-out
│   ├── useMagnetic.ts           # Pointer-follow magnetic transform hook
│   └── utils.ts                 # Shared `cn` helper
tests/
├── contact.test.ts              # Automated Zod, security, Turnstile, Upstash & Resend backend tests
└── seo.test.ts                  # Automated canonical URL, preview guard, metadata, sitemap, robots & JSON-LD tests
```

## Milestone status

- **Completed (Task 03)**: Global design system, typography (`next/font/local` + OFL licenses), CSS architecture, `MotionProvider`, `IstClock`, `MagneticLink` / `useMagnetic`, `SiteNav` (desktop + accessible mobile menu), and `Hero` with Canvas 2D interactive ribbon sculpture + pause/resume control.
- **Completed (Task 04)**: Selected Work (`#work` — *"Less talking. More building."*) with `gsap` + `@gsap/react` (`ScrollTrigger` scrub + CSS `position: sticky`), right-margin progress rail, `DeviceFrame` / `ProjectCard`, verified `src/content/projects.ts` (`01`–`05`), hover-scroll, keyboard uncover, responsive/reduced-motion/`MotionProvider` pause fallbacks, and removal of superseded V1 `Projects` section.
- **Completed (Task 05)**: Ivory Concept D `About` (`#about` — `src/content/profile.ts`, configurable 4:5 portrait placeholder, principles, `4+` statement), dark `Services` & `TechnologyExplorer` (`#services` — `src/content/services.ts`, `ServicesExplorer` Canvas 2D animated lime bézier connectors, mobile inline tools, `#d-root.is-paused` sync), and removal of superseded V1 `About`, `Services`, `CapabilityMarquee`, and `WhyWorkWithMe` sections.
- **Completed (Task 06)**: Interactive Creative Playground (`#lab` — `GeometryLab` reusing `ribbon.ts`, `KineticType` reusing `ParticleText` with resolved `next/font` typography, shared `stopWhenPaused` offscreen/tab-visibility culling, responsive touch support, and `<noscript>` fallback).
- **Completed (Task 07)**: Concept D `Process` (`#process` — GSAP `ScrollTrigger` desktop `scaleX` / mobile `scaleY` timeline), `Contact` (`#contact` — verified direct links + validated prototype enquiry form), `SiteFooter` (`BackToTopLink`, non-link social placeholders, `ronit.` `.foot__mark`), and complete removal of `.legacy-v1` and obsolete V1 files.
- **Completed (Task 08)**: Reusable Concept D `/work/[slug]` SSG case study pages (`the-kerala-table`, `practice-architects`, `only-test-series`, `only-education`; `yes-its-pawsible` unpublished at HTTP 404), horizontal side-by-side banner layout, `.nav--case` contrast pill & cross-route links, verified Only Education recaptured assets, and homepage `"View Case Study →"` CTAs.
- **Completed (Task 09 / 09B)**: Functional contact backend pipeline (`POST /api/contact`, shared Zod v4 validation, Cloudflare Turnstile bot protection, Upstash Redis sliding-window rate limiting & dedup lock, Resend server-only email delivery, fail-closed `disabled`/`mock`/`live` modes, non-intrusive honeypot, updated `ContactForm` UX states, automated backend tests, `.env.example`, and `docs/CONTACT-SETUP.md`), plus live local integration & Gmail delivery verification (`Task 09B`).
- **Completed (Task 10)**: Technical SEO foundation (`src/content/site.ts`, strict `SITE_URL` validation & preview `noindex` / `X-Robots-Tag` safeguards in `src/lib/seo/config.ts` and `next.config.ts`, route metadata & self-referencing canonicals in `src/lib/seo/metadata.ts`, dynamic `sitemap.ts` & `robots.ts`, sanitized Schema.org JSON-LD graphs, branded `r.` favicons, five custom `1200×630` Open Graph PNGs in `public/og/`, hero `<h1>` word-boundary fix, visible case study breadcrumbs, initial Lighthouse audit, and `docs/SEO-SETUP.md`).
- **Completed (Task 11)**: Performance, security, accessibility & cross-browser QA (`next@16.4.6` / `0` npm vulnerabilities, HTTP security headers + static CSP, `TRUSTED_PROXY_PLATFORM` anti-spoofing, global rate-limit cap & owner-locked atomic Lua email idempotency, immediate Hero typography visibility, cached canvas reflows + mobile 30fps throttling, dynamic GSAP loading, zero-GSAP `CaseStudyMotion`, deferred `bf-cache` Turnstile, `100` Accessibility/Best Practices/SEO across all routes, Chromium/Firefox/WebKit 10-viewport QA, and `PERFORMANCE-AUDIT.md`, `SECURITY-AUDIT.md`, `ACCESSIBILITY-AUDIT.md`, `LAUNCH-CHECKLIST.md`).
- **Completed (Task 12A / 12A.1)**: Fixed live honeypot browser-autofill trap (`honeypot.ts`) and verified live `next dev` Gmail delivery (`Task 12A`), then repositioned copy, Expertise (`#services`), How I Build (`#process`), `#contact` (`Name`/`Email`/`Topic`/`Message` with `budget` removed), homepage JSON-LD (`Service` removed), and `public/og/home.png` around a personal developer portfolio showcase (`Task 12A.1`).
- **Remaining (Owner / Post-Deploy)**: Follow `docs/LAUNCH-CHECKLIST.md` — confirm final production HTTPS custom domain (`SITE_URL`) and enable `SITE_INDEXABLE="true"`, verify custom domain Resend SPF/DKIM/DMARC + Turnstile hostnames + `CONTACT_ALLOWED_ORIGINS` (and `TRUSTED_PROXY_PLATFORM` if outside Vercel), submit `/sitemap.xml` in Search Console / Bing Webmaster Tools, test on physical devices & screen readers, and supply pending owner content (`Yes It's Pawsible` assets/URL, `4:5` About portrait, verified social URLs, granular roles/outcomes).
