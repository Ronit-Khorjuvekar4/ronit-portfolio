# Technical SEO, Structured Data & Search Visibility Guide

This document describes the Technical SEO architecture implemented across **Ronit Khorjuvekar Portfolio V2 (Concept D — Digital Craftsmanship)**, along with deployment safeguards, search console onboarding steps, and the initial Lighthouse performance/SEO baseline.

> [!IMPORTANT]
> **Fail-Closed Non-Indexable Default**: Because a final production custom domain is not yet confirmed, `SITE_URL` defaults to empty (`""`) and `SITE_INDEXABLE` defaults to `"false"`. In this default mode—and on every preview/staging deployment—the site emits `noindex, nofollow` metadata, `X-Robots-Tag: noindex, nofollow, noarchive` HTTP headers, an empty `/sitemap.xml`, no `Sitemap:` entry in `/robots.txt`, and no canonical tags, Open Graph URLs, or Schema.org JSON-LD pointing to placeholder domains.

---

## 1. Initial Pre-Task-10 SEO Baseline Findings

Before implementing Task 10 changes, a programmatic baseline audit against the local production `next start` server identified the following gaps:

- `/` (`200`): `title` (`48` chars), `meta[name="description"]` (`140` chars), zero `canonical` links, zero `robots` directives, zero Open Graph / Twitter metadata, zero JSON-LD structured data, default `favicon.ico`, and `<h1 className="hero__title">` missing whitespace between `.ln` spans in SSR DOM (`"I buildwebsiteswith character."`).
- `/work/[slug]` (`200` on 4 published routes): Missing `canonical` tags, `robots` directives, `og:site_name`, `og:locale`, `og:image`, `twitter:image`, visible breadcrumb trail, and Schema.org JSON-LD.
- `/work/yes-its-pawsible` & unknown slugs (`404`): Returned HTTP `404` with `<meta name="robots" content="noindex">` (via Next.js not-found boundary), zero JSON-LD.
- `/sitemap.xml` & `/robots.txt`: Both returned HTTP `404`.
- All 38 rendered images across homepage (`8`) and case study routes (`6–12` per route) already included non-empty `alt` text (`0` missing `alt` attributes); `8` legacy unused files remain under `public/images/`.

---

## 2. Architecture & File Inventory

| Module / Asset | Responsibility |
| --- | --- |
| `src/content/site.ts` | Centralized `siteConfig` reusing `profile` and `services` (`defaultTitle`, `titleTemplate`, `locale: 'en_IN'`, `locationLabel: 'Mumbai, India'`, `verifiedSocialUrls`, `knownCapabilities`). |
| `src/lib/seo/config.ts` | Strict HTTPS origin parser (`parseCanonicalSiteUrl`), `resolveSeoConfig` preview/production indexability gate, `normalizeRoutePath`, and `resolveCanonicalUrl`. |
| `src/lib/seo/metadata.ts` | Metadata builders (`buildRootMetadata`, `buildHomeMetadata`, `buildCaseStudyMetadata`) enforcing fail-closed robots, self-referencing canonicals, Webmaster verification tags, and complete OG/Twitter metadata. |
| `src/lib/seo/structured-data.ts` | Schema.org JSON-LD graph builders (`buildHomeStructuredData`, `buildCaseStudyStructuredData`) keyed off verified canonical URLs. |
| `src/components/seo/JsonLd.tsx` | Server component rendering `<script type="application/ld+json">` with `<`, `>`, and `&` escaped (`\u003c`, `\u003e`, `\u0026`). |
| `src/app/sitemap.ts` | Dynamic XML sitemap (`buildSitemapEntries`) publishing `/` and the 4 published `/work/[slug]` routes only when `indexingAllowed` is true. |
| `src/app/robots.ts` | Dynamic `robots.txt` (`buildRobotsConfig`) allowing `/` + disallowing `/api/`, advertising `Sitemap:` only in confirmed indexable mode. |
| `next.config.ts` | Emits permanent `X-Robots-Tag: noindex, nofollow, noarchive` on `/api/:path*` and across `/:path*` whenever `!seo.indexingAllowed`. |
| `src/app/icon.svg`, `favicon.ico`, `apple-icon.png` | Custom Concept D Ink/Ivory/Lime `r.` favicons replacing the generic default icon. |
| `public/og/*.png` | Five static `1200×630` PNG social cards (`home.png`, `the-kerala-table.png`, `practice-architects.png`, `only-test-series.png`, `only-education.png`). |
| `tests/seo.test.ts` | Automated unit checks covering URL validation, preview guards, metadata merging, sitemap/robots modes, JSON-LD graphs, and XSS escaping. |

---

## 3. Metadata & Route Inventory

| Route | Indexable Mode (`Config B`) | Non-Indexable / Preview (`Config A`) | Title (`document.title`) | Canonical | OG Type |
| --- | --- | --- | --- | --- | --- |
| `/` | `index, follow` | `noindex, nofollow, nocache` | `Ronit Khorjuvekar \| Freelance Full-Stack Web Developer` | `https://<domain>` | `website` (`/og/home.png`) |
| `/work/the-kerala-table` | `index, follow` | `noindex, nofollow, nocache` | `The Kerala Table — Restaurant Website Case Study \| Ronit Khorjuvekar` | `https://<domain>/work/the-kerala-table` | `article` (`/og/the-kerala-table.png`) |
| `/work/practice-architects` | `index, follow` | `noindex, nofollow, nocache` | `Practice Architects — Architecture Website Case Study \| Ronit Khorjuvekar` | `https://<domain>/work/practice-architects` | `article` (`/og/practice-architects.png`) |
| `/work/only-test-series` | `index, follow` | `noindex, nofollow, nocache` | `Only Test Series — EdTech Web Application Case Study \| Ronit Khorjuvekar` | `https://<domain>/work/only-test-series` | `article` (`/og/only-test-series.png`) |
| `/work/only-education` | `index, follow` | `noindex, nofollow, nocache` | `Only Education — Education Website Case Study \| Ronit Khorjuvekar` | `https://<domain>/work/only-education` | `article` (`/og/only-education.png`) |
| `/work/yes-its-pawsible` | HTTP `404` (`noindex`) | HTTP `404` (`noindex`) | Not published | None | None |
| `/api/contact` | `X-Robots-Tag: noindex, nofollow, noarchive` | `X-Robots-Tag: noindex, nofollow, noarchive` | API Route (`405` on GET) | None | None |

---

## 4. Canonical Domain Validation, Preview Safeguards & Build-Time Behavior

### A. Strict `SITE_URL` Validation (`parseCanonicalSiteUrl`)
`SITE_URL` must be an exact **HTTPS origin** (e.g., `https://ronitkhorjuvekar.dev` or `https://www.ronitkhorjuvekar.dev`). The parser rejects:
- Non-HTTPS origins (`http://`)
- Embedded credentials (`user:pass@`), query parameters (`?...`), hash fragments (`#...`), or sub-paths (`/portfolio`)
- `localhost`, `127.0.0.1`, raw IPv4/IPv6 addresses, single-label hostnames, `.local`/`.internal`/`.test`/`.invalid` suffixes, and reserved `example.com`/`example.org`/`example.net` domains.

### B. Preview / Staging Deployment Protection
Even if production variables (`SITE_URL` and `SITE_INDEXABLE="true"`) are inherited globally or across environments, `resolveSeoConfig` forces `canonicalBaseUrl = null` and `indexingAllowed = false` whenever:
- `VERCEL_ENV` is `"preview"` or `"development"`,
- `VERCEL === "1"` and `VERCEL_ENV !== "production"`,
- `IS_PREVIEW === "true"` or `CI_PREVIEW === "true"`, or
- `NODE_ENV !== "production"`.

In addition, **Vercel Deployment Protection** (Password or Vercel Authentication for Preview Deployments) is recommended in Vercel Project Settings so unauthenticated bots cannot access preview branches directly.

### C. Why Sitemaps & Robots Stay Aligned in Non-Indexable Mode
When `indexingAllowed` is false:
- `/robots.txt` still outputs `Allow: /` and `Disallow: /api/`, omitting `Sitemap:`. Keeping HTML pages crawlable allows search engines encountering an accidental link to read both `<meta name="robots" content="noindex, nofollow, nocache">` and `X-Robots-Tag: noindex, nofollow, noarchive`, whereas `Disallow: /` in `robots.txt` would block crawlers from seeing the `noindex` directive.
- `/sitemap.xml` returns an empty `<urlset>`.

### D. Important Build-Time vs. Runtime Note
Next.js evaluates `next.config.ts` headers, static routes (`/` and `/work/[slug]` generated via `generateStaticParams`), `/sitemap.xml`, and `/robots.txt` during **`next build`** / static generation as well as runtime startup.
Whenever you configure or change:
- `SITE_URL`
- `SITE_INDEXABLE`
- `GOOGLE_SITE_VERIFICATION`
- `BING_SITE_VERIFICATION`

you **must trigger a fresh build / Vercel Redeploy** so pre-rendered HTML metadata, `<link rel="canonical">`, JSON-LD graphs, headers, `/sitemap.xml`, and `/robots.txt` regenerate consistently.

---

## 5. Structured Data (`JSON-LD`) & Open Graph Design

### A. Schema.org Graphs (`src/lib/seo/structured-data.ts`)
- **Homepage (`/`)**: Emits a single sanitized `@graph` containing `WebSite` (`inLanguage: "en"`), `Person` (`Mumbai, India`, `knowsAbout`, conditional `sameAs` once `siteConfig.verifiedSocialUrls` is populated), `ProfilePage`, and all `6` declared `Service` items linked via `@id` (`provider`).
- **Case Studies (`/work/[slug]`)**: Emits `Person` (`@id` reference), `WebPage` (with `primaryImageOfPage` dimensions and `breadcrumb` reference), `CreativeWork` (referencing the client `WebSite` when `liveUrl` is verified, without inventing unverified metrics/dates), and `BreadcrumbList` (`Home` -> `{study.title}`, matching the rendered `<nav aria-label="Breadcrumb">` link hierarchy).
- All JSON-LD blocks are omitted cleanly whenever `canonicalBaseUrl` is `null` so unconfirmed/preview builds never emit fake localhost or example-domain `@id` URIs.

### B. Open Graph PNG Cards (`public/og/*.png`) & Branded Icons
- All five Open Graph PNGs (`1200×630`) are pre-rendered into `public/og/` using Concept D Ink (`#101110`), Ivory (`#F3F3EC`), Lime (`#D2FA75`), project card themes, self-hosted `.woff2` `Space Grotesk`/`Manrope`/`IBM Plex Mono` typography, Canvas ribbon artwork, and uncropped `16:10` desktop `.webp` site captures (avoiding `next/og` Satori runtime limitations with `.woff2` fonts and `.webp` images, and ensuring `/og/*.png` paths resolve directly without `localhost` metadataBase leaks).
- Icons under `src/app/` (`icon.svg` `340 B`, `favicon.ico` multi-frame `16×16`/`32×32` `962 B`, `apple-icon.png` `180×180` `2,864 B`) are picked up automatically by Next.js App Router file conventions.

---

## 6. Initial Keyword Hypotheses (Unverified Until Live Search Data)

These topic clusters reflect Ronit's verified services, Mumbai location, and published client work for initial positioning only (not measured search demand):

- **Core Developer Identity**: `Ronit Khorjuvekar`, `Ronit Khorjuvekar developer`, `freelance full-stack developer Mumbai`
- **Service Intent**: `custom website development Mumbai`, `Next.js freelance developer India`, `full-stack web application developer`, `AI workflow automation developer`
- **Portfolio Proof Points**: `The Kerala Table website case study`, `Practice Architects website case study`, `Only Test Series EdTech web app`, `Only Education platform website`

Monitor real impressions, CTR, and average query position in Google Search Console after production launch before refining headings or copy.

---

## 7. Production Launch, Search Console & Bing Verification Steps

1. Confirm the primary custom domain, force HTTPS + clean apex-or-`www` redirect (`301`/`308`) at the DNS/Vercel layer, and ensure `CONTACT_ALLOWED_ORIGINS` and `TURNSTILE_ALLOWED_HOSTNAMES` include the final production hostnames.
2. In **Vercel Project Settings -> Environment Variables** (**Production scope only** — never Preview):
   - Set `SITE_URL="https://<your-confirmed-domain>"`
   - Set `SITE_INDEXABLE="true"`
3. Optional verification tags:
   - Prefer **DNS TXT** domain verification in Google Search Console (works without code changes or redeploys), or set `GOOGLE_SITE_VERIFICATION="<token>"` and/or `BING_SITE_VERIFICATION="<token>"` (content string only, not full HTML tag) in Production env vars.
4. Trigger a fresh **Production Redeploy**.
5. Verify live endpoints before submitting:
   - `curl -I https://<your-domain>/` -> verify no `X-Robots-Tag: noindex` and HTTP `200`.
   - Confirm `<link rel="canonical">`, `og:image`, and JSON-LD in SSR HTML (`curl -s https://<your-domain>/`).
   - Confirm `/sitemap.xml` lists all 5 URLs and `/robots.txt` advertises `Sitemap: https://<your-domain>/sitemap.xml`.
   - Confirm preview URLs (`VERCEL_ENV=preview`) still emit `X-Robots-Tag: noindex, nofollow, noarchive`.
6. Submit `https://<your-domain>/sitemap.xml` inside Google Search Console and Bing Webmaster Tools and request indexing on `/` and `/work/*`.

---

## 8. Privacy & Third-Party Service Notice Guidance

No tracking analytics scripts, advertising pixels, or cookies-for-ads exist in this codebase. However, the live `#contact` form integrates three external processors configured in Task 09B:
- **Cloudflare Turnstile**: Executes client challenge scripts against `challenges.cloudflare.com` and verifies challenge tokens (`siteverify`).
- **Upstash Redis**: Stores a one-way **SHA-256 hash** of the visitor's IP address for rate limiting (`CONTACT_RATE_LIMIT_MAX` / `CONTACT_RATE_LIMIT_WINDOW`) and a SHA-256 deduplication hash (`ronit:contact:dedup:*`) — raw IPs are not persisted.
- **Resend**: Delivers visitor-submitted form fields (`name`, `email`, optional `type`/`budget`, `desc`) directly to the portfolio owner's inbox (`Reply-To` set to visitor).

Before marketing the public domain broadly, consider adding a lightweight Privacy / Data Notice modal or route explaining contact-form data handling (this operational note is not legal advice; consult applicable regulations such as DPDP/GDPR if targeting regulated regions).

---

## 9. Initial Task 10 Baseline -> Final Task 11 Audit Update

Initial Task 10 audit metrics (measured pre-Task 11 with Lighthouse `12.8.2` against `next start` Config B):

| Page & Form Factor | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` Desktop | `99` | `93` | `100` | `100` | `0.5 s` | `0.7 s` | `20 ms` | `0` | `0.9 s` |
| `/` Mobile | `90` | `93` | `100` | `100` | `1.8 s` | `3.3 s` | `120 ms` | `0` | `2.7 s` |
| `/work/only-test-series` Desktop | `100` | `96` | `100` | `100` | `0.2 s` | `0.7 s` | `0 ms` | `0` | `0.4 s` |
| `/work/only-test-series` Mobile | `78` | `96` | `100` | `100` | `1.4 s` | `3.8 s` | `350 ms` | `0` | `4.3 s` |

All accessibility, best-practices, Turnstile deferral/`bf-cache`, `CaseStudyMotion`, lazy GSAP, and security header items from the initial Task 10 baseline were remediated in **Task 11** (`docs/PERFORMANCE-AUDIT.md`, `docs/ACCESSIBILITY-AUDIT.md`, `docs/SECURITY-AUDIT.md`), reaching **`100` Accessibility, `100` Best Practices, `100` SEO, and `0` CLS across all 10 desktop & mobile targets**, plus **`100` Desktop Performance on all 5 routes**; `public/images/` (`8` legacy placeholder files) cleanup remains tracked alongside owner content confirmation in `docs/LAUNCH-CHECKLIST.md`.

---

## 10. Remaining Pending Content & Owner Tasks

- Confirm final production custom domain and set `SITE_URL` + `SITE_INDEXABLE="true"` in Production deployment environment variables.
- Supply verified social profile URLs (`LinkedIn`, `GitHub`, `Instagram`) for Footer and JSON-LD `sameAs`.
- Supply high-resolution `4:5` natural-light portrait for `src/content/profile.ts` (`portrait.src`).
- Confirm granular per-project responsibility splits (`confirmedRole`), full stack tags (`confirmedTechnologies`), measurable client outcomes/quotes (`verifiedOutcomes`), and `Yes It's Pawsible` live URL/screenshots before publishing `/work/yes-its-pawsible`.
