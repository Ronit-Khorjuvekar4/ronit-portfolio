# AGENTS.md — rules for Codex / coding agents building RONIT Concept D

The design is **approved and frozen**. Your job is to implement it, not to improve it.

## Source of truth (in this order)
1. `prototype/index.html` + `prototype/css/*.css` + `prototype/js/*.js` — open `prototype/index.html` in a browser to see and
   use every interaction. Markup, class names, copy and behaviour are final.
2. `docs/responsive-spec.md`, `docs/component-spec.md`, `docs/motion-spec.md`, `design/tokens.json`.
3. `visual-reference/*.jpg` — expected renders at 1440 / 768 / 390 and key states.
4. `nextjs-reference/` — a verified Next.js 16 + TypeScript + Tailwind v4 + GSAP port. Start from it.

## Hard rules
- Do not change colours, fonts, sizes, spacing, copy, section order, breakpoints or animation values.
- Do not add colours/sizes/easings that are not in `design/tokens.json`.
- Do not port the superseded rules in `concept-d.css` (`.proj*`, `.pair`, `.stage*`, `.pv--*`, `.toggle`, `.oe*`, `.shot*`,
  `.paws*`, `.tag`, `.marquee`).
- Selected Work: CSS `position: sticky` for the stack; GSAP ScrollTrigger only scrubs scale/shade/counter.
  **Never** use ScrollTrigger `pin`, scroll hijacking or smooth-scroll libraries.
- Keep every reduced-motion fallback (`prefers-reduced-motion: reduce`) and the hero Pause control.
- Keep the ribbon text knock-out (`data-knock`) so the sculpture never hurts headline readability.
- Do not invent contact details, social links, testimonials, client logos, statistics or role labels. Placeholders stay
  placeholders until Ronit supplies the real thing (README §10).
- The contact form must not pretend to send. Keep the "Prototype" note until a real backend exists.

## Definition of done
- Page heights at 1440×900 / 768×1024 / 390×844 with reduced motion match the prototype (12,591 / 13,432 / 15,337px).
- Visual diff against `prototype/index.html` is limited to font rasterisation and image resampling.
- Stack values at 1440×900 with card 3 stuck: card 1 scale 0.934 / shade 0.50, card 2 0.950 / 0.42.
- No console errors, no horizontal overflow at 360px, `tsc --noEmit` clean, `next build` succeeds.
