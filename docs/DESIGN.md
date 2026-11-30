# Concept D — Design System ("Digital Craftsmanship")

This portfolio uses **Concept D — Digital Craftsmanship**, frozen from the approved developer handoff in `docs/new/ronit-concept-d-handoff-final/ronit-concept-d-handoff/`.

> [!IMPORTANT]
> The approved visual design, typography, spacing, section order, button treatments, project card composition, and animation timings are frozen. Do not reinterpret or redesign Concept D.

## 1. Colour Palette

### Core Palette
- **Ink**: `#101110`
- **Ivory**: `#F3F3EC`
- **Lime**: `#D2FA75`
- **Surface**: `#222420`

### Project Card Brand Themes (`src/app/styles/concept-d-work.css`)
Each Featured Work card applies its client-specific theme via `--c-bg`, `--c-fg`, and `--c-accent`:

| Order | Project | Selector | `--c-bg` | `--c-fg` | `--c-accent` |
| --- | --- | --- | --- | --- | --- |
| `01` | The Kerala Table | `.scard--kerala` | `#1E3326` | `#F3EEDF` | `#D4AE5A` |
| `02` | Practice Architects | `.scard--practice` | `#ECEBE7` | `#111111` | `#111111` |
| `03` | Only Test Series | `.scard--ots` | `#3337B4` | `#F5F5FF` | `#F6CB72` |
| `04` | Only Education | `.scard--oe` | `#EE7D23` | `#101110` | `#101110` |
| `05` | Yes It's Pawsible | `.scard--paws` | `#2E2620` | `#F3EEE6` | `#E3C9A0` |

## 2. Typography

Fonts are self-hosted in `src/app/fonts/` (`.woff2` with bundled OFL licenses) and loaded via `next/font/local` in `src/app/layout.tsx`:
- **Display / Headings**: `Space Grotesk`
- **Body**: `Manrope`
- **Technical / Meta / Index**: `IBM Plex Mono`

## 3. Section Specifications Implemented

### Navigation (`SiteNav`) & Hero (`#top`)
- **SiteNav**: Single-row desktop navigation (`Work`, `About`, `Services`, `Let's Talk`), live IST indicator (`IstClock`), magnetic CTA, scroll hide/reveal (`> 520px`), and accessible mobile modal drawer (`#d-menu`).
- **Hero**: Full-viewport dark section with interactive Canvas 2D torus-knot ribbon sculpture (`HeroSculpture`), `[data-knock]` luminance knock-out, and `MotionProvider` pause/resume control.

### Selected Work (`#work`)
- **Heading**: `Less talking.` / `More building.`
- **Placement**: Immediately after `<Hero />`.
- **Card Composition**: Left metadata/title/description/feature chips/verified CTA (`Case Study` omitted while `caseStudyUrl` is `null`); right desktop browser frame (`16:10` with 7s hover/focus vertical scroll across full-page WebP captures) + overlapping mobile phone frame (`DeviceFrame`), or explicit `.ph` pending placeholders for `05 — Yes It's Pawsible`. Closing CTA links `#contact`.

### About (`#about`, Ivory `#F3F3EC`)
- **Label & Headline**: `(02) ABOUT` — `Curious by nature.` / `Creative by choice.` inside `.rail-head` with light/bold weight contrast.
- **Editorial Layout (`.about__body`)**:
  - **Left (`4` cols desktop / `5` cols tablet)**: `4:5` portrait figure (`.portrait.rv`) bordered by four `22px` corner crop marks (`.cm`), caption `RONIT KHORJUVEKAR — MUMBAI`, configurable via `profile.portrait.src` in `src/content/profile.ts` (renders striped `.portrait__frame` placeholder until a high-resolution `4:5` photo is supplied).
  - **Right (`7` cols desktop/tablet)**: Positioning lead, bio paragraph, and 3-column numbered principles (`i — Listen` / `Business first`, `ii — Shape` / `A point of view`, `iii — Build` / `Made to last`).
  - **Bottom Statement Bar (`.statement`)**: `Beautiful on the outside.` / `Powerful under the hood.` (bottom lime highlighter band on bold line) paired with right-aligned `4+` / `YEARS OF SOFTWARE DEVELOPMENT`.

### Services & Technology Explorer (`#services`, Ink `#101110`)
- **Label & Headline**: `(03) SERVICES` — `Good ideas deserve` / `great websites.` (`dim` second line) inside `.sec-head`.
- **Two-Column Layout (`>=700px`)**:
  - **Left (`8` cols desktop / `7` cols tablet)**: Six interactive `<button className="srow">` controls (`01`–`06`) separated by hairline rules (`--on-ink-line`). Selecting via hover, focus, click/tap, or `ArrowUp`/`ArrowDown` sets `aria-pressed="true"`, lime index number, ivory title shifted `12px` right (on tablet/desktop), without changing row height or shifting layout.
  - **Right (`3` cols desktop / `4` cols tablet, `position: sticky; top: 104px`)**: `TechnologyExplorer` (`#svc-tools-panel`) listing all six capabilities (`Next.js`, `Node.js`, `Python`, `MySQL`, `AI Integration & Automation`, `Technical SEO`). Active capabilities show a `2px` lime left rail, crisp `8px × 8px` (`flex: none`) lime square marker, bright ivory label, and screen-reader status; inactive capabilities dim subtly while remaining legible.
  - **Canvas Overlay (`.svc__map`)**: Animated dashed lime cubic bézier curves (`dash [6, 8]`, `lineDashOffset = -t * 40`, `6px` square anchors) connecting the active service row to each mapped tool on every frame.
- **Mobile (`<=699px`)**: Hides `.svc__map` and `aside.tools`, displaying client-friendly `TYPICAL TOOLS: ...` inline inside each full-width tap row and disabling horizontal title translation so content never wraps unexpectedly or overflows.

## 4. Responsive, Accessibility & Motion Summary

- **Breakpoints**: Desktop `>=1100px`, Tablet `700–1099px`, Mobile `<=699px`, plus short-viewport `max-height: 620px` stack fallback (`.is-flat`) and viewport-fit mobile sticky toggle (`.is-mstick`).
- **Scroll Reveals**: `#about` portrait (`.rv`) and section `.mline > span` headings use CSS `animation-timeline: view()` inside `@supports`; elsewhere content stays immediately visible.
- **Global Pause (`#d-root.is-paused`) & Reduced Motion (`prefers-reduced-motion: reduce`)**:
  - Hero Pause button syncs `.is-paused` on `#d-root` via `MotionProvider` (`src/lib/motion.tsx`): freezes hero sculpture time `t`, switches Selected Work to `.stack.is-paused` static list, disables `.about` / `.svc` CSS scroll/transition durations (`0.01ms`), and freezes Services dashed bézier flow while keeping static curves updating on row selection.
  - Under `prefers-reduced-motion: reduce`, `MotionProvider` starts paused (`"Resume motion"`) and global CSS disables animations/transitions inside `.d`.
- **No-JS Fallback**: `About`, `Services`, `Hero`, and `SelectedWork` markup/content render server-side (`SelectedWork` uses CSS sticky; all six service rows remain readable).
