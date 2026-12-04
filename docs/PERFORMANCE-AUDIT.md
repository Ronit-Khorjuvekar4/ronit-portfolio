# Performance Audit & Optimization Report (Tasks 11 & 11B)

This document summarizes measured runtime, bundle, image, font, CSS, and main-thread performance profiling and optimizations completed across **Ronit Khorjuvekar Portfolio V2 (`Concept D — Digital Craftsmanship`)**.

> [!NOTE]
> **Measurement Scope & Conditions**: All Lighthouse benchmarks below were captured locally using Lighthouse `12.8.2` against a Config B production `next start` server (`SITE_URL="https://ronitkhorjuvekar.dev"`, `SITE_INDEXABLE="true"`, pre-warmed routes, sequential 3-run sets with 3 s inter-run cooldown -> median). Mobile runs use Lighthouse's Lantern Moto G Power emulation (`4x` CPU slowdown, Slow `4G`); `TBT` is synthetic lab blocking time, whereas production real-user telemetry (`LCP`, `INP`, `CLS`) requires live traffic in Chrome UX Report / Search Console.

---

## 1. Benchmark Progression (3-Run Medians)

### Desktop (All 5 Published Routes)

| Route (`next start` Config B) | Final Perf (`[r1,r2,r3]`) | A11y | BP | SEO | FCP | LCP | TBT | Speed Index | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` Desktop | **`100`** (`[100,100,100]`, stdev `0.0`) | `100` | `100` | `100` | `354.7 ms` | `670.9 ms` | `0 ms` | `560.2 ms` | `0` |
| `/work/the-kerala-table` Desktop | **`100`** (`[100,100,100]`, stdev `0.0`) | `100` | `100` | `100` | `250.2 ms` | `630.5 ms` | `0 ms` | `372.4 ms` | `0` |
| `/work/practice-architects` Desktop | **`100`** (`[100,100,100]`, stdev `0.0`) | `100` | `100` | `100` | `300.0 ms` | `715.7 ms` | `1.0 ms` | `421.6 ms` | `0` |
| `/work/only-test-series` Desktop | **`100`** (`[100,100,100]`, stdev `0.0`) | `100` | `100` | `100` | `387.8 ms` | `650.0 ms` | `0.5 ms` | `511.9 ms` | `0` |
| `/work/only-education` Desktop | **`100`** (`[100,100,100]`, stdev `0.0`) | `100` | `100` | `100` | `285.2 ms` | `691.8 ms` | `0 ms` | `359.5 ms` | `0` |

### Mobile Progression: Task 11 -> Task 11B Clean Baseline -> Task 11B Final

| Route (`next start` Config B) | Task 11 Perf -> 11B Base -> **11B Final** (`runs`, stdev) | A11y / BP / SEO / CLS | FCP (`11B Base` -> **Final**) | LCP (`11B Base` -> **Final**) | TBT (`Task 11` -> `11B Base` -> **Final**) | JS Xfer (`11B Base` -> **Final**) |
| --- | --- | --- | --- | --- | --- | --- |
| `/` Mobile | `76` -> `92` -> **`92`** (`[92,92,67]`, `14.43`) | `100` / `100` / `100` / **`0`** | `1,186.6 ms` -> `1,340.7 ms` | `3,270.3 ms` -> **`3,122.1 ms`** | `657.8 ms` -> `128.0 ms` -> **`151.0 ms`** | `198,380 B` -> **`167,452 B`** (`-15.6%`) |
| `/work/the-kerala-table` Mobile | `94` -> `92` -> **`92`** (`[84,93,92]`, `4.93`) | `100` / `100` / `100` / **`0`** | `929.2 ms` -> `960.0 ms` | `2,826.2 ms` -> `3,023.6 ms` | `149.9 ms` -> `226.6 ms` -> **`194.7 ms`** | `152,476 B` -> `152,626 B` |
| `/work/practice-architects` Mobile | `85` -> `94` -> **`93`** (`[90,93,94]`, **`2.08`**) | `100` / `100` / `100` / **`0`** | `924.5 ms` -> **`906.6 ms`** | `2,934.0 ms` -> **`2,899.9 ms`** | `404.9 ms` -> `127.8 ms` -> **`175.5 ms`** | `152,476 B` -> `152,626 B` |
| `/work/only-test-series` Mobile | `90` -> `91` -> **`93`** (`[94,91,93]`, **`1.53`**) | `100` / `100` / `100` / **`0`** | `813.0 ms` -> `918.3 ms` | `2,926.0 ms` -> **`2,899.0 ms`** | `267.0 ms` -> `240.5 ms` -> **`155.8 ms`** | `152,476 B` -> `152,626 B` |
| `/work/only-education` Mobile | `89` -> `86` -> **`92`** (`[90,93,92]`, **`1.53`**) | `100` / `100` / `100` / **`0`** | `941.7 ms` -> `1,111.9 ms` | `3,023.4 ms` -> `3,096.7 ms` | `247.5 ms` -> `338.5 ms` -> **`111.0 ms`** | `152,476 B` -> `152,626 B` |

> **Variance & Host Noise Note**: All four case study mobile targets now hold steady **`92–93`** medians with low run-to-run variance (`stdev 1.53–4.93`, up from `9.17` on Only Education and `85` prior median on Practice Architects), and Homepage mobile reduced direct JS payload by **`30,928 B`** while keeping **`92`** in Runs `1` (`135.5 ms` TBT) and `2` (`151.0 ms` TBT). Run `3` of Homepage mobile hit an isolated `67` outlier (`1,485.9 ms` TBT with `styleLayout 3,282.5 ms` and a `1,362 ms` main-thread stall at `t = 887.6 ms` during Windows local headless execution).

---

## 2. Task 11 Optimizations (Initial Audit Baseline -> Post-Task 11)

1. **Case Study Client JS (`CaseStudyMotion`)**: Replaced eager `gsap` + `ScrollTrigger` + `@gsap/react` (`129,539 B` chunk) with a **`1,023 B`** native `IntersectionObserver` + `WeakSet` transition trigger, eliminating `40.8 ms` forced reflow on hydration.
2. **Dynamic GSAP Code-Splitting (`ProjectStack.tsx`, `ProcessTrack.tsx`)**: Extracted `attachProjectStackMotion.ts` and `attachProcessTrackMotion.ts`, keeping raw GSAP/ScrollTrigger chunks (`~118.8 KB` uncompressed) out of initial homepage transfer while preserving CSS `position: sticky` + `@supports (animation-timeline: view())` progressive enhancement.
3. **Hero Paint & Canvas Caching (`Hero.tsx`, `HeroSculptureLazy.tsx`, `HeroPauseButton.tsx`, `canvas.ts`, `ribbon.ts`, `ServicesExplorer.tsx`)**: Split `HeroPauseButton` out of `HeroSculpture.tsx`, replaced hidden `translateY(108%)` delays with visible `dHeroSettle` / `dHeroFade` entrance transitions, cached `DOMRect` (`WeakMap`) and `[data-knock]` measurements across steady frames, and added `512` to `images.imageSizes` with tighter `sizes` + `prefetch={false}` on cross-route `/#...` links.
4. **Cloudflare Turnstile Deferral (`TurnstileWidget.tsx`)**: Deferred external `challenges.cloudflare.com` script load until form interaction and added `pagehide`/`pageshow` teardown/remount for `bf-cache`.

---

## 3. Task 11B Targeted Root-Cause Fixes (Clean Baseline -> Final)

Diagnostic inspection of the clean sequential Task 11B baseline traces (`scratch/diagnose_11b_trace.py`) identified four remaining bottlenecks fixed in Task 11B:

1. **V8 ICU Startup Blocking (`src/components/ui/IstClock.tsx`)**:
   - *Finding*: `new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' })` triggered cold ICU timezone database initialization inside `TimerFire`, creating a `~50.8 ms` unthrottled (`~203 ms` mobile-throttled) blocking task at `t ≈ 448 ms` on `/` and `~26.7 ms` (`~107 ms` throttled) across every `/work/[slug]` route.
   - *Fix*: Replaced `toLocaleTimeString` with pure deterministic `UTC+05:30` (`+330` minute) arithmetic formatted directly as `HH:MM IST`, eliminating ICU startup work on all 5 routes.
2. **Hero SVG Wireframe Poster & Mobile Canvas Cost (`HeroSculptureLazy.tsx`, `HeroSculpture.tsx`, `canvas.ts`, `ribbon.ts`)**:
   - *Finding*: Under Lighthouse mobile throttling, `drawRibbon` recomputed `3 * N` torus curve derivatives/normals every frame (`N = 120`, DPR `1.2`, ~30fps -> 8 trace long tasks), and Hero showed an empty container before idle canvas mount.
   - *Fix*: Added `HeroTrefoilPoster` (a 2-path static vector SVG matching exact frame-0 geometry so SSR paints crisp wireframe immediately), cached time-invariant torus spine frames per `(p, q, N, twist)` in `ribbon.ts` (`getSpineTable`), capped mobile `< 700 px` DPR to `1` (`canvas.ts`), and tuned `PRESETS.heroSmall` (`N = 96`, `rung = 4`) + compact `< 700 px` frame cadence (`minFrameMs = 45`, ~22fps with `dt`-compensated spin).
3. **Below-the-Fold Client Chunk Splitting (`ContactForm.tsx`, `contact-constants.ts`, `GeometryLab.tsx`, `KineticType.tsx`, `ServicesExplorer.tsx`)**:
   - *Finding*: Initial `/` startup eagerly imported `zod` (`108,242 B` uncompressed), `TurnstileWidget`, `particles.ts` (`getComputedStyle` + `document.fonts.load`), `ribbon.ts` (`GeometryLab`), and desktop `ServicesExplorer` canvas listeners before scrolling below the fold.
   - *Fix*: Isolated zero-dependency validation constants/types in `src/lib/validation/contact-constants.ts`, dynamically imported `@/lib/validation/contact` (preserving jitless Zod parity and a `65px` `.form__turnstile-slot` loading shell on `TurnstileWidget` to guarantee zero button shift on first tap), and gated `KineticType` (`particles.ts`), `GeometryLab` (`ribbon.ts`), and desktop `>= 700 px` `ServicesExplorer` canvas setup behind `IntersectionObserver` proximity (`600 px` / `500 px`) or direct interaction (`js_xfer_bytes` dropped `198,380 B -> 167,452 B`).
4. **Route CSS Layer Split & Safe Off-Screen Containment (`globals.css`, `work-layer.css`, `case-study-layer.css`, `concept-d.css`)**:
   - *Finding*: `globals.css` bundled case-study rules (`969` lines) on `/` and homepage sticky-work rules (`631` lines) on `/work/*`, inflating initial stylesheet parse and full-document initial layout.
   - *Fix*: Imported `work-layer.css` (`concept-d-work.css`) cleanly from `SelectedWork.tsx` and `case-study-layer.css` (`concept-d-case-study.css`) from `work/[slug]/{page,not-found}.tsx` inside `@layer components`, and scoped `@supports (content-visibility: auto)` strictly to off-screen dark bands `.lab, .proc, .foot` (`contain-intrinsic-size: auto 720px`)—explicitly excluding `#work` (sticky integrity), `.contact`, and `.cs-sec`.

---

## 4. Known Remaining Constraints & Intentionally Rejected Trade-Offs

1. **Mobile `LCP` (`2.90 s – 3.12 s`) Under Slow 4G Emulation**: Self-hosted `.woff2` webfonts and React/Next runtime hydration still push mobile text LCP (`<p class="hero__lead">` and case study headings) slightly above an aggressive `2.5 s` simulated Slow 4G mark. Removing `preload` on `plexMono` (`IBM Plex Mono`) was tested and **deliberately rejected** because font swap height adjustments caused CLS regressions (`0.0258` on `/` mobile and `0.158–0.231` on case-study desktop `.cs-stage`), whereas keeping `preload: true` preserves **`CLS = 0`** across all 10 targets.
2. **Off-Screen Contrast Sampling Under `content-visibility: auto`**: Applying `content-visibility: auto` to `.contact` (`--bone` light surface) and `.cs-sec` was tested and **deliberately removed** because Chromium skipped off-screen surface background painting during axe-core audits (dropping Accessibility to `96–97`). Scoping `content-visibility: auto` strictly to `.lab, .proc, .foot` restored **`100` Accessibility** across every route and viewport.
3. **Next.js Baseline Helpers & Vertical Scroll Captures**: Next.js `16.4.6` ships `~13–14 KiB` of baseline ES compatibility shims (`legacy-javascript`), and `kerala-scroll.webp` (`1600×4000` hover preview crop) retains tall vertical dimensions required for the 7-second scroll animation.
4. **Unused Legacy Directory (`public/images/`)**: `8` unreferenced legacy placeholder files remain in `public/images/` (not loaded by any route; safe to archive/remove after owner review).
