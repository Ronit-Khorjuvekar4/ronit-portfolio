# Motion specification — RONIT Concept D (approved)

All timings come from the prototype CSS/JS. Easing tokens:

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.16, .84, .2, 1)` | almost everything that moves |
| `--ease-inout` | `cubic-bezier(.7, 0, .2, 1)` | mobile menu wipe |
| `--ease-scroll` | `cubic-bezier(.45, 0, .55, 1)` | screenshot hover-scroll |
| `--dur-fast` / `--dur-med` / `--dur-slow` | 0.25s / 0.55s / 1.2s | colour changes / movement / entrances |

Where no easing is listed, the CSS default (`ease`) applies. "RM" = what happens with `prefers-reduced-motion: reduce`.

**Global reduced-motion rule (CSS):** inside `.d`, every `animation` is removed and every transition lasts 0.01ms with no delay.
Everything ends in its final, fully visible state. JS adds the extra fallbacks listed in each row.

**Principles:** no scroll hijacking, no pinning, no auto-advancing content, transforms and opacity only (no animated layout),
one pause control for all ambient motion.

---

## 1. Page load (CSS keyframes, run once)

| Element | Keyframes | Duration | Easing | Delay | RM |
|---|---|---|---|---|---|
| Headline line 1 "I build" | `dRise`: translateY(108%) → 0, clipped by `.ln` (overflow hidden) | 1.2s | ease-out | 0.15s | static |
| Headline line 2 "websites" | same | 1.2s | ease-out | 0.28s | static |
| Headline line 3 "with character." | same | 1.2s | ease-out | 0.41s | static |
| Identity block | `dFade`: opacity 0, translateY(12px) → visible | 1.2s | ease | 0.9s | static |
| Lead + CTAs | `dFade` | 1.2s | ease | 1.0s | static |
| Fig. 01 note + Pause | `dFade` | 1.2s | ease | 1.1s | static |
| Hero sculpture | appears when its JS loads (load it after hydration); starts spinning at once | — | — | — | still frame (paused) |

## 2. Hero ribbon sculpture (canvas, every frame)

| Behaviour | Value | RM / paused |
|---|---|---|
| Auto spin | +0.0024 rad per frame around Y | stops |
| Pointer tilt | target tilt X = 0.42 + (pointerY/h − 0.5)·0.8, Y = spin + (pointerX/w − 0.5)·1.0; eased 5% per frame | still works |
| Ribbon twist travel | α = twist·φ/2 + **0.3·t** (t in seconds) | frozen (t stops) |
| Width breathing | ±12% · sin(3φ + 1.2t) | frozen |
| Scan line | y = cy + sin(0.5t)·0.32h (one sweep ≈ 12.6s); rungs within ±5px turn lime + faint lime line | hidden while paused |
| Pointer push | points within 20% of min(w,h) pushed by heat²·34px (hero) / 44px (lab); heat = 1 − d/R; drawn lime | still works |
| Text knock-out | segments under any `[data-knock]` rectangle (padded 12×8px) drawn at 5% opacity | always on |
| Draw opacity | back strands 9%, inner 26%, edges 62%, lime hot 1.25px, node squares 55% every 20th sample | — |
| Hero preset | Trefoil (2,3), twist 3, width 0.42, 4 strands × 240 samples (< 700px: 3 × 150), scale 0.115 | — |
| Performance | DPR capped at 2; skipped while off-screen; frame delta capped at 50ms | — |

Note: spin is per frame (as in the approved prototype), so on 120Hz screens the sculpture spins twice as fast as on 60Hz.
To make it frame-rate independent without changing the look at 60Hz, multiply 0.0024 by `dt·60`. Optional.

**Pause control:** "Pause motion" / "Resume motion" in the hero (`aria-pressed`). It stops spin, twist travel, breathing,
the scan line and the services dash flow. Pointer reactions keep working. Reduced-motion visitors start paused.

## 3. Selected Work — sticky stack (scroll-scrubbed, GSAP ScrollTrigger in production)

| Element | Property | From → to | Trigger range | Easing | RM / fallback |
|---|---|---|---|---|---|
| Card *n* (when card *n+1* enters) | `scale` (origin 50% 0) | 1 → 0.95 (phones 0.97) | card *n+1* top: viewport bottom → its sticky top | linear, scrub: true (1:1, reverses) | none |
| Card *n* shade layer | `opacity` (#050505) | 0 → 0.42 (phones 0.32) | same | linear | none |
| Cards further back | scale / shade | −0.016 scale and +0.08 shade per extra card on top; shade capped at 0.6 | same | linear | none |
| Counter number (≥1100px) | text | 01 → 05; switches when the next card is more than half way in | — | instant | hidden |
| Counter fill | `scaleY` (origin top) | (1 + Σ progress) / 5 → 0.2 … 1.0 | — | linear | hidden |
| Sticky positioning | CSS `position: sticky` | top `clamp(84px, 9vh, 120px) + 14px × i` | native scroll | — | plain list (32px gaps) |

Measured at 1440×900 with card 3 stuck: card 1 `scale 0.934 · shade 0.50`, card 2 `0.950 · 0.42`, card 3 `1 · 0`.
With card 5 stuck: `0.902·0.60`, `0.918·0.58`, `0.934·0.50`, `0.950·0.42`, `1·0`. The Next.js reference produces the same numbers.

Inside each card:
| Element | Property | Value | Trigger | RM |
|---|---|---|---|---|
| Desktop capture | `object-position` 50% 0 → 50% 100% | 7s, ease-scroll | card hover or `:focus-within` | jumps instantly (no scroll) |
| "Hover to scroll" hint | opacity 1 → 0 | 0.4s | card hover | instant |
| Card buttons | background/colour 0.25s, arrow translateX(4px) 0.55s ease-out | — | hover | instant |
| Keyboard focus into a covered card | `window.scrollTo` so the card is the top of the stack | smooth | `focusin` | (stack inactive) |

## 4. Scroll-driven reveals (CSS `animation-timeline: view()`)

Only applied where the browser supports `animation-timeline` (`@supports`). Elsewhere the content is simply visible.

| Element | Keyframes | Range | RM |
|---|---|---|---|
| Every section-heading line `.mline > span` | `dRise` translateY(108%) → 0 | entry 5% → cover 28% | static |
| About portrait `.rv` | `dRv` opacity 0, translateY(48px) → visible | entry 0% → cover 22% | static |
| Process progress fill | `dFill` scaleX 0 → 1 (mobile: `dFillY` scaleY, vertical track) | entry 30% → cover 60% | full (static) |

Keep these as CSS. If you want them in browsers without `animation-timeline`, a GSAP ScrollTrigger scrub with the same
ranges is acceptable; it must look identical and must be skipped for reduced motion.

## 5. Navigation and menu

| Element | Property | Value | Trigger | RM |
|---|---|---|---|---|
| Nav bar | `.nav__in` translateY(0 → −150%) | 0.55s ease-out | scroll down > 6px after y 520; shows on scroll up > 6px or y < 520 | instant |
| Link colour | ivory 76% → ivory | 0.25s | hover / active | instant |
| Link label roll | two stacked labels translateY(−100%) | 0.45s ease-out | hover | instant |
| Active dot | scale 0 → 1 (6px lime square) | 0.4s ease-out | section in the band 40%–45% from the top (IntersectionObserver, after the first scroll) | instant |
| Wordmark dot | translateY(−6px) | 0.5s ease-out | hover | instant |
| Menu panel | clip-path `inset(0 0 100% 0)` → `inset(0)`; visibility hidden after close | 0.6s ease-inout | Menu / Close / Esc / link | instant |
| Menu items | opacity 0 → 1 (0.5s) and translateY(28px) → 0 (0.7s), ease-out | delays 0.16 / 0.22 / 0.28 / 0.34s | menu opens | instant |
| Focus | to Close on open, back to Menu on close | 80ms after toggle | — | same |

## 6. Buttons and links

| Element | Property | Value | Trigger | RM |
|---|---|---|---|---|
| `.btn`, `.sbtn` | background, colour, border colour | 0.25s | hover | instant |
| `.btn` transform | magnetic follow: translate(22% dx, 32% dy) of the pointer offset; spring back | 0.55s ease-out | pointer move / leave (not touch) | off |
| `.arr` | translateX(4px) | 0.55s ease-out | button hover | instant |
| `.link` underline | background-size 100% → 0 (wipes right) | 0.55s ease-out | hover | instant |
| `.direct` value | 1px ink underline appears | instant | hover | same |

## 7. Services

| Element | Property | Value | Trigger | RM / paused |
|---|---|---|---|---|
| Row title | colour 0.3s; selected translateX(12px) 0.55s ease-out (not on mobile) | — | hover / focus / click selects | instant |
| Row number | ivory 62% → lime | 0.3s | selected | instant |
| Tool rail / name / square | lime rail 0.35s, ivory name 0.35s, square scale 0 → 1 0.4s ease-out | — | tool belongs to the selected service | instant |
| Connection curves | cubic bézier from row (right edge + 12px, centre) to each tool (left − 4px, top + 26px); dash [6, 8]; offset −40px/s; 1.4px lime; 6px squares at the ends | every frame | — | still curves (dash frozen) |

## 8. Playground

| Element | Behaviour | RM |
|---|---|---|
| Geometry Lab | same renderer as the hero; preset Cinquefoil, twist 4, width 0.45, 260 samples (< 700px: 180), force 44; no knock-out; controls update instantly | starts paused (still frame); controls + pointer still work |
| Kinetic Type — build | text sampled from Space Grotesk 700; new particles fly in from random points; edits morph existing particles | particles start at home (no fly-in) |
| Kinetic Type — forces | radius max(70px, 22% of min(w,h)), f = 1 − d/R: Repel 3.4, Attract 1.6, Swirl 3 (tangential); spring 0.05; damping 0.84 | pointer-driven only; nothing moves on its own |
| Kinetic Type — colour | particles faster than 1.4px/frame drawn lime, others ivory 90%, 2×2px | same |
| Scatter | random kick ±30px/frame to every particle, then they spring home | user-triggered, kept |
| Segmented buttons / Reset / Scatter | background + colour 0.25s | instant |

## 9. Process, contact, footer

| Element | Property | Value | Trigger | RM |
|---|---|---|---|---|
| Step node | ivory → lime 0.3s; rotate(45°) 0.5s ease-out | — | hover / focus-within | instant |
| Form field underline | colour 0.25s | — | hover / focus | instant |
| Form errors / success | appear instantly; focus moves to the first invalid field | — | submit | same |

## 10. Implementation map

| Motion | Technology in production |
|---|---|
| Load entrances, hovers, menu, nav hide, scroll-driven reveals | CSS exactly as in `concept-d.css` (keep the keyframes and classes) |
| Sticky stack depth + counter | GSAP 3 + ScrollTrigger via `@gsap/react` `useGSAP` + `gsap.matchMedia` (`components/work/ProjectStack.tsx`) |
| Ribbon, particles, service curves | Canvas 2D in `requestAnimationFrame`, paused off-screen (`lib/motion.tsx → useAnimationLoop`) |
| Magnetic buttons | pointer events + inline transform (`lib/useMagnetic.ts`) |
| Reduced motion | CSS media query + `useReducedMotion()`; GSAP `matchMedia` conditions include `prefers-reduced-motion: no-preference` |
