# AI Agent Context & Instruction Manual (`agent.md`)

Welcome to the **Ronit Khorjuvekar Portfolio** repository. This document serves as the core context, architectural reference, and instruction manual for AI agents (such as Claude Code, Codex, or Jules) working on this codebase.

---

## 1. High-Level Project Summary

This project is a personal portfolio website for **Ronit Khorjuvekar**, a freelance website developer. The site is a responsive, single-page web application designed to present services, showcase featured projects, explain the freelance process, answer common questions, build trust, and drive client inquiries.

Key goals of the project:
- Provide a clean, modern visual identity with high performance and accessibility.
- Present clear calls-to-action (CTAs) for prospective clients.
- Maintain content separately from presentation so copy and project lists can be updated easily.

---

## 2. Tech Stack

- **Framework**: Next.js 16 (App Router) with React 19 and React DOM 19
- **Language**: TypeScript 5 (configured with `strict: true` and `noEmit`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), custom theme definitions in `globals.css`
- **Fonts**: `next/font/google` loading **Manrope** (sans-serif) and **Instrument Serif** (accent italic serif)
- **Linting & Quality**: ESLint v9 (`eslint-config-next`), TypeScript strict checking (`tsc --noEmit`)
- **Package Manager**: `npm`

---

## 3. File Structure Overview

```text
ronit-portfolio/
├── docs/                       # Design assets, inspiration, and reference HTML files
│   ├── home-page/              # HTML mockups & desktop visuals
│   └── reference/              # Visual design inspiration
├── public/                     # Static assets
│   ├── favicon.ico
│   ├── hero/                   # SVG mockups for desktop and mobile hero preview
│   └── images/                 # Project thumbnail images & placeholders
├── src/
│   ├── app/                    # Next.js App Router root
│   │   ├── favicon.ico
│   │   ├── globals.css         # Tailwind v4 theme, font variables, keyframes & reset
│   │   ├── layout.tsx          # Root layout setting font variables & metadata
│   │   └── page.tsx            # Single-page layout composing all sections
│   ├── components/
│   │   ├── layout/             # Global layout components (Navbar, Footer)
│   │   ├── sections/           # Page sections (Hero, Services, About, Projects, etc.)
│   │   └── ui/                 # Reusable UI primitives (Button, Container, Section, etc.)
│   ├── data/                   # Static structured content (site, projects, services, faq, process, navigation)
│   ├── lib/                    # Shared utility functions (e.g., `cn` class helper)
│   └── types/                  # TypeScript interfaces and domain type definitions
├── .gitignore
├── AGENTS.md                   # Auto-managed Next.js agent rules header
├── agent.md                    # Core context & instruction manual for AI agents (this file)
├── CLAUDE.md                   # Agent reference pointer
├── eslint.config.mjs           # ESLint v9 flat configuration
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies and npm scripts
├── postcss.config.mjs          # PostCSS configuration for Tailwind CSS
└── tsconfig.json               # TypeScript configuration with `@/*` path alias
```

---

## 4. Core Architectural Decisions

1. **Decoupled Content & Data Layer**:
   - All text, project entries, service descriptions, FAQs, navigation links, and site metadata reside in `src/data/`.
   - Data files use TypeScript `satisfies` or `as const` assertions against types in `src/types/` to maintain strict type safety.

2. **Server Components First**:
   - Page sections in `src/components/sections/` default to React Server Components (RSC) unless interactivity (state, browser APIs, event listeners) is required.
   - Client components explicitly declare `"use client"` at the top (e.g., `Navbar.tsx`, `FAQ.tsx`, `ScrollToTop.tsx`).

3. **Single-Page Anchor Navigation**:
   - Smooth anchor scrolling is enabled globally.
   - Section IDs (`#top`, `#services`, `#work`, `#about`, `#process`, `#faq`, `#contact`) correspond to navigation targets in `src/data/navigation.ts`.

4. **Tailwind CSS v4 & CSS Variables**:
   - Design tokens (colors, typography, containers, borders, border-radii) are defined in `@theme` and `:root` within `src/app/globals.css`.
   - Semantic color utility classes are used throughout (e.g., `bg-background`, `text-primary`, `bg-accent`, `text-muted`).

5. **Reusable UI Component System**:
   - Structural layout is standard across sections using `<Section>`, `<Container>`, `<SectionHeading>`, and `<SectionLabel>`.
   - Dynamic buttons and links are unified in `src/components/ui/Button.tsx`.

---

## 5. Coding Guidelines & Constraints

### TypeScript & Code Quality
- **Strict Mode**: Ensure full strict type checking without `any`.
- **Path Aliases**: Always use `@/*` for imports inside `src/` (e.g., `import { Button } from "@/components/ui/Button";`).
- **Component Declarations**: Use named function exports (`export function ComponentName()`).
- **Verification**: Run `npm run typecheck` and `npm run lint` before committing changes.

### Styling & CSS
- Favor Tailwind CSS classes over custom CSS rules.
- Maintain responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`).
- Always test desktop and mobile layouts for visual overflow or clipping (`overflow-x: clip`).
- Respect reduced motion settings (`@media (prefers-reduced-motion: reduce)`).

### Component & File Conventions
- Place new UI primitives in `src/components/ui/`.
- Place new page sections in `src/components/sections/`.
- Place new data or content models in `src/data/` and `src/types/`.
- Keep component props typed using explicit `type` or `interface` declarations.

### Available Scripts
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Run production build
npm run lint       # Run ESLint check
npm run typecheck  # Run TypeScript typechecker
```
