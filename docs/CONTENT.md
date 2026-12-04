# Portfolio Content & Media Inventory

All Concept D editorial copy and structured items are centralized in typed files under `src/content/`. No invented statistics, unconfirmed claims, client testimonials, or `href="#"` placeholders are used.

## 1. Profile, Site Identity & About Content (`src/content/profile.ts`, `src/content/site.ts`)

- **Identity**: `Ronit Khorjuvekar` — `Creative Full-Stack Developer` (`Mumbai`)
- **Site SEO Defaults (`src/content/site.ts`)**: `defaultTitle` = `Ronit Khorjuvekar — Creative Full-Stack Developer`, `titleTemplate` = `%s | Ronit Khorjuvekar`, `locale` = `en_IN`, `language` = `en`, `locationLabel` = `Mumbai, India`, and empty `verifiedSocialUrls` (`[]`) until verified links are confirmed.
- **Experience**: `4+` Years of software development experience (`Years of software / development`)
- **Portrait Config (`profile.portrait`)**:
  - Currently `src: null` (renders the Concept D `4:5` placeholder with four `.cm` corner crop marks).
  - *Inspection note*: The legacy cutout PNG (`public/images/ronit/rk.png`, `314×795` with white transparent cutout edges) was inspected and rejected because its resolution and aspect ratio do not fit the approved `4:5` natural-light editorial portrait. Setting `profile.portrait.src` in `src/content/profile.ts` swaps in `<Image fill className="object-cover" />` with no layout changes once the final photo is supplied.
- **How I Work Principles (`ol.principles`)**:
  - `i — Listen`: **Purpose first** — *"Every build starts with clear goals, real users and the content it needs to serve."*
  - `ii — Shape`: **A point of view** — *"A distinct visual direction and interface crafted around the subject — never a generic template."*
  - `iii — Build`: **Made to last** — *"Clean architecture, strong performance and accessibility baked in from the start."*
- **Positioning Statement**: *"Beautiful on the outside. **Powerful under the hood.**"*
- **Expertise Tags (typed in `profile.ts`)**: `Custom web development`, `E-commerce systems`, `Dynamic websites`, `Backend & API engineering`, `Full-stack web applications`, `Technical SEO`, `AI integration & automation`.

## 2. Expertise & Core Stack Mapping (`#services`, `src/content/services.ts`)

Technical capabilities are written in portfolio-focused engineering language without commercial promises, paired with six stack areas (`Next.js`, `Node.js`, `Python`, `MySQL`, `AI Integration & Automation`, `Technical SEO`):

| # | Expertise | Description | Mapped Capabilities |
| --- | --- | --- | --- |
| `01` | **Custom Web Development** | *"Bespoke websites engineered around content architecture, responsive craft and distinctive visual systems."* | `Next.js`, `Node.js`, `Technical SEO` |
| `02` | **E-commerce Systems** | *"Storefront experiences with structured product catalogs, cart state and reliable checkout integrations."* | `Next.js`, `Node.js`, `MySQL`, `Technical SEO` |
| `03` | **High-Impact Web Experiences** | *"Interactive showcases, editorial pages and focused web experiences built around clarity and motion."* | `Next.js`, `Technical SEO` |
| `04` | **Creative & Portfolio Interfaces** | *"Distinctive, typography-led showcases with interactive canvas experiments and fluid choreography."* | `Next.js`, `Technical SEO` |
| `05` | **Full-Stack Web Applications** | *"End-to-end applications such as dashboards, portals and assessment platforms, from database to UI."* | `Next.js`, `Node.js`, `Python`, `MySQL` |
| `06` | **AI Integration & Automation** | *"Practical AI pipelines, structured content workflows and intelligent tooling built into web stacks."* | `Node.js`, `Python`, `AI Integration & Automation` |

*Note shown in explorer*: `"Representative stack — every build uses the architecture best suited to the problem."`

## 3. Featured Work (`#work`, `src/content/projects.ts`)

| # | Project | Category | Domain / URL | Status | Case Study CTA |
| --- | --- | --- | --- | --- | --- |
| `01` | **The Kerala Table** | Hospitality / Brand Website | `https://thekeralatable.com` (HTTP 200 verified) | Published Case Study (`/work/the-kerala-table`) | Enabled |
| `02` | **Practice Architects** | Architecture / Portfolio Website | `https://practicearchitects.in` (HTTP 200 verified) | Published Case Study (`/work/practice-architects`) | Enabled |
| `03` | **Only Test Series** | EdTech / Web Application | `https://onlytestseries.com` (HTTP 200 verified) | Published Case Study (`/work/only-test-series`) | Enabled |
| `04` | **Only Education** | Education / Dynamic Website | `https://onlyeducation.in` (HTTP 200 → `https://www.onlyeducation.in/` verified) | Published Case Study (`/work/only-education`); recaptured live assets | Enabled |
| `05` | **Yes It's Pawsible** | Service Business Website | `liveUrl: null` | Unpublished (`published: false`, HTTP 404); explicit `.ph` placeholders | Omitted (`caseStudyUrl: null`) |

- **`Yes It's Pawsible` Pending Copy**: `"Website for a pet-services brand. URL and real screenshots are pending confirmation."` (`scroll: null`, `mobile: null`, `liveUrl: null`).

## 4. Screenshot & Open Graph Assets (`public/work/`, `public/og/`)

All 18 WebP captures in `public/work/`:

| Project | Asset Files | Dimensions | Usage |
| --- | --- | --- | --- |
| **01 The Kerala Table** | `kerala-desktop.webp`, `kerala-mobile.webp`, `kerala-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | Hero banner + Experience gallery + Homepage card |
| **02 Practice Architects** | `practice-desktop.webp`, `practice-mobile.webp`, `practice-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | Hero banner + Experience gallery + Homepage card |
| **03 Only Test Series** | `ots-desktop.webp`, `ots-mobile.webp`, `ots-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | Hero banner + Experience gallery + Homepage card |
| **04 Only Education** | `oe-desktop.webp`, `oe-mobile.webp`, `oe-scroll.webp`, `oe-screen-1..6.webp` | `1920x1200`, `780x1688`, `1600x4000`, `1280x800` | Recaptured header logo + Experience + 6-section module grid |

Open Graph social cards (`public/og/*.png`, `1200×630` PNG):
- `home.png`, `the-kerala-table.png`, `practice-architects.png`, `only-test-series.png`, `only-education.png` (advertised via `og:image` / `twitter:image` only when a verified HTTPS `SITE_URL` is configured).

## 5. How I Build (`#process`, `src/content/process.ts`) & Contact (`#contact`, `src/content/contact.ts`)

- **How I Build Stages (`01`–`04`)**:
  - `01` **Discover** — *"Understanding the problem space, content model and user workflows before writing code."*
  - `02` **Design** — *"Structuring layout hierarchy, typography and interaction details in tight prototype loops."*
  - `03` **Develop** — *"Building modular frontend interfaces, APIs and validation with accessibility and speed in mind."*
  - `04` **Launch** — *"Testing across real viewports, auditing performance and shipping clean production builds."*
- **Verified Contact Channels**:
  - Email: `ronit.khorjuvekar04@gmail.com` (`mailto:ronit.khorjuvekar04@gmail.com`)
  - WhatsApp: `+91 98206 97345` (`https://wa.me/919820697345`)
  - Location: `Mumbai, India`
- **Contact Pipeline (`POST /api/contact`)**: Validates `name`, `email`, optional `topic` (from `CONTACT_TOPICS`), and `message` (`10–2000` normalized chars; budget fields removed completely) with shared jitless Zod v4 rules (`src/lib/validation/contact.ts`). Dispatches JSON over `fetch` to `POST /api/contact` protected by `TRUSTED_PROXY_PLATFORM` IP verification, autofill-safe `hp_guard` / server `website` honeypot, deferred Cloudflare Turnstile (`TurnstileWidget.tsx` + `siteverify`), Upstash Redis per-IP + global sliding-window rate limiting + atomic 3-state Lua submission lock (`pending`/`ambiguous`/`delivered`), and owner-only Resend delivery (`New Portfolio Message — [Topic]`). Preserves user inputs on all failures (`400`, `429`, `503`), clears fields only on accepted submission (`200`), and never uses client storage or visitor auto-replies.
- **Footer Social Links**: Rendered as non-link `[LinkedIn]`, `[GitHub]`, `[Instagram]` spans under `Social — links pending` until verified URLs are provided.

## 6. Case Study Content Verification Checklist & Pending Items

Publicly observable functionality is verified directly on live routes (`https://thekeralatable.com`, `https://practicearchitects.in`, `https://onlytestseries.com`, `https://onlyeducation.in`). The following owner-confirmed details remain open on our verification checklist:

1. **Per-Project Responsibility Split (`confirmedRole`) & Tech Stack (`confirmedTechnologies`)**: Detailed breakdown of Ronit's exact design vs. frontend vs. backend vs. SEO duties and production stack across projects `01`–`04` (currently attributed strictly to portfolio records and observed live features).
2. **Verified Outcomes & Client Testimonials (`verifiedOutcomes`)**: Quantitative results (traffic, conversions, revenue, Lighthouse scores) and client quotes are intentionally omitted until verified evidence is provided.
3. **Yes It's Pawsible (`05`) Assets & Publication (`published: false`)**: Live URL, desktop/mobile/scroll screenshots, confirmed brand palette, and verified scope before enabling `/work/yes-its-pawsible`.
4. **About Section Portrait (`profile.portrait.src`)**: High-resolution `4:5` natural-light photograph still pending from owner (`portrait.src` remains `null` using approved `.portrait__frame` placeholder).
5. **Domain Launch & Verified Social URLs**: Verified social URLs (`LinkedIn`, `GitHub`, `Instagram`) for Footer and Schema.org `Person.sameAs`, plus final production HTTPS domain confirmation (`SITE_URL` & `SITE_INDEXABLE="true"`) per `docs/SEO-SETUP.md` and `docs/LAUNCH-CHECKLIST.md`. (Live Resend sandbox delivery, Cloudflare Turnstile, and Upstash Redis `.env.local` verified in Task 09B; production custom sender domain verification and proxy config remain part of production launch.)
