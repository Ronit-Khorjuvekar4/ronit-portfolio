# Production Launch Checklist (Concept D · Portfolio V2)

This checklist tracks everything **verified in local pre-production QA** versus **owner / production environment actions** required before flipping DNS and public search indexing live.

---

## 1. Local Pre-Launch Verification Status (Verified on `new-design`)

- [x] **Code Quality & Type Safety**: `npm run typecheck`, `npm run lint` (`0` errors/warnings), and `npm run test` (`14/14` passing across `tests/contact.test.ts` and `tests/seo.test.ts`).
- [x] **Clean Dependency Tree**: `next@16.4.6` & `eslint-config-next@16.4.6`; `npm audit --json` reports **`0` vulnerabilities**.
- [x] **Production SSG Build**: `npm run build` completes cleanly with `/` (`○ Static`), all 4 published `/work/[slug]` pages (`● SSG`), `/sitemap.xml`, `/robots.txt`, `/api/contact` (`ƒ`), and `/work/yes-its-pawsible` returning HTTP `404`.
- [x] **Security Headers & Bundle Hygiene**: Verified `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP`, enforced structural CSP, `X-Robots-Tag: noindex` in Config A / preview mode & permanently on `/api/contact`, and `0` server secret strings in `.next/static/chunks/*.js`.
- [x] **Cross-Browser & Responsive Matrix**: Passed headless Playwright QA across **Chromium**, **Firefox**, and **WebKit**, `10` viewports (`1920×1080` down to `320×640` + `1440×600`) with `0 px` horizontal overflow, reduced-motion pause sync, no-JS fallback, keyboard `Escape` mobile-menu focus restore, and form validation.
- [x] **Lighthouse Benchmarks (`Config B` Local `next start`, 3-Run Medians — Task 11B Final)**: `100 / 100 / 100 / 100` across all 5 desktop routes; **`92–93`** Mobile Performance across all 5 routes (`92` Homepage [`-15.6%` JS], `92` Kerala, `93` Practice Architects, `93` Only Test Series, `92` Only Education), with **`100`** Accessibility, **`100`** Best Practices, **`100`** SEO, and **`0`** CLS across all 10 targets.
- [x] **Fail-Closed SEO & Contact Protections**: Verified Config A (`noindex`, empty sitemap), Config B (`canonical`, OG cards, JSON-LD), `VERCEL_ENV=preview` safety override, `TRUSTED_PROXY_PLATFORM` spoofing protection, global + IP quotas, and atomic Resend `86400 s` (`24 h`) lock state machine (`pending` / `ambiguous` / `delivered`).
- [x] **Live Contact Delivery Retest (Task 12A)**: Fixed browser-autofill honeypot false-positive (`honeypot.ts` + `ContactForm.tsx`) and confirmed live local `next dev` submission returned `HTTP 200` (`contact.delivered`, `mode: "live"`) across Turnstile `siteverify`, Upstash Redis rate limiting/lock, Resend API acceptance, form/widget reset, and actual Gmail arrival.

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
- [ ] **Owner-Approved Privacy / Data Notice**: Consider adding the draft notice below (no legal advice implied) noting Turnstile, SHA-256 Upstash rate-limit hashing, and Resend delivery before public traffic.

#### Draft Privacy / Data Notice (Pending Owner Approval)
> **Privacy & Contact Data Notice:** This personal portfolio does not run third-party advertising trackers, behavioral analytics, or marketing cookies. When you submit the contact form (`Name`, `Email`, optional `Topic`, and `Message`), **Cloudflare Turnstile** verifies the submission against automated abuse, **Upstash Redis** stores only a temporary one-way cryptographic (SHA-256) hash of your network address and submission key to prevent spam/duplicates, and **Resend** delivers your message to Ronit Khorjuvekar's inbox (`Reply-To` set to your email). Messages are not added to any mailing list or sold to third parties. To request deletion of a message or ask a privacy question, email **ronit.khorjuvekar04@gmail.com** or message **+91 98206 97345**.

---

## 4. Pre-Launch Manual & Physical Device Verification Guide

Live local end-to-end form delivery (`next dev` with `.env.local`) is confirmed (`HTTP 200` `contact.delivered`, Gmail arrival verified in Task 12A). Remaining manual checks require physical devices and production deployment:

1. **Physical Mobile & Desktop Hardware Checks**: Test hero rendering, mobile drawer menu, native scroll & Selected Work fallback, compact Case Study banner symmetry, Services selection, Playground touch (`GeometryLab` + `KineticType`), Contact validation & Turnstile, Footer, and Pause toggle on **Android Chrome**, **iPhone iOS Safari**, and desktop browsers (**Chrome**, **Firefox**, **Edge**).
   - *(Note: If testing `next dev` on another phone over LAN IP such as `http://<LAN-IP>:3001`, add that exact LAN origin to `CONTACT_ALLOWED_ORIGINS` and host IP to Cloudflare Turnstile's allowed hostnames temporarily—never expose the local dev server to the public internet.)*
2. **Production Domain & Live Email Verification**: Immediately after deploying to production with confirmed domain (`SITE_URL`), verified custom `CONTACT_FROM_EMAIL`, and production `TURNSTILE_ALLOWED_HOSTNAMES` / `CONTACT_ALLOWED_ORIGINS`, submit one live contact message from an external email, confirm inbox arrival (`New Portfolio Message — [Topic]`), click Reply to verify `Reply-To` header alignment on the live MIME message, and check SPF/DKIM/DMARC headers.
3. **Owner Privacy Notice Decision**: Review and approve adding the draft Privacy / Data Notice above before public launch.

## 5. Post-Deploy Smoke Checks (Immediately After Live Deploy)

- [ ] Confirm `curl -I https://<domain>/` returns HTTP `200`, security headers (`X-Frame-Options: DENY`, `nosniff`, CSP, `Strict-Transport-Security`), and **no** `X-Robots-Tag: noindex`.
- [ ] Confirm `https://<domain>/robots.txt` advertises `Sitemap: https://<domain>/sitemap.xml` and `https://<domain>/sitemap.xml` contains all `5` canonical URLs.
- [ ] Submit one real live contact message through `#contact` on the live domain, confirm Cloudflare Turnstile completes, confirm Gmail inbox delivery + `Reply-To` header alignment + DMARC pass, and verify Redis rate-limit/dedup telemetry cleanly.
- [ ] Test on **physical mobile hardware** (iPhone iOS Safari + Android Chrome) for keyboard focus, touch Playground interactions, sticky cards, Case Study banner layout, and real-user Core Web Vitals (`LCP` / `INP` / `CLS` in Search Console & PageSpeed Insights).
- [ ] Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

---

## 6. Production Environment Variable Classification (Names Only)

| Variable | Necessity | Lifecycle | Visibility | Notes |
| --- | --- | --- | --- | --- |
| `SITE_URL` | Required for indexing | Build-time + Runtime | Public / Metadata | Confirmed canonical `https://...` origin (trigger rebuild on change). |
| `SITE_INDEXABLE` | Optional (`false` default) | Build-time + Runtime | Server / Config | Keep `"false"` until domain is verified; forced off automatically on Preview. |
| `GOOGLE_SITE_VERIFICATION` | Optional | Build-time | Public meta tag | Content token only; alternatively verify domain via DNS TXT. |
| `BING_SITE_VERIFICATION` | Optional | Build-time | Public meta tag | Content token only. |
| `CONTACT_FORM_ENABLED` | Required for live form | Runtime | Server config | `"true"` activates `POST /api/contact`. |
| `CONTACT_ALLOWED_ORIGINS` | Required for live form | Runtime | Server config | Exact canonical HTTPS origin(s), e.g. `https://<domain>,https://www.<domain>`. |
| `RESEND_API_KEY` | Required for live form | Runtime | **Secret** | Server-only (`re_...` sending key). |
| `CONTACT_FROM_EMAIL` | Required for live form | Runtime | Server config | Must use verified custom domain sender before public traffic. |
| `CONTACT_TO_EMAIL` | Required for live form | Runtime | Server / Email target | Owner destination inbox. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Required for live form | **Build-time** + Client | **Public** | Inlined into client bundle during `next build`. |
| `TURNSTILE_SECRET_KEY` | Required for live form | Runtime | **Secret** | Server-only Cloudflare `siteverify` secret. |
| `TURNSTILE_ALLOWED_HOSTNAMES` | Required (recommended prod) | Runtime | Server config | Comma-separated production hostnames (remove `localhost` in production). |
| `UPSTASH_REDIS_REST_URL` | Required for live form | Runtime | **Secret** / Endpoint | Regional Upstash HTTP REST URL. |
| `UPSTASH_REDIS_REST_TOKEN` | Required for live form | Runtime | **Secret** | Upstash REST auth token. |
| `TRUSTED_PROXY_PLATFORM` | Conditional (`vercel` auto when `VERCEL=1`) | Runtime | Server config | Auto `"vercel"` on Vercel; required explicit value on generic proxies. |
| `CONTACT_RATE_LIMIT_MAX` | Optional (`5` default) | Runtime | Server config | Per-IP request cap (`1–50`). |
| `CONTACT_RATE_LIMIT_WINDOW` | Optional (`10 m` default) | Runtime | Server config | Sliding window duration (`10 s`–`24 h`). |
| `CONTACT_GLOBAL_RATE_LIMIT_MAX` | Optional (`40` default) | Runtime | Server config | Shared global cap across all IPs (`5–500`). |
| `CONTACT_GLOBAL_RATE_LIMIT_WINDOW` | Optional (`1 h` default) | Runtime | Server config | Global sliding window (`10 s`–`24 h`). |
| `CONTACT_TEST_MODE` | Optional (omit / `"false"` prod) | Runtime | Server config | Strictly ignored in `NODE_ENV="production"`. |
