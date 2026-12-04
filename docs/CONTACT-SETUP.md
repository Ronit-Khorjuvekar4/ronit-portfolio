# Contact Backend Setup Guide (`POST /api/contact`)

This guide walks through configuring live email delivery, bot protection, and distributed rate limiting for the Concept D `#contact` message pipeline (`POST /api/contact`).

> [!IMPORTANT]
> **Fail-Closed Default**: Until `CONTACT_FORM_ENABLED="true"` **and** all required Resend, Cloudflare Turnstile, Upstash Redis, and allowed-origin variables are configured, the backend fails closed with HTTP `503 Service Unavailable` and the frontend directs visitors to your verified Email (`ronit.khorjuvekar04@gmail.com`) and WhatsApp (`+91 98206 97345`) links. No mock delivery ever runs when `NODE_ENV="production"`.

---

## 1. Prerequisites & Accounts Needed

You will need accounts for three serverless-friendly providers (all offer generous free tiers suitable for a portfolio):

1. **Resend** (`resend.com`) — Transactional email delivery (`RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`)
2. **Cloudflare Turnstile** (`dash.cloudflare.com`) — Non-intrusive human verification (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`)
3. **Upstash Redis** (`console.upstash.com`) — HTTP REST sliding-window rate limiting and replay deduplication (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`)

---

## 2. Step-by-Step Provider Setup

### A. Resend Email Delivery

1. Create an account at [resend.com](https://resend.com).
2. Under **API Keys**, create a new **Sending access** key (`RESEND_API_KEY`).
   - Do **not** prefix it with `NEXT_PUBLIC_`.
3. **Testing vs. Custom Domain Sender (`CONTACT_FROM_EMAIL`)**:
   - **Sandbox testing**: Before verifying a domain, you can set `CONTACT_FROM_EMAIL="Portfolio Contact <onboarding@resend.dev>"`, which Resend restricts to delivering only to the verified email address registered on your Resend account (`CONTACT_TO_EMAIL="ronit.khorjuvekar04@gmail.com"`).
   - **Production custom domain**: Under **Domains** in Resend, add your portfolio domain (for example `ronit.dev`) and publish the SPF, DKIM, and DMARC DNS records Resend provides. Once **Verified**, update:
     ```env
     CONTACT_FROM_EMAIL="Portfolio Contact <contact@ronit.dev>"
     CONTACT_TO_EMAIL="ronit.khorjuvekar04@gmail.com"
     ```
4. **No Auto-Replies**: The server never sends automated confirmation emails back to visitor-supplied email addresses, protecting your sender domain reputation from backscatter spam. Reply manually from your inbox (`Reply-To` is set to the visitor's validated address).

### B. Cloudflare Turnstile Bot Protection

1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and open **Turnstile** → **Add widget**.
2. Name the widget (e.g. `Ronit Portfolio Contact`) and add your hostnames:
   - Production: `ronit.dev`, `www.ronit.dev` (plus your Vercel domain if applicable)
   - Local development: `localhost`, `127.0.0.1` (or use Cloudflare's dedicated dummy test keys locally)
3. Copy:
   - **Site Key** → `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public client variable)
   - **Secret Key** → `TURNSTILE_SECRET_KEY` (server-only secret)
4. In production, set `TURNSTILE_ALLOWED_HOSTNAMES="ronit.dev,www.ronit.dev"` so tokens minted on unauthorized domains are rejected by `verifyTurnstileToken`.
5. **Cloudflare Dummy Keys (Local Testing Only)**:
   - Always-pass visible widget (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`): `1x00000000000000000000AA`
   - Always-pass server verify (`TURNSTILE_SECRET_KEY`): `1x0000000000000000000000000000000AA`
   - Always-fail server verify: `2x0000000000000000000000000000000AA`
   - *Leave `TURNSTILE_ALLOWED_HOSTNAMES` blank when using Cloudflare's dummy test keys locally.*

### C. Upstash Redis Rate Limiting

1. Open [console.upstash.com](https://console.upstash.com/) and create a regional **Redis** database close to your Vercel deployment region.
2. Under **REST API**, copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Default per-IP quota is `5` requests per `10 m` sliding window (`CONTACT_RATE_LIMIT_MAX="5"`, `CONTACT_RATE_LIMIT_WINDOW="10 m"`), paired with a default global quota of `40` requests per `1 h` (`CONTACT_GLOBAL_RATE_LIMIT_MAX="40"`, `CONTACT_GLOBAL_RATE_LIMIT_WINDOW="1 h"`).
4. Client IP resolution is governed by `TRUSTED_PROXY_PLATFORM` (`"vercel" | "cloudflare" | "reverse-proxy" | "none"`), auto-detecting `"vercel"` when `VERCEL="1"` and failing closed (`503`) in production if unconfigured on generic hosting. Resolved IPs are normalized via `node:net` and hashed with SHA-256 (`ronit:contact:rl:*`) so raw IP addresses are never persisted in Redis or logs.
5. An atomic Redis Lua lock (`ronit:contact:dedup:*`, `pending` `120 s` -> `delivered` / `ambiguous` `86400 s` / `24 h`) paired with Resend `Idempotency-Key` prevents duplicate emails while preserving original `submittedAtIso` across retries of ambiguous timeouts and releasing only definitively rejected pre-accept failures (verified by `ownerToken`).

---

## 3. Environment Configuration

Copy `.env.example` to `.env.local` for local verification (`.env.local` is ignored by `.gitignore`):

```bash
cp .env.example .env.local
```

### Operating Modes (`src/lib/server/env.ts`)

| Mode | Trigger Condition | Production (`next start` / Vercel) | Behaviour |
| --- | --- | --- | --- |
| **`disabled`** (Default) | `CONTACT_FORM_ENABLED !== "true"` or any required secret/origin missing | Yes (fails closed) | `POST /api/contact` returns HTTP `503 UNAVAILABLE`; UI preserves user input and offers Email/WhatsApp links. |
| **`mock`** (Dev/Test only) | `NODE_ENV !== "production"` **and** `CONTACT_FORM_ENABLED="true"` **and** `CONTACT_TEST_MODE="mock"` | **Strictly blocked** | `POST /api/contact` runs validation, origin, and payload checks without emailing Resend or calling Cloudflare. |
| **`live`** | `CONTACT_FORM_ENABLED="true"` **and** all Resend, Turnstile, Upstash Redis, and allowed-origin checks pass | Yes | Full sliding-window rate limit, Turnstile `siteverify`, dedup lock, and restricted Resend HTML/plain-text delivery. |

### Vercel Deployment Variables

Configure the following in **Vercel → Project Settings → Environment Variables** (`Production` and, if testing previews, `Preview`):

- `CONTACT_FORM_ENABLED` = `true`
- `RESEND_API_KEY`
- `CONTACT_FROM_EMAIL` (verified custom domain sender)
- `CONTACT_TO_EMAIL` = `ronit.khorjuvekar04@gmail.com`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET_KEY`
- `TURNSTILE_ALLOWED_HOSTNAMES` = `ronit.dev,www.ronit.dev`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `CONTACT_ALLOWED_ORIGINS` = `https://ronit.dev,https://www.ronit.dev`
- `CONTACT_RATE_LIMIT_MAX` = `5`
- `CONTACT_RATE_LIMIT_WINDOW` = `10 m`
- `CONTACT_GLOBAL_RATE_LIMIT_MAX` = `40`
- `CONTACT_GLOBAL_RATE_LIMIT_WINDOW` = `1 h`
- `TRUSTED_PROXY_PLATFORM` = *(auto-detected `"vercel"` on Vercel when `VERCEL="1"`; set explicitly to `"cloudflare"` or `"reverse-proxy"` only behind hardened origin proxy routing; local `next start` tests in `NODE_ENV="production"` also require an explicit platform value)*

> Note: Outside `NODE_ENV="production"` (`next dev`), `env.ts` automatically includes `http://localhost:3000`, `http://localhost:3001`, `http://127.0.0.1:3000`, and `http://127.0.0.1:3001` and safely falls back to loopback when `TRUSTED_PROXY_PLATFORM` is unset. When testing `npm run build && npm run start` (`NODE_ENV="production"`) locally with live secrets in `.env.local`, explicitly set `TRUSTED_PROXY_PLATFORM` and list the local origin in `CONTACT_ALLOWED_ORIGINS`.

---

## 4. Security & Privacy Controls Built In

- **Strict Validation**: Shared jitless Zod v4 schema (`src/lib/validation/contact.ts`, `z.config({ jitless: true })`) paired with lightweight SSR constants (`src/lib/validation/contact-constants.ts`) enforces field length limits, email format, `CONTACT_TOPICS` enum values, control-character blocking, strict property allowlisting (`z.strictObject`, rejecting removed budget/legacy keys), `16 KB` raw byte body ceiling (`413`), and `application/json` content-type enforcement (`415`).
- **CSRF & Proxy Anti-Spoofing Defence**: Blocks `sec-fetch-site: cross-site` and untrusted/missing `Origin` headers (`403`), and restricts IP extraction strictly per `TRUSTED_PROXY_PLATFORM` (`503` fail-closed if untrusted in production).
- **Bot & Replay Defence**: Browser-autofill-safe off-screen honeypot (`src/components/contact/honeypot.ts` using neutral `id="f-hp-guard"` / `name="hp_guard"`, `autoComplete="one-time-code"`, `inert={true}`, manager ignore attributes, and native `:autofill` / `:-webkit-autofill` clearing while preserving server `"website"` Step 10 checks), deferred interaction-loaded Cloudflare Turnstile widget (`role="group"`, `pagehide`/`pageshow` bf-cache cleanup) with server `siteverify`, per-IP + global sliding-window Upstash limiters (`429` + `Retry-After`), owner-locked atomic Lua deduplication (`409`), and Resend `Idempotency-Key`. See `docs/SECURITY-AUDIT.md` for full hardening details.
- **HTML & Header Injection Escaping**: All visitor fields in `formatContactEmail` are CRLF-stripped (`Reply-To`) and HTML-entity escaped; subjects stay fixed to `New Portfolio Message — [Topic]`.
- **Zero Client Persistence or PII Logging**: No `localStorage`, `sessionStorage`, analytics events, URL query strings, or visitor PII console logs.

---

## 5. Pre-Launch Manual Verification Checklist

- [x] **Local Development End-to-End Retest (Task 12A)**: Verified `HTTP 200` `mode: "live"` delivery (`contact.delivered`), Cloudflare Turnstile `siteverify`, Upstash Redis per-IP + global quotas & atomic Lua lock, Resend API acceptance, form/Turnstile reset, and confirmed owner Gmail arrival after the Task 12A honeypot autofill fix.
- [ ] Re-verify one live local/production submission using the repositioned `Name` / `Email` / `Topic` / `Message` payload (`New Portfolio Message — [Topic]`) before DNS launch.
- [ ] Custom domain verified in Resend (`SPF`, `DKIM`, `DMARC` green) and `CONTACT_FROM_EMAIL` updated away from `onboarding@resend.dev`.
- [ ] Real Cloudflare Turnstile sitekey & secret key configured for confirmed production hostnames (`TURNSTILE_ALLOWED_HOSTNAMES` updated to production domains only).
- [ ] Upstash Redis database provisioned and `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` set.
- [ ] `CONTACT_ALLOWED_ORIGINS` matches confirmed canonical HTTPS origins; `CONTACT_TEST_MODE` is unset/false in Vercel.
- [ ] Submit one real live message after production deploy, confirm inbox arrival, test `Reply-To` reply address, and verify spam/SPF alignment headers.
