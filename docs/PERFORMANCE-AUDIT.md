# Performance Audit & Optimization Report (Task 11)

This document summarizes the measured runtime, bundle, image, and main-thread performance profiling and optimizations completed across **Ronit Khorjuvekar Portfolio V2 (`Concept D — Digital Craftsmanship`)**.

> [!NOTE]
> **Measurement Scope & Conditions**: All Lighthouse benchmarks below were captured locally using Lighthouse `12.8.2` (simulated Config B production build `SITE_URL="https://ronitkhorjuvekar.dev"`, `SITE_INDEXABLE="true"` against local `next start`, 3 runs per route/form-factor -> median). Simulated mobile results reflect Lighthouse's Lantern Moto G Power (`4x` CPU slowdown, Slow 4G network) model and synthetic `TBT` (Total Blocking Time); real-user field telemetry (`CrUX`, `LCP`, `INP`, `CLS`) can only be observed after production traffic is live.

---

## 1. Before vs. After Lighthouse 3-Run Medians

| Target (`next start` Config B) | Baseline Perf -> Final Perf | Baseline A11y -> Final | Baseline BP -> Final | Baseline SEO | FCP (Base -> Final) | LCP (Base -> Final) | TBT (Base -> Final) | Speed Index (Base -> Final) | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` Desktop | `100` -> **`100`** | `93` -> **`100`** | `100` -> **`100`** | `100` -> **`100`** | `400.4 ms` -> `410.3 ms` | `709.7 ms` -> `694.8 ms` | `0 ms` -> `2.0 ms` | `718.3 ms` -> `654.3 ms` | `0` |
| `/` Mobile | `70` -> **`76`** *(runs: 76, **91**, 69)* | `93` -> **`100`** | `100` -> **`100`** | `100` -> **`100`** | `1,468.4 ms` -> `1,146.1 ms` | `4,277.8 ms` -> **`3,286.6 ms`** | `479.2 ms` -> `657.8 ms` *(run 2: `197 ms`)* | `5,035.8 ms` -> **`1,717.4 ms`** | `0` |
| `/work/only-test-series` Desktop | `100` -> **`100`** | `96` -> **`100`** | `100` -> **`100`** | `100` -> **`100`** | `368.8 ms` -> **`290.0 ms`** | `663.6 ms` -> **`630.3 ms`** | `32.5 ms` -> **`0 ms`** | `673.7 ms` -> **`384.0 ms`** | `0` |
| `/work/only-test-series` Mobile | `78` -> **`90`** | `96` -> **`100`** | `100` -> **`100`** | `100` -> **`100`** | `1,426.3 ms` -> **`794.1 ms`** | `3,822.7 ms` -> **`2,842.9 ms`** | `351.0 ms` -> **`267.0 ms`** | `4,309.9 ms` -> **`931.2 ms`** | `0` |
| `/work/the-kerala-table` Desktop | *Baseline not run* -> **`100`** | **`100`** | **`100`** | **`100`** | `206.3 ms` | `608.0 ms` | `0 ms` | `297.3 ms` | `0` |
| `/work/the-kerala-table` Mobile | *Baseline not run* -> **`94`** | **`100`** | **`100`** | **`100`** | `903.4 ms` | `2,943.3 ms` | `149.9 ms` | `915.0 ms` | `0` |
| `/work/practice-architects` Desktop | *Baseline not run* -> **`100`** | **`100`** | **`100`** | **`100`** | `282.8 ms` | `642.2 ms` | `3.0 ms` | `414.0 ms` | `0` |
| `/work/practice-architects` Mobile | *Baseline not run* -> **`85`** | **`100`** | **`100`** | **`100`** | `759.4 ms` | `2,918.7 ms` | `404.9 ms` | `1,488.7 ms` | `0` |
| `/work/only-education` Desktop | *Baseline not run* -> **`100`** | **`100`** | **`100`** | **`100`** | `451.3 ms` | `726.7 ms` | `10.5 ms` | `572.8 ms` | `0` |
| `/work/only-education` Mobile | *Baseline not run* -> **`89`** | **`100`** | **`100`** | **`100`** | `1,035.2 ms` | `3,050.9 ms` | `247.5 ms` | `1,172.5 ms` | `0` |

### Key Bundle & Transfer Deltas Observed
- **Case Study Client JS (`CaseStudyMotion`)**: Replaced eager `gsap` + `ScrollTrigger` + `@gsap/react` (`129,539 B` chunk + `40.8 ms` forced reflow on hydration) with a **`1,023 B`** zero-GSAP native `IntersectionObserver` + `WeakSet` reveal (`-99.2%` on `CaseStudyMotion`; total direct JS transfer on `/work/*` reduced to **`152,476 B`**).
- **Homepage Client JS**: Dynamic code-splitting of GSAP ScrollTrigger (`attachProjectStackMotion.ts` & `attachProcessTrackMotion.ts`) kept **`118,758 B`** of raw GSAP/ScrollTrigger chunks (`2a3iml0rheide.js`, `04s0sdy-i_vwo.js`, `2fl6bt5w2owmq.js`, `18j9ciupj2nra.js`) completely out of initial HTML/startup transfer (**`198,380 B`** transferred vs ~`248 KB` pre-split).
- **Homepage Mobile Speed Index & LCP**: Speed Index fell **`5,035.8 ms -> 1,717.4 ms` (`-65.9%`)** and Mobile LCP improved by nearly a full second (`4,277.8 ms -> 3,286.6 ms`) across 3-run medians (while local Windows headless CPU variance during HTML parse caused run-to-run `home_mobile` scores between `69`, `76`, and `91` [with `TBT` `197 ms` in run 2 and `112 ms` / `91` in clean standalone diagnostic checks]).

---

## 2. Bottlenecks Found & Engineering Fixes Applied

### A. Hero Paint Delay & Canvas Scheduling (`Hero.tsx`, `HeroSculptureLazy.tsx`, `HeroSculpture.tsx`, `HeroPauseButton.tsx`, `concept-d.css`)
- **Finding**: Baseline Hero headline lines (`.ln > span`) started translated `108%` outside `overflow: hidden` boxes with `.15s` / `.28s` / `.41s` staggered CSS animation delays (`Render Delay` dominated mobile LCP `4,277.8 ms`), while `HeroPauseButton` was exported from `HeroSculpture.tsx`, pulling `ribbon.ts` into the synchronous Hero entry. `HeroSculpture` also ran `knockRectsFor()` (`getBoundingClientRect()` ×5) on every `requestAnimationFrame` tick (`Style & Layout: 2,170.8 ms`).
- **Fix**:
  - Split `HeroPauseButton` into `src/components/hero/HeroPauseButton.tsx` and kept `HeroSculpture` loaded dynamically inside `HeroSculptureLazy.tsx` (yielding initial paint + browser idle via `requestAnimationFrame` + `requestIdleCallback(..., { timeout: 1400 })` with `80 ms` fallback when `requestIdleCallback` is absent).
  - Replaced delayed off-screen Hero entrance keyframes with immediately visible `dHeroSettle` (`translateY(14px -> 0)`) and `dHeroFade` (`opacity: .92 -> 1`) while keeping below-the-fold `.mline > span` scroll reveals (`dRise`).
  - Cached `[data-knock]` measurements in `HeroSculpture.tsx` (`knockCacheRef`) invalidated cleanly on `ResizeObserver`, `document.fonts.ready`, and initial settle instead of querying DOM geometry per animation frame.

### B. Canvas Forced Reflows, Mobile DPR & Frame Pacing (`canvas.ts`, `ribbon.ts`, `motion.tsx`, `ServicesExplorer.tsx`)
- **Finding**: `prepCanvas()` called `cv.getBoundingClientRect()` unconditionally at 60fps, causing forced reflows under Lighthouse mobile CPU throttling, and Hero's 60fps `Path2D` software rasterization saturated Chromium's main thread.
- **Fix**:
  - Updated `src/lib/canvas.ts` (`prepCanvas`) to cache `DOMRect` per `<canvas>` in a `WeakMap` invalidated by passive `scroll`/`resize` listeners and a shared `ResizeObserver` (`0` forced reflows during steady animation frames).
  - Capped mobile `< 700 px` DPR at `1.2` (`2.0` desktop), lowered `PRESETS.heroSmall.N` from `150` to `120`, and added `minFrameMs: () => (window.innerWidth < 700 ? 32 : 0)` in `useAnimationLoop` with compensated rotational spin increment (`+0.0024`) so mobile draws ~30fps at identical visual angular velocity.
  - Updated `ServicesExplorer.tsx` to cache connector anchor coordinates across steady frames, invalidate on scroll/resize/selection, and enable `stopWhenPaused: true`.

### C. GSAP Dynamic Loading (`ProjectStack.tsx`, `attachProjectStackMotion.ts`, `ProcessTrack.tsx`, `attachProcessTrackMotion.ts`)
- **Finding**: Even with `next/dynamic` (`ssr: true`), `ProjectStack` and `ProcessTrack` imported `gsap`, `gsap/ScrollTrigger`, and `@gsap/react` statically and woke up after `280–320 ms`, executing `gsap.ticker` and `ScrollTrigger.refresh()` while the visitor was still at `y = 0`.
- **Fix**:
  - Removed all static GSAP imports from `ProjectStack.tsx` and `ProcessTrack.tsx`.
  - Extracted `src/components/work/attachProjectStackMotion.ts` (loaded dynamically only once `window.scrollY > 16`, a section hash is targeted, or `IntersectionObserver` detects `#work` entering scroll proximity) and `src/components/process/attachProcessTrackMotion.ts` (loaded via `IntersectionObserver` `rootMargin: '900px 0px'`, `#process`/`#contact` hash, or `scrollY > 2200`).
  - CSS `position: sticky` card stacking and `@supports (animation-timeline: view())` continue working seamlessly prior to dynamic GSAP attachment and with JavaScript disabled.

### D. Case Study Bundle & Cross-Route Prefetch (`CaseStudyMotion.tsx`, `concept-d-case-study.css`, `SiteNav.tsx`, `SiteFooter.tsx`, `CaseStudyHero.tsx`, `CaseStudyCTA.tsx`, `CaseStudyNext.tsx`, `MagneticLink.tsx`)
- **Finding**: `/work/only-test-series` loaded GSAP solely for subtle `y: 18 -> 0` entrances and eagerly prefetched `/` (`427 KB` homepage JS) via cross-route `<Link href="/#...">` anchors.
- **Fix**: Rewrote `CaseStudyMotion.tsx` with native `IntersectionObserver` + CSS `data-cs-state="waiting" | "shown"` transitions (keeping initial `opacity: 1`), added `prefetch={false}` on cross-route `/#...` navigation/CTA links, and tightened `sizes` attributes in `DeviceFrame.tsx`, `CaseStudyHero.tsx`, and `CaseStudyExperience.tsx` alongside adding `512` to `images.imageSizes` in `next.config.ts`.

### E. Third-Party Turnstile Deferral & `bf-cache` (`TurnstileWidget.tsx`, `ContactForm.tsx`)
- **Finding**: Eagerly fetching Cloudflare Turnstile on initial homepage paint loaded third-party JS upfront and left a live third-party iframe active during navigation (`bf-cache` blocker).
- **Fix**: Defer Turnstile script injection until form interaction (`onFocusCapture`, `onPointerDownCapture`, prompt click, or submit) and tear down the widget iframe on `pagehide` while re-mounting cleanly on `pageshow` (`event.persisted`).

---

## 3. Known Remaining Constraints & Trade-offs
1. **Mobile `LCP` (`2.84 s – 3.29 s`) & `unused-javascript`**: Under Lighthouse's Slow 4G (`1.6 Mbps`, `150 ms` RTT) model, self-hosted `Space Grotesk` / `Manrope` / `IBM Plex Mono` `.woff2` files and Next/React client runtime JS (`092r-mewpaf3q.js`, `24pmacv9f6q9n.js`) still dominate mobile element render timing (~`80%` render delay vs `17–22 ms` local TTFB), and below-fold interactive SSR components remain inside initial client chunk manifests. We intentionally preserved SSR markup accessibility, self-hosted font fidelity, and interactive functionality rather than stripping Canvas art or hiding SSR sections behind blank spinners.
2. **Legacy Polyfill Audit (`legacy-javascript`)**: Next.js `16.4.6` ships baseline ES compatibility helpers (`~13–14 KiB`) flagged by Lighthouse as legacy JavaScript.
3. **Scroll Image Aspect Ratio (`uses-responsive-images`)**: Homepage `kerala-scroll.webp` (`1600×4000` scrollable preview cropped inside `scard__view`) triggers Lighthouse's pixel-ratio area heuristic despite `w=512` / `w=640` delivery, because scrolling captures require vertical headroom for the 7-second hover preview.
4. **Unused Legacy Directory (`public/images/`)**: `8` unreferenced legacy placeholder files remain on disk in `public/images/` (not requested by any route; candidate for safe cleanup after owner review).
