# Accessibility Audit & Inclusive UX Report (Task 11)

This document records the automated Accessibility checks, code-level remediations, keyboard/focus verification, reduced-motion handling, and manual screen-reader caveats across **Ronit Khorjuvekar Portfolio V2 (`Concept D — Digital Craftsmanship`)**.

---

## 1. Automated Score Progression (`Lighthouse 12.8.2` Axe Suite)

| Page & Form Factor | Pre-Task-11 Baseline | Final Task 11 | Key Audits Resolved |
| --- | --- | --- | --- |
| `/` Desktop | `93` | **`100`** | `aria-prohibited-attr`, `color-contrast` |
| `/` Mobile | `93` | **`100`** | `aria-prohibited-attr`, `color-contrast` |
| `/work/only-test-series` Desktop | `96` | **`100`** | Contrast & accessible landmark/nav semantics (`100` across all 4 published case studies) |
| `/work/only-test-series` Mobile | `96` | **`100`** | `100` across all 4 published case studies (`the-kerala-table`, `practice-architects`, `only-test-series`, `only-education`) |

---

## 2. Specific Accessibility Fixes Applied in Task 11

1. **`aria-prohibited-attr` on Turnstile Container (`src/components/contact/TurnstileWidget.tsx`)**:
   - **Issue**: Placing `aria-label="Human verification check"` directly on `<div className="form__turnstile-slot">` (roleless `div`) violated ARIA role rules.
   - **Fix**: Moved `role="group"` + `aria-label="Human verification check"` onto the outer `.form__turnstile` container so screen readers announce the verification widget/prompt within a valid ARIA group role.
2. **Contrast Ratio on Architectural Footer Mark (`src/app/styles/concept-d.css` -> `.foot__mark`)**:
   - **Issue**: Decorative `.foot__mark` (`ronit.`) used `#222420` against Ink `#101110` (`1.2:1`), triggering automated `color-contrast` warnings despite `aria-hidden="true"`.
   - **Fix**: Updated `.foot__mark` color to `#5F625B` (`> 3.1:1` WCAG AA large-text contrast against `#101110`), preserving the muted architectural dark watermark aesthetic while eliminating contrast warnings across desktop and mobile.
3. **Interactive Turnstile Prompt Button (`TurnstileWidget.tsx`, `concept-d.css`)**:
   - Before form interaction (when Turnstile is deferred), renders an explicit, keyboard-focusable `<button type="button" className="form__turnstile-prompt">` ("Click or focus any field to load human verification") rather than an empty unlabelled box, automatically activating when focusing any form field or pressing Submit.

---

## 3. Existing & Verified Inclusive Controls

- **Document Landmarks & Skip Navigation**: Single `<h1>` per page (`/`, `/work/*`, `/work/[slug]/not-found`), explicit `<header>`, `<main id="main">`, `<nav aria-label="...">`, `<footer>`, and `<a href="#main" className="skip">` first focus stop.
- **Navigation & Mobile Modal Menu (`SiteNav.tsx`)**: Single-row links on desktop; on compact viewports, hamburger button toggles `aria-expanded`, locks background scroll cleanly, moves focus cleanly inside `#d-menu`, closes on `Escape` or outside link selection, and **restores focus back to `button.nav__menu`** (verified across Chromium, Firefox, and WebKit).
- **Selected Work Keyboard Stack (`attachProjectStackMotion.ts`)**: `focusin` listener scrolls obscured covered project cards cleanly back into view when keyboard users Tab into lower card CTAs.
- **Services Explorer (`ServicesExplorer.tsx`, `TechnologyExplorer.tsx`)**: Service buttons expose `aria-pressed` and `aria-controls="svc-tools-panel"`, support `ArrowUp`/`ArrowDown` arrow-key cycling alongside click/focus, update an `aria-live="polite"` summary region, and show inline tool tags on narrow mobile (`<=699px`).
- **Contact Form (`ContactForm.tsx`, `FormField.tsx`)**: Associates every label (`for`/`id`), inline validation message (`aria-describedby`, `aria-invalid="true"`), moves focus programmatically to the first invalid control, preserves visitor values on errors/timeouts, and announces submission status via accessible `role="status"` / `role="alert"` high-contrast banners.
- **Motion Reduction & No-JS (`MotionProvider`, `BackToTopLink`, `<noscript>`)**:
  - `prefers-reduced-motion: reduce` and the Hero `"Pause motion"` / `"Resume motion"` toggle synchronize `#d-root.is-paused`: stopping ribbon spin, halting idle Playground `rAF` loops (`stopWhenPaused`), freezing GSAP ScrollTrigger scrub layers, keeping Process timeline static full-width, and making `BackToTopLink` jump without smooth scroll.
  - Verified with JavaScript disabled across `/` and all 4 published `/work/[slug]` pages: all copy, headings, 5 Featured Work cards, direct Email/WhatsApp links, and `<noscript>` Playground/Contact explanations remain readable and non-broken.
- **Responsive Overflow Matrix (`0 px` Horizontal Overflow Verified)**: Audited across all 10 viewports (`1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×740`, `320×640`, `1440×600`) across `/`, `/work/the-kerala-table`, `/work/practice-architects`, `/work/only-test-series`, and `/work/only-education`.

---

## 4. Honest Manual Testing Limitations & Next Checks

- **Screen Readers Not Tested Live**: Real assistive technology passes using **NVDA / JAWS** (Windows), **VoiceOver** (macOS / iOS Safari), and **TalkBack** (Android) have not been executed locally; automated Axe/Lighthouse `100` scores validate DOM/ARIA/contrast semantics rather than live speech cadence or virtual-cursor quirks.
- **Third-Party Turnstile Iframe**: Once activated, Cloudflare renders an external cross-origin Turnstile challenge widget (`challenges.cloudflare.com`), whose internal challenge accessibility is managed by Cloudflare.
- **Windows Forced-Colors / High-Contrast Mode & Physical Zoom**: Physical 200%/400% zoom testing on iOS/Android hardware and Windows High Contrast Mode review should be performed during post-deploy smoke checks.
