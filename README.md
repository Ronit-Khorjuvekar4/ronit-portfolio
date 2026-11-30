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
public/
├── images/
└── work/                        # Real client project screenshots (.webp)
src/
├── app/
│   ├── fonts/                   # Self-hosted woff2 fonts + OFL licenses
│   ├── styles/
│   │   ├── concept-d.css        # Approved Concept D stylesheet (minus superseded work v1 rules)
│   │   └── legacy-sections.css  # Temporary scoped isolation for V1 sections below the Hero
│   ├── favicon.ico
│   ├── globals.css              # Tailwind v4 + @theme Concept D tokens + stylesheet imports
│   ├── layout.tsx               # next/font/local variables, metadata, .d wrapper, MotionProvider
│   └── page.tsx                 # Skip link, SiteNav, Concept D Hero, isolated V1 sections
├── components/
│   ├── hero/                    # Hero (server), HeroSculptureLazy, HeroSculpture + HeroPauseButton
│   ├── layout/                  # SiteNav (Concept D nav + mobile dialog), Footer (V1 temporary)
│   ├── sections/                # Temporarily retained V1 sections isolated under .legacy-v1
│   └── ui/                      # Concept D primitives (IstClock, MagneticLink) + V1 primitives
├── data/                        # Existing V1 content modules
├── lib/
│   ├── canvas.ts                # DPR-capped canvas prep & viewport culling
│   ├── motion.tsx               # useReducedMotion, MotionProvider, useAnimationLoop
│   ├── ribbon.ts                # Canvas 2D torus-knot ribbon renderer & text knock-out
│   ├── useMagnetic.ts           # Pointer-follow magnetic transform hook
│   └── utils.ts                 # Shared `cn` helper
└── types/                       # Existing TypeScript interfaces
```

## Milestone status

- **Completed (Task 03)**: Global design system, typography (`next/font/local` + OFL licenses), CSS architecture, `MotionProvider`, `IstClock`, `MagneticLink` / `useMagnetic`, `SiteNav` (desktop + accessible mobile menu), and `Hero` with Canvas 2D interactive ribbon sculpture + pause/resume control.
- **Remaining (Task 04+)**: Selected Work (`ProjectStack` + `ProjectCard` with `gsap` & `@gsap/react` and `concept-d-work.css`), About, Services explorer, Playground (`GeometryLab` + `KineticType`), Process, Contact form, and Concept D Footer (removing `.legacy-v1` isolation).
