# Responsive specification — RONIT Concept D (approved)

Every value here is taken from `prototype/css/concept-d.css` and `prototype/css/concept-d-work.css`. If this file and the CSS
ever disagree, **the CSS wins**. Visual proof: `visual-reference/full-page-*.jpg`.

## 1. Breakpoints and design widths

| Name | Range | Design width | Grid | Gutter |
|---|---|---|---|---|
| Desktop | ≥ 1100px | 1440 | 12 columns | 24px |
| Tablet | 700–1099px | 768 | 12 columns, wider spans | 20px |
| Mobile | ≤ 699px | 390 | 1 column | 16px |

- Content max width: **1440px**, centred. Page margin: `clamp(20px, 5.6vw, 80px)` (80px at 1440, 43px at 768, 22px at 390).
- Section padding (top and bottom): `clamp(96px, 10.5vw, 152px)`.
- Body text: 18px (17px on mobile), line-height 1.6. Smallest text anywhere: 13px mono labels.
- Extra rule (no width breakpoint): **height ≤ 620px on screens ≥ 700px wide** turns the project stack into a plain list.
- CSS media queries used: `(max-width: 1099px)`, `(max-width: 699px)`, `(max-height: 620px) and (min-width: 700px)`,
  `(prefers-reduced-motion: reduce)`. Write them the same way in Tailwind (`max-desk:`, `max-tab:` or plain CSS).

## 2. Measured page heights (prototype, Chromium)

| Viewport | Motion on | Reduced motion | Stack mode with motion on |
|---|---|---|---|
| 1440 × 900 | 13,151px | 12,591px | sticky stack (cards 720px tall) |
| 1280 × 800 | 12,155px | — | sticky stack (640px) |
| 1024 × 768 | 13,274px | — | sticky stack, tablet card layout (614px) |
| 768 × 1024 | 14,091px | 13,432px | sticky stack, tablet card layout (800px) |
| 430 × 932 | 15,337px | — | phone sticky (`.is-mstick`): every card fits |
| 390 × 844 | 15,257px | 15,337px | plain list: the tallest card (810px) does not fit |
| 360 × 740 | 15,309px | — | plain list |

The Next.js reference build matches the prototype heights exactly at 1440, 768 and 390 (verified 30 Nov 2026).

## 3. Section by section

### Navigation
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Wrapper | sticky, height 0 (the hero runs underneath), padding-top 18px | same | padding-top 12px |
| Wordmark `ronit.` | 30px, Space Grotesk 600 | 30px | 28px |
| Link bar | padding 5px; Work / About / Services, 46px tall, padding 0 18px | link padding 0 13px | links hidden, **Menu** button (46px) shown, bar padding 4px |
| Let's Talk | lime, 46px, 16px text, arrow | same | padding 0 14px, 15px text, arrow hidden |
| Mobile menu | — | — | full-screen dialog; items `clamp(40px, 11vw, 64px)`; email + Mumbai time at the bottom |

### Hero (`#top`)
| | Desktop ≥1100 | Tablet 700–1099 | Mobile ≤699 |
|---|---|---|---|
| Section | min-height 940px, padding 132px 0 56px | min-height 880px, padding-top 120px | no min-height, padding 92px 0 44px |
| Sculpture canvas | square, `width: min(51vw, 720px)`, top 16px, right edge of the 1440 column + 16px | width 76vw, right −10%, top 40px | width 122vw, right −34%, top 96px, **opacity 0.72**, 3 strands × 150 samples |
| Identity block | columns 1–5 | columns 1–7 | full width; name 22px, role 17px |
| Fig. 01 note + Pause | columns 9–12, right-aligned, stacked | moves under the CTAs (row 5), left-aligned, items in a wrapping row, margin-top 22px | same as tablet |
| Headline | `clamp(52px, 9.8vw, 140px)`, line-height 0.86; line 2 right-aligned | 11.4vw | 15.2vw, line-height 0.88, margin-top 148px |
| Lead | columns 1–5, max 46ch | full width | full width |
| CTAs | columns 7–12, right-aligned | full width, left-aligned | 2-column grid, gap 10px, buttons padding 0 10px, 16px |

### Section heads (Work, Services, Playground) and rail heads (About, Process)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| `.sec-head` title | columns 1–8, `clamp(44px, 7.4vw, 108px)` | full width | `clamp(40px, 12vw, 56px)` |
| `.sec-head` aside | columns 9–12 | columns 1–8 | full width |
| `.rail-head` label / h2 | label 1–3, h2 4–12 (weight 300 / bold 600) | same | stacked; h2 `clamp(40px, 11.4vw, 54px)` |

### Selected Work (`#work`) — sticky stacking cards
| | Desktop ≥1100 | Tablet 700–1099 | Mobile ≤699 |
|---|---|---|---|
| Sticky top | `clamp(84px, 9vh, 120px) + 14px × index` | same | `72px + 8px × index`, **only with `.is-mstick`** |
| Card height | `clamp(540px, 80vh, 800px)` | same | auto (content height) |
| Gap between cards (= scroll distance) | `clamp(96px, 20vh, 220px)` | same | 40px when sticky, otherwise 20px list gap |
| Card layout | header bar across; text column 4fr, media 8fr | header; text row (title+description \| chips+buttons, 1.1fr / 1fr); media fills the rest | header; title + description; media (aspect 4 / 3.2); chips; buttons |
| Card padding | `clamp(22px, 2.6vw, 40px)` | same | 20px |
| Title | `clamp(36px, 3.8vw, 60px)` | `clamp(34px, 5vw, 48px)` | `clamp(32px, 9vw, 40px)`; description 16px |
| Browser frame | left 0 → right 13% | same | right 16% |
| Phone frame | 78% of media height, border 5px, radius 26px | same | 80%, border 4px, radius 18px |
| Domain (header) | shown | shown | hidden |
| Buttons | 50px tall, 16px | same | grow to fill the row, 48px, 15px, padding 0 14px |
| "Hover to scroll" hint | shown until hover | shown | hidden |
| Counter rail | shown (right page margin, sticky at `clamp(160px, 50vh − 90px, 420px)`) | hidden | hidden |
| Fallbacks | `.is-flat` (a card taller than the window) → list, 32px gap | same; also height ≤ 620px → list | no `.is-mstick` → list, 20px gap |
| Reduced motion | plain list, 32px gap, no scale/shade | same | same |
| Work CTA strip | row, margin-top 110px | same | stacked, margin-top 72px |

### About (`#about`, ivory)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Portrait (4:5 placeholder + crop marks) | columns 1–4, margin 14px | columns 1–5 | full width, margin 14px 14px 0 |
| Text | columns 6–12 | columns 6–12 | full width |
| "How I work" principles | 3 columns | 1 column | 1 column |
| Statement / "4+" | statement columns 1–9, figure 10–12 right-aligned | both full width, figure left-aligned | same as tablet |

### Services (`#services`)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Rows | columns 1–8; row grid `56px | 1.1fr | 1fr`, min-height 124px | columns 1–7; `40px | 1fr`, description under the title | full width; `36px | 1fr`, padding 22px 0 |
| Tools panel | columns 10–12, sticky top 104px | columns 9–12 | **hidden** |
| Connection canvas | shown | shown | **hidden** |
| Inline "Typical tools: …" (lime) | hidden | hidden | shown under each row |
| Selected title shift | translateX(12px) | same | none |

### Playground (`#lab`, raised dark #222420)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Geometry Lab | columns 1–7 | full width | full width, stage 1:1 |
| Kinetic Type | columns 8–12 | full width | full width, stage 4 : 3.4 |
| Stage height | `clamp(340px, 35vw, 500px)` | same | from aspect ratio |
| Controls | wrap, gap 18px 24px | same | gap 16px; segmented groups full width with equal buttons |

### Process (ivory)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Steps | 4 columns, horizontal track 10px from the top | 2 columns, track hidden | 1 column, vertical track 10px from the left, step padding-left 50px |

### Contact (`#contact`, lime)
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Left (title, lead, direct links) | columns 1–6 | full width | full width; title 11.4vw / 17.6vw / 27vw; direct rows 18px |
| Form | columns 8–12 | full width, max 680px | full width |

### Footer
| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Intro | columns 1–4 | full width | full width |
| Index / Contact / Social | 6–7, 8–9, 10–12 | 4 columns each | stacked |
| Bottom bar | one row | one row (wraps) | stacked |
| `ronit.` wordmark | 27.5vw, colour #222420, dot lime | same | same |

## 4. Touch and input
- Every interactive element is at least 44px tall (`targets.minTouch`).
- Canvas stages use `touch-action: pan-y`, so a vertical swipe still scrolls the page while horizontal drags play with the canvas.
- Magnetic buttons ignore touch pointers.
- Hover-only effects (screenshot scroll, nav label roll) also run on `:focus-within`/keyboard where it matters
  (screenshot scroll does; label roll is decorative).
