# Component specification — RONIT Concept D (approved)

For each component: where it lives, its markup and props, its states and its sizes. Class names are the ones in
`prototype/css/*.css`; keep them (or reproduce them exactly with utilities). The Next.js files named here are in
`nextjs-reference/`. Visual board: `specs/components.html` / `specs/components.png`.

Legend: **S** = server component (no JS), **C** = client component.

---

## Buttons and links

| Variant | Class | Colours (rest → hover) | Size |
|---|---|---|---|
| Primary | `.btn.btn--lime` | lime bg, ink text → ivory bg | min-height 56px, padding 0 26px, Space Grotesk 500 17px, radius 2px |
| Ghost (on dark) | `.btn.btn--ghost` | transparent, ivory 42% border → ivory bg, ink text | same |
| Ink (on lime) | `.btn.btn--ink` | ink bg, lime text → #222420 bg | same (form submit: full width, 64px, 19px, label left / arrow right) |
| Line (on light) | `.btn.btn--line` | ink 50% border → ink bg, ivory text | same |
| Small | `.btn--sm` | — | 48px, padding 0 18px, 16px |
| Nav CTA | `.btn.btn--lime.nav__cta` | as primary | 46px, padding 0 18px, 16px (mobile 15px, no arrow) |
| Text link | `.link` | 1px underline 10px above the bottom; hover: underline wipes out to the right | 48px tall, 17px |
| Card solid | `.sbtn.sbtn--solid` | card fg bg, card bg text → lime bg, ink text | 50px, padding 0 20px, 16px |
| Card line | `.sbtn.sbtn--line` | card line border → card fg bg, card bg text | same |
| Disabled | `[aria-disabled="true"]` | opacity 0.55 (`.btn`) / 0.6 (`.sbtn`), not clickable | — |

- **Arrow** (`.arr`, `aria-hidden`): moves 4px right on hover, 0.55s ease-out.
- **Magnetic** (`.mag`): nav "Let's Talk", hero CTAs, Selected Work CTA, form submit. Next.js: `components/ui/MagneticLink.tsx`
  and `lib/useMagnetic.ts` (**C**). Follows the pointer 22% (x) / 32% (y); off for touch and reduced motion.
- **Focus ring** everywhere: 2px solid lime, offset 3px. On ivory/lime sections the ring is ink; on project cards it is the
  card's text colour.

## Navigation — `SiteNav` (**C**, `components/SiteNav.tsx`)
- Markup: `header.nav > .wrap.nav__in > a.brand + nav.nav__bar[aria-label=Primary] > a.nav__link ×3 + a.nav__cta + button.nav__menu`.
- `.nav__link` = `.dot` (6px lime square) + `.roll` (two stacked copies of the label; the second is `aria-hidden`).
- States: rest (ivory 76%), hover (ivory, label rolls up), active `.is-active` (ivory + dot scales in), nav hidden `.is-hidden`.
- Bar: rgba(24,25,23,0.8) with 16px backdrop blur, 1px ivory 9% border, radius 4px.

## Mobile menu (inside `SiteNav`)
- `div#d-menu.menu[role=dialog][aria-modal=true][aria-label="Site menu"]`; opened by `button.nav__menu[aria-expanded][aria-controls=d-menu]`.
- Content: wordmark + Close (48px, #222420 bg); list of 4 links (01 Work, 02 About, 03 Services, 04 Let's Talk) with lime mono
  numbers; footer with "Start a project", the email and Mumbai time.
- States: closed (`visibility: hidden`, clipped to 0 height) / open (`.is-open`). Focus goes to Close on open, back to
  Menu on close; Esc closes; link click closes; page scroll locked while open.

## Hero — `Hero` (**S**) + `HeroSculptureLazy`/`HeroSculpture` + `HeroPauseButton` + `IstClock` (**C**)
- Identity: name (Space Grotesk 500, 26px), role (18px, ivory 76%), facts list (mono 13px): years, "Mumbai, India · HH:MM IST",
  "● Available for freelance projects" (the dot is lime).
- Figure note: "Fig. 01 — Trefoil ribbon", "Generated live in code", **Pause motion** button (`aria-pressed`; label flips to
  "Resume motion"). 44px min height, 1px underline.
- Headline `h1.hero__title`: three `.ln` lines, inner spans carry `data-knock` and staggered `animation-delay` (.15/.28/.41s);
  "character" is lime.
- `data-knock`: any element with it dims the ribbon behind it to 5% (see motion spec §2).
- Canvas: `canvas.hero__sculpt[aria-hidden=true]` — decorative.

## Section heads
- `SectionHead` (`.sec-head`): `h2.sec-head__title` of two `.mline` lines (second line `.dim`, ivory 50%) + aside with a lime
  mono label `(0N) Name` and a 16px paragraph.
- `RailHead` (`.rail-head`, ivory sections): mono label + `h2` weight 300 with a `<b>` second line at 600; 1px bottom rule.

## Selected Work

### `SelectedWork` (**S**, `components/work/SelectedWork.tsx`)
Heading "Less talking. / More building.", aside "(01) Selected work" + instructions, `<ProjectStack>` of five
`<ProjectCard>`s, then the CTA strip ("Have a project like these in mind?" + Start a Project).

### `ProjectStack` (**C**, `components/work/ProjectStack.tsx`)
| Prop | Type | Notes |
|---|---|---|
| `children` | `ReactNode` | one `ProjectCard` per project, in order 01→05; each is wrapped in `li.stack__slot` |

- Markup: `div.stack > div.stack__rail[aria-hidden] (counter) + ol.stack__list[aria-label="Selected projects"] > li.stack__slot ×5`.
- Classes it may add to `.stack`: `is-mstick` (phones, every card fits), `is-flat` (tablet/desktop, a card taller than the window).
- Counter: `.stack__now` (Space Grotesk 500 20px, ivory), `.stack__track` (2px × 120px, ivory 16%), `.stack__fill` (lime,
  scaleY), total "05" (mono 13px, ivory 62%).

### `ProjectCard` (**S**, `components/work/ProjectCard.tsx`)
| Prop | Type | Notes |
|---|---|---|
| `project.index` | `'01'…'05'` | shown as accent-coloured number + " / 05" (mono 500 15px) |
| `project.title` | string | `h3.scard__title`; the card is `article[aria-labelledby]` → this heading |
| `project.category` / `domain` | string | mono 13px uppercase, card muted colour |
| `project.description` | string | 17px, max 34ch |
| `project.chipsLabel` / `chips` | string / string[] | "Inside the site" (or "Project type"); chips 32px tall, 1px card-line border, 13px |
| `project.liveUrl` | string \| null | null → disabled "Live website — URL pending" |
| `project.caseStudyUrl` | string \| null | null → `#` (case-study pages are not built yet) |
| `project.theme` | `'kerala' \| 'practice' \| 'ots' \| 'oe' \| 'paws'` | applies `.scard--{theme}` brand colours |
| `project.scroll` / `mobile` | string \| null | screenshot paths; null → labelled `.ph` placeholder |
| `project.scrollAlt` / `mobileAlt` | string | alt text (keep it descriptive) |

- Layers: `.scard__shade` (absolute, #050505, opacity driven by the stack, `aria-hidden`, `data-shade`), header, text, media.
- States: rest; hover/focus-within → desktop capture scrolls top→bottom (7s), "Hover to scroll" hint fades; covered by a later
  card → scaled + shaded (stack); keyboard focus inside a covered card → page scrolls it back to the top.
- Brand colours (contrast of text on background): Kerala #1E3326 / #F3EEDF (11.6:1), Practice #ECEBE7 / #111111 (15.8:1),
  OTS #3337B4 / #F5F5FF (8.3:1), OE #EE7D23 / #101110 (6.8:1), Pawsible #2E2620 / #F3EEE6 (12.9:1, pending).

### Device frames (inside `ProjectCard`)
| Frame | Spec |
|---|---|
| Browser `.scard__browser` | #0C0D0C body, radius 6px, shadow `0 30px 60px -34px rgba(0,0,0,.55)` + 1px rgba(0,0,0,.12); bar 32px #1C1D1B with three 8px dots (ivory 26%) and the URL (mono 12px, ivory 66%) |
| Viewport `.scard__view` | image `object-fit: cover`, `object-position: 50% 0` → `50% 100%` on hover |
| Phone `.scard__phone` | aspect 390 / 844, 5px #1C1D1B border, radius 26px (mobile 4px / 18px), bottom-right of media, 78% of its height |
| Placeholder `.ph` | #1E1B17 with 135° hairline stripes; lime mono labels + the project name |

## About (**S**, `About` in `components/sections/StaticSections.tsx`)
- Portrait placeholder: 4:5, #E6E5DC with stripes, four 22px crop marks 14px outside the frame, caption below.
  Replace with `next/image` when the photo exists; keep the crop marks.
- Lead 21–26px; paragraph 18px (muted #44453E); principles list (label, 22px heading, 16px text).
- Statement: weight 300 text with a **bold second line on a lime highlighter band** (58%–92% of the line); "4+" figure
  `clamp(72px, 8vw, 120px)`.

## Services — `Services` (**C**, `components/services/ServicesExplorer.tsx`)
- Rows: `button.srow[aria-pressed]` inside `div.svc__list[role=group][aria-label=Services]`: number (mono), title
  `clamp(24px, 2.4vw, 36px)`, description 16px, mobile-only "Typical tools: …".
- Row states: rest (title ivory 76%), hover (ivory), selected `.is-on` (ivory title shifted 12px right, lime number).
- Tools panel `aside.tools`: "Typical tools for" + selected service name (`aria-live="polite"`), six `li.tool`s
  (2px left rail; selected → lime rail, ivory name, 8px lime square), note "Illustrative only — every project gets the tools that fit it."
- Canvas `.svc__map` behind everything (`pointer-events: none`, `aria-hidden`).
- Data: `content/services.ts` (titles, descriptions, tool indices).

## Playground
### `GeometryLab` (**C**)
| Control | Element | Values |
|---|---|---|
| Form | `.seg[role=group]` of 3 `button[aria-pressed]` | Trefoil (2,3), Cinquefoil (2,5) — default, Lattice (3,5) |
| Twist | `input[type=range]` + live value in the label | 0–8, step 1, default 4 |
| Width | `input[type=range]` | 10–90, step 5, default 45 |
| Reset | `button.ghost-sm` | restores Cinquefoil · 4 · 45 |
- Stage: `canvas[role=img]` with a live `aria-label` ("Interactive ribbon sculpture in {form} form, twist {n}…"),
  "Experiment 01" tag top-left, readout "{form} (p,q) · twist n" bottom-right.

### `KineticType` (**C**)
| Control | Element | Values |
|---|---|---|
| Your words | `input[type=text]` 48px, max 18 characters, counter "n/18" | default "Built different" |
| Force | `.seg` of 3 `button[aria-pressed]` | Repel (default), Attract, Swirl |
| Scatter | `button.ghost-sm` | kicks every particle |
- Stage: `canvas[role=img]` with a live label ("Particle typography spelling …"), "Experiment 02" tag, "{count} particles" readout.

### Shared control styles
- `.seg`: 3px padding, 1px ivory 20% border, radius 4px; buttons 42px, 15px; pressed = ivory bg / ink text.
- Range: native input, 28px tall, `accent-color: lime`. Text input: 48px, 1px ivory 32% border, Space Grotesk 500 18px.
- `.ghost-sm`: 48px, 1px ivory 32% border → ivory bg on hover.

## Process (**S**)
Four steps (Discover, Design, Develop, Launch). Node: 22px square, ivory with 2px ink border → lime and rotated 45° on
hover/focus-within. Heading `clamp(30px, 3vw, 44px)` weight 600. Track 2px; ink fill animates with scroll.

## Contact (**S**) + `ContactForm` (**C**)
- Left: "(06) Contact — Let's talk" label with rule, uppercase title in three growing sizes, lead 20px, two direct rows
  (Email, WhatsApp; 64px tall, ink 28% rules; hover underlines the value).
- Form fields (`.fld`): mono label row (name + "Required"/"Optional"), underline input 54px (textarea 128px, vertically
  resizable), 20px Manrope 500, 2px ink 40% bottom border → ink on hover/focus; focus ring 2px ink, offset 4px.
- Field list: Name*, Email*, Project type (select: 7 options, custom ↓), Approximate budget (optional free text),
  Project description*.
- States: error (`aria-invalid="true"`, border #7A0E0E, 15px 600 message under the field, linked by `aria-describedby`),
  success panel (ink bg, lime heading "Thanks, {name} — that looks great.", `role=status`).
- "Prototype" note (ink badge with lime text) stays until the form is connected.

## Footer (**S**)
Intro (label, two-line motto 22px, "Start a Project →" link), three columns (Index, Contact, Social — placeholders),
bottom bar (© 2026, "RONIT — Built different", Back to top ↑), and the oversized `ronit.` wordmark (27.5vw, #222420,
`aria-hidden`, shifted 12% down so it is cut by the page bottom).

## Global helpers
- `.skip` link: hidden above the viewport, slides to top 12px on focus (lime, 16px 600).
- `.sr`: visually hidden text.
- `.label`: IBM Plex Mono 13px, uppercase, 0.06em tracking.
