# Repository Architecture

## 1. Tech Stack

- **Framework**: Next.js `16.3.4` (App Router, Turbopack build)
- **UI Library**: React `19.2.8` / React DOM `19.2.8`
- **Language**: Strict TypeScript (`^5`)
- **Styling**: Tailwind CSS `^4` (`@theme` tokens in `src/app/globals.css`) + layered Concept D CSS
- **Scroll & Motion**: `gsap` (`^3.15.1`) + `@gsap/react` (`^2.1.2`), custom Canvas 2D renderers (`src/lib/ribbon.ts`, `ServicesExplorer.tsx`), CSS `animation-timeline: view()`, and `MotionProvider` (`src/lib/motion.tsx`)
  - *Excluded by design*: No Three.js / React Three Fiber, no Lenis or extra smooth-scroll libraries, no Framer Motion.

## 2. Directory Structure

```text
public/
├── images/
└── work/                        # 18 curated project screenshots (.webp)
src/
├── app/
│   ├── fonts/                   # Self-hosted .woff2 fonts + OFL licenses
│   ├── styles/
│   │   ├── concept-d.css        # Base Concept D nav, hero, about, services & motion rules
│   │   ├── concept-d-work.css   # Selected Work sticky stack, rail & card themes
│   │   └── legacy-sections.css  # Temporary scoped isolation for remaining V1 sections
│   ├── favicon.ico
│   ├── globals.css              # Tailwind v4 @theme tokens + @layer components imports
│   ├── layout.tsx               # next/font/local setup, metadata, .d wrapper, MotionProvider
│   └── page.tsx                 # SiteNav, Hero, SelectedWork, About, Services, isolated .legacy-v1
├── components/
│   ├── hero/                    # Hero (Server), HeroSculptureLazy, HeroSculpture, HeroPauseButton
│   ├── layout/                  # SiteNav (Client), Footer (temporary V1)
│   ├── work/                    # SelectedWork, ProjectStack, ProjectCard, DeviceFrame
│   ├── services/                # ServicesExplorer (Client), TechnologyExplorer
│   ├── sections/                # Concept D About & Services; remaining V1 Process, FAQ, Contact
│   └── ui/                      # Concept D primitives (IstClock, MagneticLink) + V1 primitives
├── content/
│   ├── profile.ts               # Centralized Concept D profile, portrait & About copy
│   ├── projects.ts              # Concept D Featured Work data (projects 01–05)
│   └── services.ts              # Concept D Services (01–06) & capability mapping
├── data/                        # Retained V1 data for remaining Process, FAQ, Footer
├── lib/
│   ├── canvas.ts                # DPR-capped canvas helper & viewport culling
│   ├── motion.tsx               # MotionProvider (#d-root.is-paused sync), useReducedMotion, useAnimationLoop
│   ├── ribbon.ts                # Canvas 2D torus-knot ribbon renderer & text knock-out
│   ├── useMagnetic.ts           # Pointer-follow magnetic button/link hook
│   └── utils.ts                 # Shared `cn` helper
└── types/                       # Retained V1 TypeScript interfaces
```

## 3. Server vs. Client Boundaries

Content and static markup remain server-rendered; `"use client"` is limited to components requiring DOM APIs, GSAP, Canvas 2D, or `MotionProvider`:

- **Server Components**:
  - `src/components/hero/Hero.tsx` — Hero editorial copy and server layout wrapper.
  - `src/components/work/SelectedWork.tsx`, `ProjectCard.tsx`, `DeviceFrame.tsx` — Featured Work cards and screenshots.
  - `src/components/sections/About.tsx` — `#about` section fed from `src/content/profile.ts` (renders configurable `next/image` or approved 4:5 placeholder).
  - `src/components/sections/Services.tsx` — `#services` editorial header wrapping interactive `<ServicesExplorer />`.
- **Client Components (`"use client"`)**:
  - `src/components/services/ServicesExplorer.tsx` (+ `TechnologyExplorer.tsx` helper) — manages selected service (`01`–`06`), pointer/focus/click/keyboard navigation (`ArrowUp`/`ArrowDown` + `aria-pressed` + `aria-controls`), and `useAnimationLoop`-driven Canvas 2D bézier connectors (culled when off-screen or hidden on mobile, frozen under global pause / reduced motion).
  - `src/components/work/ProjectStack.tsx` — CSS `position: sticky` + GSAP `ScrollTrigger` depth/counter scrub + `focusin` uncover + `MotionProvider` pause fallback.
  - `src/lib/motion.tsx` (`MotionProvider`), `SiteNav.tsx`, `HeroSculptureLazy.tsx`, `HeroSculpture.tsx`, `HeroPauseButton.tsx`, `MagneticLink.tsx`, `IstClock.tsx`.

## 4. Service-to-Technology Explorer Mechanics

`ServicesExplorer.tsx` renders zero layout shift across state transitions:
1. All six service buttons and six tool rows stay statically laid out in CSS Grid (`svc__body`), with `tools` sticky at `top: 104px`.
2. Selecting a row updates React state (`sel`), triggering `.is-on` classes, `aria-pressed`, and `aria-live="polite"` without changing geometry.
3. On each viewport-visible animation frame (`useAnimationLoop` + `prepCanvas`), `ServicesExplorer` reads live bounding boxes of the selected row and each mapped `<li>` in `TechnologyExplorer` and paints dashed lime cubic bézier curves (`[6, 8]` dash, `-t * 40` offset, `6px` end squares). When `paused` is true, `t` freezes while frame redraws keep curves synced to sticky scroll and newly clicked rows.

## 5. V1 Section Cleanup & Isolation

- Task 04 replaced V1 `Projects` (deleting `sections/Projects.tsx` and `ui/ProjectCard.tsx`).
- Task 05 replaced V1 `About` and `Services`, and removed redundant V1 `CapabilityMarquee` and `WhyWorkWithMe` sections along with unreferenced `sections/CapabilityMarquee.tsx`, `sections/WhyWorkWithMe.tsx`, `ui/ServiceCard.tsx`, `data/services.ts`, and `types/service.ts`.
- Only `Process`, `FAQ`, `Contact`, and `Footer` remain inside `.legacy-v1` on `src/app/page.tsx`.
- `docs/new/**` remains excluded in `tsconfig.json` and `eslint.config.mjs`.
