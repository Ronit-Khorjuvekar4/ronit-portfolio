# Security Audit & Architecture Hardening Report (Task 11)

This document details dependency remediation, HTTP security header configuration, trusted proxy IP verification, distributed rate-limit and email idempotency hardening, client-bundle isolation, and production hosting responsibilities for **Ronit Khorjuvekar Portfolio V2**.

---

## 1. Dependency Security Patching (`package.json`, `package-lock.json`)

- **Baseline `npm audit`**: Identified `12` vulnerabilities (`7 moderate`, `3 high`, `2 critical`), primarily driven by `next@16.3.4` and transitive packages (`sharp`, `cross-spawn`, `brace-expansion`, `minimatch`, `source-map-js`, `typescript-eslint`).
- **Resolution**: Upgraded `next` and `eslint-config-next` explicitly to **`16.4.6`** (`--save-exact`) and applied non-breaking `npm audit fix` resolution.
- **Verified Clean Result (`npm audit --json`)**: **`0` vulnerabilities** (`0 info`, `0 low`, `0 moderate`, `0 high`, `0 critical`, `total: 0`). Build, typecheck, ESLint, `tests/*.test.ts` (`13/13`), Config A/B/Preview checks, and cross-browser Playwright QA all verified cleanly on `next@16.4.6`.

---

## 2. HTTP Security Headers & CSP Evaluation (`next.config.ts`)

Every HTML and asset route served via `next.config.ts` (`source: '/:path*'`) emits:

| Header | Value | Purpose |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing across HTML and `/api/*`. |
| `X-Frame-Options` | `DENY` | Legacy clickjacking protection complementing CSP `frame-ancestors`. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits referrer leakage to external origins. |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), browsing-topics=()` | Disables unused powerful browser sensors/APIs. |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates top-level browsing context from cross-origin popups. |
| `Content-Security-Policy` | `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'` | Enforces anti-clickjacking, plugin blocking (`<object>`/`<embed>`), `<base>` injection protection, and form target restriction while preserving static SSG (`○ Static` / `● SSG`). |
| `X-Robots-Tag` | `noindex, nofollow, noarchive` | Permanent on `/api/:path*`; enforced across `/:path*` whenever `!seo.indexingAllowed` (default Config A & all preview/staging environments). |

### Intentional CSP Trade-off Decision (Static SSG vs. Per-Request Nonces)
- Next.js App Router static prerendering (`○` `/` and `●` `/work/[slug]`) emits inline RSC hydration scripts (`self.__next_f.push(...)`) that cannot carry cryptographic nonces without moving routes to per-request dynamic rendering (`proxy.ts` / Edge middleware).
- **Avoided Weak Policies**: Adding `'unsafe-inline'` or `'unsafe-eval'` to `script-src` weakens XSS protection meaningfully and was rejected. Similarly, shipping an un-tuned `Content-Security-Policy-Report-Only` header with `script-src 'self'` generates Chrome DevTools Inspector Issues on static `__next_f` tags (dropping Lighthouse Best Practices from `100` to `96`).
- **Client Validation CSP Safety**: `src/lib/validation/contact-constants.ts` supplies zero-dependency constants/types for SSR and initial render, while lazily loaded `src/lib/validation/contact.ts` explicitly sets `z.config({ jitless: true })` so Zod v4 never performs runtime `Function("")` JIT compilation probes in the browser.
- **Future Hardening Path**: If strict `script-src 'nonce-...'` enforcement is later required alongside full CSP reporting (`challenges.cloudflare.com` script/frame/connect allowances), adopt a Next.js `proxy.ts` nonce architecture after evaluating the latency and edge-caching trade-off of opting routes out of pure static HTML.
- **HSTS Intentionally Omitted Here**: `Strict-Transport-Security` is configured at the TLS edge proxy / Vercel layer once HTTPS custom domain routing is confirmed rather than inside local/staging app config so HTTP local `next start` / LAN tests are not pinned to HTTPS prematurely.

---

## 3. Contact Pipeline Security Hardening (`POST /api/contact`)

Protected in `src/app/api/contact/route.ts` and `src/lib/server/`:

### A. Platform-Verified Proxy IP Trust (`TRUSTED_PROXY_PLATFORM`)
- **Vulnerability Prevented**: Trusting generic `x-forwarded-for` unconditionally or switching platform headers off `cf-ray` alone allows callers on generic reverse proxies or misconfigured upstreams to spoof `x-forwarded-for` / `cf-connecting-ip` and bypass per-IP rate limits.
- **Implementation (`env.ts` & `rate-limit.ts` -> `extractTrustedClientIp`)**:
  - Supports `"vercel" | "cloudflare" | "reverse-proxy" | "none"` via `TRUSTED_PROXY_PLATFORM` (auto-resolves `"vercel"` when `VERCEL === "1"`).
  - `"vercel"`: reads Vercel-overwritten `x-vercel-forwarded-for` (or `x-real-ip`), ignoring spoofable Cloudflare/generic forwarding headers.
  - `"cloudflare"`: reads single normalized `cf-connecting-ip` **only when explicitly configured** (`cloudflare` should only be selected when direct origin IP bypass is blocked via Cloudflare Tunnel / firewall / Authenticated Origin Pulls).
  - `"reverse-proxy"`: reads single validated `x-real-ip`.
  - `"none"` in `NODE_ENV === "production"`: `resolveContactConfig` records `'TRUSTED_PROXY_PLATFORM'` in `missingConfig` and **fails closed** (`mode = 'disabled'`, HTTP `503`), and `extractTrustedClientIp` returns `null` so unverified requests are never rate-limited under spoofable IPs.
  - Normalized IPv4 / IPv6 addresses (`::ffff:` unwrapping via `node:net` `isIP`) are SHA-256 hashed (`hashClientIdentifier`) before writing Redis keys (`ronit:contact:rl:*`) or structured logs (`ipHashPrefix`).

### B. Dual Sliding-Window Quotas & Safe Global Backpressure
- Per-IP limiter (`CONTACT_RATE_LIMIT_MAX=5` per `10 m`) AND Global quota (`CONTACT_GLOBAL_RATE_LIMIT_MAX=40` per `1 h`, `CONTACT_GLOBAL_RATE_LIMIT_WINDOW`) protect Resend domain reputation and mailbox quota against distributed multi-IP abuse.
- Redis / network timeouts (`4000 ms`) fail closed with HTTP `503 UNAVAILABLE` (`contact.rate_limit_unavailable`) rather than silently bypassing rate limits.

### C. Owner-Locked Atomic 3-State Email Idempotency
- **Vulnerability Prevented**: Previously, timed-out or indeterminate Resend responses could either delete the Redis deduplication lock prematurely (allowing retries to duplicate email with new timestamps/IDs) or allow a slow timing-out request's late catch block to accidentally delete a subsequent retry's lock.
- **Implementation (`rate-limit.ts`, `email.ts`, `contact-handler.ts`, `ContactForm.tsx`)**:
  - Before emailing, `claimSubmissionLock` executes an **atomic Redis Lua script (`LUA_CLAIM_LOCK`)** storing `{ owner, state: 'pending', submittedAtIso }` with `PENDING_LOCK_TTL_SECONDS = 120`.
  - **Concurrently Pending or Delivered (`delivered` `86,400 s` / `24 h`)**: Blocked atomically with HTTP `409 DUPLICATE_SUBMISSION`.
  - **Outcome Classification (`email.ts`)**:
    - `'delivered'`: `LUA_UPDATE_IF_OWNED` transitions lock to `'delivered'` (`SETTLED_LOCK_TTL_SECONDS = 86400`, matching Resend's `24 h` `Idempotency-Key` retention window) only if `rec.owner === ownerToken`.
    - `'definitive_rejected'` (explicit pre-accept Resend 400/401/403/422 or validation errors): `LUA_RELEASE_IF_OWNED` deletes the lock immediately only if `ownerToken` still matches.
    - `'ambiguous'` (provider timeout `8000 ms`, HTTP `409`/`429`/`5xx`, empty data, network errors): Transitions lock to `'ambiguous'` (`SETTLED_LOCK_TTL_SECONDS = 86400`, aligned with Resend's full `24 h` `Idempotency-Key` window) and returns HTTP `503`. When the visitor retries using the same `submissionId` anywhere inside that `24 h` window, `LUA_CLAIM_LOCK` atomically reclaims the `'ambiguous'` lock under a new `ownerToken` while **reusing the original `submittedAtIso` and `Idempotency-Key: contact-message/<submissionId>`**, preventing payload-mismatch errors from regenerated timestamps.
  - **Client Behavior (`ContactForm.tsx`)**: Preserves `submissionIdRef.current` on `DELIVERY_FAILED` and network failures (clearing it only on successful `200` or when user edits fields), matching Resend's idempotency payload contract.

### D. Request Guards, Output Encoding, Honeypot Autofill Defence & Client Isolation
- Strict `application/json` check (`415`), `Sec-Fetch-Site: cross-site` + allowlisted `Origin` checks (`403`), bounded body streaming reader (`16 KB` ceiling, `413`), Zod `strictObject` + control-character validation (`400`), CRLF stripping & HTML entity escaping (`email-utils.ts`), zero auto-replies to user-supplied addresses, and non-PII JSON logging (`requestId`, `status`, `code`, `ipHashPrefix`).
- **Task 12A Live Retest & Honeypot Autofill Regression Fix (`src/components/contact/honeypot.ts`, `ContactForm.tsx`)**:
  - Live testing on `next dev` identified that Chrome/password-manager autofill heuristically populated the hidden `id="f-website"` / `name="website"` field even with `autoComplete="off"`, triggering server Step 10 (`HTTP 400 VALIDATION_ERROR`, `contact.honeypot_triggered`, before Turnstile/Resend).
  - Updated the hidden field to neutral DOM attributes (`id="f-hp-guard"`, `name="hp_guard"`), `autoComplete="one-time-code"`, `inert={true}`, password-manager ignore attributes (`data-lpignore`, `data-1p-ignore`, `data-bwignore`, `data-form-type="other"`), and explicit native `:autofill` / `:-webkit-autofill` clearing via `honeypot.ts` while retaining programmatic DOM bot trapping and server Step 10 `"website"` enforcement (covered by `tests/contact.test.ts`, `14/14` total).
  - Subsequent live `next dev` submission verified `HTTP 200` (`contact.delivered`, `mode: "live"`, Cloudflare Turnstile `siteverify`, Upstash Redis per-IP + global limits and atomic lock, Resend API acceptance, and confirmed Gmail arrival).
- Verified across all compiled client JS bundles under `.next/static/chunks/*.js`: **`0` occurrences of server secret markers** (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`). `.env.local` remains untouched (apart from adding local dev origin `http://localhost:3001` cleanly) and ignored by `.gitignore`.

---

## 4. Infrastructure & Deployment Responsibilities Outside Application Code

1. **Set `TRUSTED_PROXY_PLATFORM` on Generic Reverse Proxies**: On Vercel, `VERCEL="1"` auto-selects `"vercel"`. On Cloudflare or custom Nginx/Caddy reverse proxies, explicitly set `TRUSTED_PROXY_PLATFORM="cloudflare"` (only after restricting origin bypass via firewall/Authenticated Origin Pulls) or `"reverse-proxy"`. Note that testing `.env.local` locally under `next start` (`NODE_ENV=production`) without `TRUSTED_PROXY_PLATFORM` fails closed cleanly with `503`.
2. **HSTS & Edge TLS**: Enable HTTPS enforcement and HSTS (`Strict-Transport-Security`) at Vercel / CDN DNS edge after verifying certificate issuance on all apex/`www` hosts.
3. **Production Provider Hygiene**: Verify Resend custom sender SPF/DKIM/DMARC records (`CONTACT_FROM_EMAIL` off `onboarding@resend.dev`), restrict `TURNSTILE_ALLOWED_HOSTNAMES` and `CONTACT_ALLOWED_ORIGINS` strictly to production HTTPS domains, and avoid committing `.env.local`.
