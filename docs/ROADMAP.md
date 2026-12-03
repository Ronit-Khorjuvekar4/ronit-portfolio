# Concept D Integration Roadmap

Branch: `new-design` (work isolated from `main`; no commits, merges, or deployments performed without explicit approval).

## Completed Milestones

### Task 03 — Concept D Foundation, Navigation & Hero
- Established Concept D colour palette, Tailwind v4 `@theme` tokens (`src/app/globals.css`), and `src/app/styles/concept-d.css`.
- Configured self-hosted typography (`Space Grotesk`, `Manrope`, `IBM Plex Mono`) in `src/app/fonts/` via `next/font/local`.
- Implemented `MotionProvider` (`src/lib/motion.tsx`), `IstClock`, `MagneticLink` / `useMagnetic`, accessible `SiteNav` (desktop + mobile dialog), and `Hero` with Canvas 2D interactive torus-knot ribbon sculpture (`src/lib/ribbon.ts`) and global motion pause/resume toggle.
- Copied all 18 real project screenshots into `public/work/` and isolated legacy V1 sections under `.legacy-v1` (`src/app/styles/legacy-sections.css`).

### Task 04 — Scroll-Driven Project Showcase (`#work`)
- Installed `gsap` (`^3.15.1`) and `@gsap/react` (`^2.1.2`) and imported `src/app/styles/concept-d-work.css` into `@layer components`.
- Implemented `src/content/projects.ts` (`01`–`05`), `SelectedWork.tsx`, `ProjectCard.tsx`, `DeviceFrame.tsx`, and `ProjectStack.tsx` (CSS `position: sticky` + GSAP `ScrollTrigger` scrub, right-margin progress rail, 7s hover/focus scroll, `focusin` uncover, responsive fallbacks, reduced-motion, and pause toggle).
- Removed superseded V1 `Projects.tsx` and `ui/ProjectCard.tsx` and verified desktop/tablet/mobile/reduced-motion/pause/no-JS playback.

### Task 05 — About, Services & Technology Explorer (`#about`, `#services`)
- Created `src/content/profile.ts` (configurable `4:5` portrait placeholder, editorial copy, three work principles, positioning statement, and `4+` years experience) and `src/content/services.ts` (services `01`–`06` and six illustrative technologies).
- Replaced V1 `About` with Concept D Server Component `src/components/sections/About.tsx` (ivory `.about.light`, `.portrait.rv` crop-mark frame, `.principles`, `.statement` lime band).
- Implemented Server `src/components/sections/Services.tsx` + Client `src/components/services/ServicesExplorer.tsx` & `TechnologyExplorer.tsx` with hover/focus/click/tap/keyboard (`ArrowUp`/`ArrowDown`) selection, `aria-pressed` + `aria-controls` + `aria-live="polite"`, crisp `8px` (`flex: none`) active markers, and Canvas 2D animated dashed lime bézier connectors (hidden `<=699px` in favour of inline tool lists).
- Synced `MotionProvider` global pause state to `#d-root.is-paused` for `.about` and `.svc` CSS transitions/scroll reveals and fixed `SiteNav` upward-scroll reveal (`prevY` closure fix).
- Placed `<About />` and `<Services />` outside `.legacy-v1` in `src/app/page.tsx` and removed superseded V1 `CapabilityMarquee`, `WhyWorkWithMe`, `ServiceCard`, `data/services.ts`, and `types/service.ts` (leaving `Process`, `FAQ`, `Contact`, and `Footer` in `.legacy-v1`).
- Validated via `typecheck`, `lint`, `next build`, `git diff --check`, and headless Chromium QA across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844` (with touch emulation), `360×740`, `320×640`, reduced motion, global pause, no-JS, and Hero/Selected Work regressions.

### Task 06 — Interactive Creative Playground (`#lab`)
- Ported `ParticleText` engine into `src/lib/particles.ts` (`Space Grotesk 700` offscreen canvas sampler with bounded `18`-char input and empty-string handling).
- Added optional `stopWhenPaused` + `wakeKey` support in `src/lib/motion.tsx` (`useAnimationLoop`) and updated `#d-root.is-paused` CSS rules for `.lab` reveals and buttons.
- Created `src/components/playground/ExperimentControls.tsx`, `GeometryLab.tsx` (reusing `src/lib/ribbon.ts`, `Trefoil` / `Cinquefoil` / `Lattice`, `Twist 0–8`, `Width 10–90`, `Reset`), `KineticType.tsx` (`Your words` up to 18 chars, `Repel` / `Attract` / `Swirl`, `Scatter`, resolved `next/font/local` stack via `getComputedStyle(canvas).fontFamily`), and Server Component `src/components/sections/Playground.tsx` (with `<noscript>` honest JS-disabled fallback).
- Placed `<Playground />` directly after `<Services />` outside `.legacy-v1` on `src/app/page.tsx`.
- Validated via `typecheck`, `lint`, `next build`, `git diff --check`, and headless Chromium QA across `1440×900`, `1280×800`, `1024×768`, `1440×600`, `768×1024`, `390×844` (with touch emulation & scroll-over-stage verification), `360×740`, `320×640`, off-screen/hidden-tab culling, global pause, reduced motion, no-JS fallback, and Hero/Work/About/Services regressions.

### Task 07 — Process, Contact, Footer & Final V1 Cleanup
- Implemented `src/content/process.ts`, Client `src/components/process/ProcessTrack.tsx` (GSAP `ScrollTrigger` + `gsap.matchMedia()` progress bar for desktop `scaleX`, mobile `scaleY`, tablet 2×2 track hidden, `MotionProvider` static full fallback, and non-JS CSS view-timeline support), and Server `src/components/sections/Process.tsx` (`#process`).
- Implemented `src/content/contact.ts`, `src/components/contact/FormField.tsx`, Client `src/components/contact/ContactForm.tsx` (strict typed validation, inline `aria-invalid` / `aria-describedby` errors, first-invalid focus, preserved user values, honest prototype preview disclosure, zero network/storage leaks, and safe `method="post"` + `<noscript>` direct-contact fallback), and Server `src/components/sections/Contact.tsx` (`#contact`).
- Implemented `src/components/layout/SiteFooter.tsx` and Client `src/components/layout/BackToTopLink.tsx` (motion-aware smooth/instant top scroll, verified `#work`/`#about`/`#services`/`#contact`/Email/WhatsApp links, non-link social placeholders, oversized `ronit.` `.foot__mark` without overflow).
- Removed both `.legacy-v1` wrappers in `src/app/page.tsx`, dropped `legacy-sections.css` from `src/app/globals.css`, and deleted obsolete V1 files (`legacy-sections.css`, `Footer.tsx`, `FAQ.tsx`, legacy `ui/*`, `data/*`, `types/*`) while preserving reusable utilities and assets.
- Note on local milestone history on `new-design`: Task 04 and Task 05 share commit `042106f` (`next few sections`) rather than having separate commits.
- Validated via `typecheck`, `lint`, `next build`, `git diff --check`, and Playwright headless Chromium QA against `next start` across all 9 responsive viewports (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×740`, `320×640`, `1440×600`), reduced motion, global pause, no-JS, and full homepage regression.

### Task 08 — Individual Project Case Study Pages (`/work/[slug]`)
- Extended `src/content/projects.ts` and created `src/content/case-studies.ts` as a single typed source of truth covering projects `01`–`05` (`published: true` for `01`–`04`, `published: false` for `Yes It's Pawsible`).
- Recaptured verified live screenshots for Only Education (`oe-desktop.webp`, `oe-mobile.webp`, `oe-scroll.webp`, `oe-screen-1.webp`) synced to the loaded S3 logo GIF with popups dismissed, replacing earlier blank-logo captures.
- Built the reusable Concept D case study template (`CaseStudyHero`, `CaseStudyOverview`, `CaseStudyCapabilities`, `CaseStudyExperience`, `CaseStudyOutcomes`, `CaseStudyCTA`, `CaseStudyNext`, `CaseStudyMotion`), scoped styles (`src/app/styles/concept-d-case-study.css`), SSG route `src/app/work/[slug]/page.tsx` (`dynamicParams = false`, `generateStaticParams`), and styled 404 boundary (`src/app/work/[slug]/not-found.tsx` + `src/app/not-found.tsx`).
- Refined `CaseStudyHero` device stage into a compact vertically centered side-by-side two-column layout (`minmax(0, 1fr) minmax(0, 0.28fr)` on desktop/tablet, desktop-first stacked on mobile, `.cs-stage--single` without mobile frame) and added `.nav--case .brand` contrast pill on nested routes.
- Updated `SiteNav.tsx`, `SiteFooter.tsx` (`homePrefix`), and `MagneticLink.tsx` for seamless cross-route navigation (`/#work`, `/#about`, `/#services`, `/#contact`) and enabled homepage `"View Case Study →"` CTAs on published cards `01`–`04`.
- Validated via `typecheck`, `lint`, `next build`, `git diff --check`, and Playwright QA against `next start` across all 4 published `/work/[slug]` routes, HTTP 404 checks (`/work/yes-its-pawsible`, unknown slug), all 9 responsive widths (`1920` down to `320px`), reduced motion, no-JS, keyboard nav, and full homepage regression.

### Task 09 — Functional Contact Backend & Lead Generation (`POST /api/contact`)
- Implemented shared Zod v4 validation schema, strict object parsing, payload bounds, and API contract types (`src/lib/validation/contact.ts`), synced cleanly with `src/content/contact.ts`.
- Implemented `server-only` backend modules (`src/lib/server/`) and `src/app/api/contact/route.ts` (`runtime = 'nodejs'`, `force-dynamic`, `Cache-Control: no-store`): strict `application/json` (`415`) and `16 KB` body ceiling (`413`), `Sec-Fetch-Site` / `Origin` checks (`403`), fail-closed `disabled`/`mock`/`live` mode resolution (`mock` strictly blocked under `NODE_ENV === 'production'`), SHA-256 IP-hashed Upstash Redis sliding-window rate limiting (`429` + `Retry-After`) & submission deduplication lock (`409`), Cloudflare Turnstile `siteverify`, CRLF/HTML-escaped Resend owner notification with `idempotencyKey` and zero auto-replies (`503` on failure/outage), and non-PII structured logging.
- Updated `src/components/contact/ContactForm.tsx` with `src/components/contact/TurnstileWidget.tsx`, non-intrusive honeypot field, duplicate-submit lock, accessible `success`/`error`/`unavailable`/`rate-limited` state banners preserving inputs on failures and clearing only on `200`, updated `src/app/styles/concept-d.css`, preserved `<noscript>` fallback, and added `.env.example` (`!.env.example` in `.gitignore`).
- Added automated unit & Route Handler suite (`tests/contact.test.ts` runnable via `npm test`) and setup documentation (`docs/CONTACT-SETUP.md`). Live credentials and live inbox verification remain pending owner provisioning.

### Task 09B — Live Contact Integrations & Inbox Verification
- Configured live `.env.local` credentials for Cloudflare Turnstile, Resend (`CONTACT_FROM_EMAIL`), and Upstash Redis without exposing secrets or client leaks.
- Verified Turnstile widget rendering, `POST /api/contact` live Gmail delivery, `Reply-To` header alignment, and Upstash Redis sliding-window rate limiting / dedup locks.

### Task 10 — Technical SEO, Structured Data & Search Visibility
- Conducted baseline SEO audit on `next start` (`/` missing canonical/OG/JSON-LD and hero `<h1>` space separation; missing `/sitemap.xml`, `/robots.txt`, branded icons).
- Created centralized site/SEO configuration (`src/content/site.ts`, `src/lib/seo/config.ts`) enforcing strict HTTPS validation on `SITE_URL`, fail-closed `noindex, nofollow, nocache` defaults when unconfirmed, and automatic `VERCEL_ENV=preview` / `IS_PREVIEW` overrides even if `SITE_INDEXABLE="true"` is inherited.
- Configured HTTP `X-Robots-Tag: noindex, nofollow, noarchive` in `next.config.ts` permanently on `/api/:path*` and across `/:path*` when non-indexable.
- Implemented `src/lib/seo/metadata.ts` (`buildRootMetadata`, `buildHomeMetadata`, `buildCaseStudyMetadata`), `src/app/sitemap.ts`, `src/app/robots.ts`, and sanitized Schema.org JSON-LD graphs (`src/lib/seo/structured-data.ts` + `src/components/seo/JsonLd.tsx`: `WebSite`, `Person`, `ProfilePage`, 6x `Service` on `/`; `Person`, `WebPage`, `CreativeWork`, `BreadcrumbList` on `/work/[slug]`).
- Built branded Concept D favicons (`src/app/icon.svg`, multi-frame `src/app/favicon.ico`, `src/app/apple-icon.png`) and five `1200×630` Open Graph PNGs (`public/og/*.png`).
- Fixed Hero `<h1>` word-boundary spacing (`"I build websites with character."`) without visual changes, added visible case study breadcrumbs (`Home / {study.title}`), added `tests/seo.test.ts`, ran Config A/B/Preview verification + initial Lighthouse audit (`/` `99`/`90` Perf, `100` SEO; `/work/only-test-series` `100`/`78` Perf, `100` SEO), and documented launch procedures in `docs/SEO-SETUP.md`.

### Task 11 — Performance, Security, Accessibility & Final Quality Assurance
- Upgraded `next` & `eslint-config-next` to `16.4.6` (`npm audit --json` = `0` vulnerabilities from baseline `12`) and added production HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, enforced static `Content-Security-Policy`) in `next.config.ts`.
- Hardened `POST /api/contact` with `TRUSTED_PROXY_PLATFORM` verified IP extraction (`vercel`, `cloudflare`, `reverse-proxy`, fail-closed `none` in production), `40`/`1 h` global sliding-window rate limiting, and atomic owner-locked 3-state Lua email idempotency (`pending` / `ambiguous` / `delivered`) preserving `submittedAtIso` and client `submissionId` across retries (`tests/contact.test.ts` `8/8`, total `13/13`), plus `z.config({ jitless: true })`.
- Split `HeroPauseButton` out of `HeroSculpture`, replaced Hero `translateY(108%)` delays with immediately visible `dHeroSettle` / `dHeroFade`, deferred `HeroSculptureLazy` until post-load idle, cached canvas & knock-out geometry (`canvas.ts`, `HeroSculpture`, `ServicesExplorer`), capped mobile canvas DPR (`1.2`) and frame cadence (`~30 fps`), and dynamically split GSAP out of initial Homepage bundles (`attachProjectStackMotion.ts`, `attachProcessTrackMotion.ts`).
- Replaced GSAP in `CaseStudyMotion.tsx` (`129,539 B`) with a `1,023 B` native `IntersectionObserver` + CSS transitions, added `prefetch={false}` on cross-route `/#...` links, added `512` to `images.imageSizes`, tightened responsive image `sizes`, deferred Cloudflare Turnstile until form interaction with `pagehide`/`pageshow` bf-cache cleanup, fixed Turnstile container ARIA (`role="group"`), and lifted `.foot__mark` contrast (`#5F625B`).
- Verified across Chromium, Firefox, WebKit, all 10 responsive viewports (`0 px` overflow), reduced motion, no-JS, keyboard focus restore, Config A/B/Preview SEO checks, and 3-run median Lighthouse suites (`100` Accessibility, `100` Best Practices, `100` SEO, `0` CLS across all 10 targets; `100` Desktop Perf on all 5 routes; `85–94` Case Study Mobile Perf); documented in `docs/PERFORMANCE-AUDIT.md`, `docs/SECURITY-AUDIT.md`, `docs/ACCESSIBILITY-AUDIT.md`, and `docs/LAUNCH-CHECKLIST.md`.

### Task 11B — Final Mobile Performance Optimization & Pre-Launch Regression
- Eliminated cold V8 ICU timezone overhead in `IstClock.tsx` via pure `UTC+05:30` (`+330` minute) arithmetic across Homepage and Case Studies.
- Added static frame-0 Trefoil wireframe SVG (`HeroTrefoilPoster`) in `HeroSculptureLazy.tsx`, cached time-invariant torus spine frames in `ribbon.ts`, capped mobile `< 700 px` DPR to `1` (`canvas.ts`), and paced compact `< 700 px` `HeroSculpture` frames at `45 ms` (`~22 fps` with `dt`-compensated spin).
- Split zero-dependency validation constants (`src/lib/validation/contact-constants.ts`) from Zod and deferred Zod + `TurnstileWidget` (with `65 px` `.form__turnstile-slot` loading shell), `KineticType` (`particles.ts`), `GeometryLab` (`ribbon.ts`), and desktop `ServicesExplorer` canvas setup until viewport proximity or interaction (`/` JS transfer reduced `198,380 B -> 167,452 B`).
- Split route CSS cleanly via `@layer components` (`work-layer.css` / `case-study-layer.css`) and scoped `@supports (content-visibility: auto)` strictly to off-screen dark bands `.lab, .proc, .foot`, preserving `100` Accessibility and `0` CLS while bringing **all 5 published pages to `92–93` Mobile Performance and `100 / 100 / 100 / 100` Desktop**.
- Aligned `SETTLED_LOCK_TTL_SECONDS` in `src/lib/server/rate-limit.ts` from `600 s` to `86400 s` (`24 h`) to match Resend's full `Idempotency-Key` retention window.

## Upcoming Milestones (Owner Confirmation & Launch Follow-Ups)

- **Owner Production & Domain Launch (`docs/LAUNCH-CHECKLIST.md`)**: Confirm final custom HTTPS domain, set `SITE_URL` + `SITE_INDEXABLE="true"` (and optional `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION`) in Vercel Production env vars, verify custom Resend sender domain + `CONTACT_ALLOWED_ORIGINS` + `TURNSTILE_ALLOWED_HOSTNAMES` (and `TRUSTED_PROXY_PLATFORM` outside Vercel), redeploy, submit `/sitemap.xml` in Search Console & Bing Webmaster Tools, and run live device & screen-reader smoke checks.
- **Pending Owner Content Assets**: Supply `Yes It's Pawsible` live URL/screenshots before publishing `/work/yes-its-pawsible`, upload `4:5` About portrait, supply verified social URLs (`LinkedIn`, `GitHub`, `Instagram`), and confirm granular per-project roles, stack specifics, and verified outcomes.
- **Optional Cleanup & Disclosure**: Remove unused legacy placeholder files in `public/images/` (`8` files) and consider adding a concise Privacy / Data Notice modal explaining Turnstile, Upstash SHA-256 rate-limiting, and Resend enquiry delivery.
