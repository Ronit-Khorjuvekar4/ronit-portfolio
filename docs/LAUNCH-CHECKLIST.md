# Production Launch Checklist (Concept D · Portfolio V2)

This checklist tracks everything **verified in local pre-production QA** versus **owner / production environment actions** required before flipping DNS and public search indexing live.

---

## 1. Local Pre-Launch Verification Status (Verified on `new-design`)

- [x] **Code Quality & Type Safety**: `npm run typecheck`, `npm run lint` (`0` errors/warnings), and `npm run test` (`13/13` passing across `tests/contact.test.ts` and `tests/seo.test.ts`).
- [x] **Clean Dependency Tree**: `next@16.4.6` & `eslint-config-next@16.4.6`; `npm audit --json` reports **`0` vulnerabilities**.
- [x] **Production SSG Build**: `npm run build` completes cleanly with `/` (`○ Static`), all 4 published `/work/[slug]` pages (`● SSG`), `/sitemap.xml`, `/robots.txt`, `/api/contact` (`ƒ`), and `/work/yes-its-pawsible` returning HTTP `404`.
- [x] **Security Headers & Bundle Hygiene**: Verified `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP`, enforced structural CSP, `X-Robots-Tag: noindex` in Config A / preview mode & permanently on `/api/contact`, and `0` server secret strings in `.next/static/chunks/*.js`.
- [x] **Cross-Browser & Responsive Matrix**: Passed headless Playwright QA across **Chromium**, **Firefox**, and **WebKit**, `10` viewports (`1920×1080` down to `320×640` + `1440×600`) with `0 px` horizontal overflow, reduced-motion pause sync, no-JS fallback, keyboard `Escape` mobile-menu focus restore, and form validation.
- [x] **Lighthouse Benchmarks (`Config B` Local `next start`, 3-Run Medians — Task 11B Final)**: `100 / 100 / 100 / 100` across all 5 desktop routes; **`92–93`** Mobile Performance across all 5 routes (`92` Homepage [`-15.6%` JS], `92` Kerala, `93` Practice Architects, `93` Only Test Series, `92` Only Education), with **`100`** Accessibility, **`100`** Best Practices, **`100`** SEO, and **`0`** CLS across all 10 targets.
- [x] **Fail-Closed SEO & Contact Protections**: Verified Config A (`noindex`, empty sitemap), Config B (`canonical`, OG cards, JSON-LD), `VERCEL_ENV=preview` safety override, `TRUSTED_PROXY_PLATFORM` spoofing protection, global + IP quotas, and atomic Resend `86400 s` (`24 h`) lock state machine (`pending` / `ambiguous` / `delivered`).

---

## 2. Production Environment & DNS Setup (Owner Action Required)

### Domain, SEO & Search Indexing
- [ ] **Confirm Final Canonical HTTPS Domain** and configure apex-or-`www` `301`/`308` permanent redirect at DNS/Vercel layer.
- [ ] **Configure Vercel Production-Scoped Environment Variables Only** *(never set `SITE_INDEXABLE=true` on Preview branch scope)*:
  - `SITE_URL="https://<your-confirmed-domain>"`
  - `SITE_INDEXABLE="true"`
  - *(Optional)* `GOOGLE_SITE_VERIFICATION="<token>"` and `BING_SITE_VERIFICATION="<token>"` (prefer DNS TXT verification if available).
- [ ] **Verify Preview Protection**: Confirm Preview deployments stay gated or emit `X-Robots-Tag: noindex, nofollow, noarchive` and no canonical tags pointing to production.

### Contact Form, Proxy & Email Authentication
- [ ] **Trusted Proxy Identity (`TRUSTED_PROXY_PLATFORM`)**:
  - Automatic `"vercel"` when deploying on Vercel (`VERCEL="1"`).
  - If deploying behind Cloudflare proxy (`"cloudflare"`) or Nginx/Caddy (`"reverse-proxy"`), set `TRUSTED_PROXY_PLATFORM` explicitly **and lock down origin traffic** so spoofing of proxy headers directly against origin is blocked at firewall/tunnel level.
  - *(Note: Local `next start` tests with `.env.local` under `NODE_ENV=production` require `TRUSTED_PROXY_PLATFORM` set explicitly if testing live contact submission locally.)*
- [ ] **Verify Custom Sender Domain in Resend**: Publish Resend `SPF`, `DKIM`, and `DMARC` DNS records, verify status green, and update `CONTACT_FROM_EMAIL` away from `onboarding@resend.dev`.
- [ ] **Lock Down Allowed Origins & Turnstile Hostnames**:
  - `CONTACT_ALLOWED_ORIGINS="https://<domain>,https://www.<domain>"`
  - `TURNSTILE_ALLOWED_HOSTNAMES="<domain>,<www.domain>"`
  - `CONTACT_FORM_ENABLED="true"` and unset `CONTACT_TEST_MODE`.
- [ ] **Upstash Redis Regional Health**: Confirm `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are active and provisioned in a region close to compute.

---

## 3. Pending Content & Optional Pre/Post-Launch Items (Unconfirmed Inputs)

- [ ] **About Portrait (`src/content/profile.ts`)**: Supply high-resolution `4:5` natural-light portrait to replace `.portrait__frame` placeholder.
- [ ] **Yes It's Pawsible (`05`, `src/content/projects.ts` & `case-studies.ts`)**: Supply verified live URL, desktop/mobile/scroll screenshots, confirmed brand palette, and verified scope before setting `published: true`.
- [ ] **Verified Social Links (`src/content/site.ts`, Footer & JSON-LD `sameAs`)**: Confirm real LinkedIn, GitHub, and Instagram URLs so placeholders transition to verified links.
- [ ] **Granular Case Study Proof (`src/content/case-studies.ts`)**: Confirm exact role breakdowns, stack versions, and measurable outcomes (`verifiedOutcomes`) before publishing outcome claims.
- [ ] **Clean Legacy `public/images/`**: Remove unused V1 SVG placeholders and `rk.png` (`8` unreferenced files) once confirmed unneeded.
- [ ] **Optional Privacy / Data Notice**: Consider adding a concise disclosure noting Cloudflare Turnstile, SHA-256 Upstash rate-limit hashing, and Resend email delivery before heavy marketing.

---

## 4. Pre-Launch Manual Contact & Device Verification Guide

Run this manual check once approved to test with a real email inbox (zero automated test emails were sent during Task 11 / 11B):

1. **Local Pre-Deploy Live Check (Optional)**: If running `npm run start` (`NODE_ENV=production`) locally against `.env.local`, ensure `TRUSTED_PROXY_PLATFORM="reverse-proxy"` (or `"vercel"` on Vercel preview/production) is configured alongside a test origin allowlisted in `CONTACT_ALLOWED_ORIGINS` and Turnstile hostname allowlist; otherwise `POST /api/contact` fails closed (`503`) by design.
2. **Client Validation Check**: Submit `#contact` empty -> confirm field-level `aria-invalid="true"` errors appear without firing `/api/contact`, and activating any field loads Turnstile without shifting the Submit button (`.form__turnstile-slot` stays `65 px` minimum height).
3. **Single Live Delivery Verification**: Fill realistic fields, complete Cloudflare Turnstile, click `Send Enquiry`, and verify:
   - HTTP `200` status banner displays with sender name while clearing form inputs.
   - Exactly one notification arrives at `CONTACT_TO_EMAIL` with matching `Reply-To` header and green SPF/DKIM/DMARC authentication.
   - Repeated identical rapid submits trigger HTTP `409` (`DUPLICATE_SUBMISSION`) cleanly.

## 5. Post-Deploy Smoke Checks (Immediately After Live Deploy)

- [ ] Confirm `curl -I https://<domain>/` returns HTTP `200`, security headers (`X-Frame-Options: DENY`, `nosniff`, CSP, `Strict-Transport-Security`), and **no** `X-Robots-Tag: noindex`.
- [ ] Confirm `https://<domain>/robots.txt` advertises `Sitemap: https://<domain>/sitemap.xml` and `https://<domain>/sitemap.xml` contains all `5` canonical URLs.
- [ ] Submit one real live enquiry through `#contact` on the live domain, confirm Cloudflare Turnstile completes, confirm Gmail inbox delivery + `Reply-To` header alignment + DMARC pass, and verify Redis rate-limit/dedup telemetry cleanly.
- [ ] Test on **physical mobile hardware** (iPhone iOS Safari + Android Chrome) for keyboard focus, touch Playground interactions, sticky cards, Case Study banner layout, and real-user Core Web Vitals (`LCP` / `INP` / `CLS` in Search Console & PageSpeed Insights).
- [ ] Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
