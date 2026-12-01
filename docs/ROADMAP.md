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

## Upcoming Milestones (Not Started)

### Task 07+ — Process, Contact, Footer & Final V1 Cleanup
- Integrate **Process** timeline/methodology section (replacing V1 `Process` & removing V1 `FAQ`).
- Integrate **Contact** section (with live backend endpoint once confirmed) and **Concept D Footer**, then remove `.legacy-v1`, `src/app/styles/legacy-sections.css`, and remaining V1 data/components.
- Complete pending assets (`4:5` About portrait, `Yes It's Pawsible` URL & captures, `Only Education` navbar logo recapture, social links, `/work/[slug]` case studies).
