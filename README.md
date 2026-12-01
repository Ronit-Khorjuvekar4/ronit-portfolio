# Ronit Khorjuvekar Portfolio (V2 — Concept D · Digital Craftsmanship)

Personal portfolio website for **Ronit Khorjuvekar**, integrating the approved **Concept D — Digital Craftsmanship** design system.

## Tech stack

- **Framework**: Next.js 16.3.4 (App Router) with React 19.2.8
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
```

## Current structure

```text
├── docs/
│   ├── DESIGN.md                    # Concept D design tokens, colours, typography, breakpoints
│   ├── ARCHITECTURE.md              # Next.js App Router, CSS layers, GSAP stack & canvas architecture
│   ├── CONTENT.md                   # Profile, Services, Featured Work & public/work specs
│   ├── ROADMAP.md                   # Completed milestones (Tasks 03–06) and Task 07+ plan
│   ├── home-page/                   # Earlier reference documentation
│   ├── new/                         # Frozen Claude Design Concept D handoff (reference only)
│   └── reference/                   # Earlier reference documentation
public/
├── images/
└── work/                        # 18 curated client project screenshots (.webp)
src/
├── app/
│   ├── fonts/                   # Self-hosted woff2 fonts + OFL licenses
│   ├── styles/
│   │   ├── concept-d.css        # Approved Concept D base stylesheet (nav, hero, about, services, lab)
│   │   ├── concept-d-work.css   # Selected Work sticky stack, rail & project brand themes
│   │   └── legacy-sections.css  # Temporary scoped isolation for remaining V1 sections
│   ├── favicon.ico
│   ├── globals.css              # Tailwind v4 + @theme Concept D tokens + stylesheet imports
│   ├── layout.tsx               # next/font/local variables, metadata, .d wrapper, MotionProvider
│   └── page.tsx                 # Skip link, SiteNav, Hero, SelectedWork, About, Services, Playground, .legacy-v1
├── components/
│   ├── hero/                    # Hero (server), HeroSculptureLazy, HeroSculpture + HeroPauseButton
│   ├── layout/                  # SiteNav (Concept D nav + mobile dialog), Footer (V1 temporary)
│   ├── playground/              # GeometryLab, KineticType & ExperimentControls (Canvas 2D)
│   ├── services/                # ServicesExplorer (Client) & TechnologyExplorer
│   ├── work/                    # SelectedWork, ProjectStack (GSAP), ProjectCard, DeviceFrame
│   ├── sections/                # Concept D About, Services, Playground; V1 Process, FAQ, Contact
│   └── ui/                      # Concept D primitives (IstClock, MagneticLink) + V1 primitives
├── content/
│   ├── profile.ts               # Centralized Concept D profile, portrait config & About copy
│   ├── projects.ts              # Concept D Featured Work data (projects 01–05)
│   └── services.ts              # Concept D Services (01–06) & capability mapping
├── data/                        # Retained V1 content modules for Process, FAQ, Footer
├── lib/
│   ├── canvas.ts                # DPR-capped canvas prep & viewport culling
│   ├── motion.tsx               # useReducedMotion, MotionProvider, useAnimationLoop
│   ├── particles.ts             # Kinetic Type Canvas 2D particle engine
│   ├── ribbon.ts                # Canvas 2D torus-knot ribbon renderer & text knock-out
│   ├── useMagnetic.ts           # Pointer-follow magnetic transform hook
│   └── utils.ts                 # Shared `cn` helper
└── types/                       # Existing TypeScript interfaces
```

## Milestone status

- **Completed (Task 03)**: Global design system, typography (`next/font/local` + OFL licenses), CSS architecture, `MotionProvider`, `IstClock`, `MagneticLink` / `useMagnetic`, `SiteNav` (desktop + accessible mobile menu), and `Hero` with Canvas 2D interactive ribbon sculpture + pause/resume control.
- **Completed (Task 04)**: Selected Work (`#work` — *"Less talking. More building."*) with `gsap` + `@gsap/react` (`ScrollTrigger` scrub + CSS `position: sticky`), right-margin progress rail, `DeviceFrame` / `ProjectCard`, verified `src/content/projects.ts` (`01`–`05`), hover-scroll, keyboard uncover, responsive/reduced-motion/`MotionProvider` pause fallbacks, and removal of superseded V1 `Projects` section.
- **Completed (Task 05)**: Ivory Concept D `About` (`#about` — `src/content/profile.ts`, configurable 4:5 portrait placeholder, principles, `4+` statement), dark `Services` & `TechnologyExplorer` (`#services` — `src/content/services.ts`, `ServicesExplorer` Canvas 2D animated lime bézier connectors, mobile inline tools, `#d-root.is-paused` sync), and removal of superseded V1 `About`, `Services`, `CapabilityMarquee`, and `WhyWorkWithMe` sections.
- **Completed (Task 06)**: Interactive Creative Playground (`#lab` — `GeometryLab` reusing `ribbon.ts`, `KineticType` reusing `ParticleText` with resolved `next/font` typography, shared `stopWhenPaused` offscreen/tab-visibility culling, responsive touch support, and `<noscript>` fallback).
- **Remaining (Task 07+)**: Process, Contact form, Concept D Footer (removing `.legacy-v1` isolation), and `/work/[slug]` case studies once content is finalized.
