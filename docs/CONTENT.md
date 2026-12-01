# Portfolio Content & Media Inventory

All Concept D editorial copy and structured items are centralized in typed files under `src/content/`. No invented statistics, unconfirmed claims, client testimonials, or `href="#"` placeholders are used.

## 1. Profile & About Content (`src/content/profile.ts`)

- **Identity**: `Ronit Khorjuvekar` — `Creative Full-Stack Developer` (`Mumbai`)
- **Experience**: `4+` Years of software development experience (`Years of software / development`)
- **Portrait Config (`profile.portrait`)**:
  - Currently `src: null` (renders the Concept D `4:5` placeholder with four `.cm` corner crop marks).
  - *Inspection note*: The legacy cutout PNG (`public/images/ronit/rk.png`, `314×795` with white transparent cutout edges) was inspected and rejected because its resolution and aspect ratio do not fit the approved `4:5` natural-light editorial portrait. Setting `profile.portrait.src` in `src/content/profile.ts` swaps in `<Image fill className="object-cover" />` with no layout changes once the final photo is supplied.
- **How I Work Principles (`ol.principles`)**:
  - `i — Listen`: **Business first** — *"Every build starts with your goals, your customers and your content."*
  - `ii — Shape`: **A point of view** — *"A look that belongs to your brand, not to a template."*
  - `iii — Build`: **Made to last** — *"Clean, fast and accessible, so the site keeps growing with you."*
- **Positioning Statement**: *"Beautiful on the outside. **Powerful under the hood.**"*
- **Expertise Tags (typed in `profile.ts`)**: `Custom website development`, `Landing page development`, `Dynamic websites`, `Backend development`, `Web applications`, `Technical SEO`, `AI integration and automation`.

## 2. Services & Illustrative Tool Mapping (`src/content/services.ts`)

Services are written in clear client-facing copy without guaranteeing commercial outcomes, paired with six illustrative capabilities (`Next.js`, `Node.js`, `Python`, `MySQL`, `AI Integration & Automation`, `Technical SEO`):

| # | Service | Description | Mapped Capabilities |
| --- | --- | --- | --- |
| `01` | **Custom Website Development** | *"A website designed around your brand, content and customers — not a template."* | `Next.js`, `Node.js`, `Technical SEO` |
| `02` | **E-commerce Development** | *"An online store with clear product pages, a smooth checkout and room to grow."* | `Next.js`, `Node.js`, `MySQL`, `Technical SEO` |
| `03` | **Landing Pages** | *"One focused page for a launch, campaign or offer, built around a single action."* | `Next.js`, `Technical SEO` |
| `04` | **Premium Portfolio Websites** | *"A distinctive showcase for studios, creatives and professionals."* | `Next.js`, `Technical SEO` |
| `05` | **Full-Stack Web Applications** | *"Custom tools such as dashboards, portals and booking systems, from database to screen."* | `Next.js`, `Node.js`, `Python`, `MySQL` |
| `06` | **AI Integration & Automation** | *"Practical AI that answers, sorts or drafts for you, connected to tools you already use."* | `Node.js`, `Python`, `AI Integration & Automation` |

*Note shown in explorer*: `"Illustrative only — every project gets the tools that fit it."`

## 3. Featured Work (`#work`, `src/content/projects.ts`)

| # | Project | Category | Domain / URL | Status | Case Study CTA |
| --- | --- | --- | --- | --- | --- |
| `01` | **The Kerala Table** | Hospitality / Brand Website | `https://thekeralatable.com` (HTTP 200 verified) | Live + Real Assets | Omitted (`caseStudyUrl: null`) |
| `02` | **Practice Architects** | Architecture / Portfolio Website | `https://practicearchitects.in` (HTTP 200 verified) | Live + Real Assets | Omitted (`caseStudyUrl: null`) |
| `03` | **Only Test Series** | EdTech / Web Application | `https://onlytestseries.com` (HTTP 200 verified) | Live + Real Assets | Omitted (`caseStudyUrl: null`) |
| `04` | **Only Education** | Education / Dynamic Website | `https://onlyeducation.in` (HTTP 200 → `https://www.onlyeducation.in/` verified) | Live + Real Assets (see Known Gap #1) | Omitted (`caseStudyUrl: null`) |
| `05` | **Yes It's Pawsible** | Service Business Website | `liveUrl: null` | Pending confirmation; explicit `.ph` placeholders | Omitted (`caseStudyUrl: null`) |

- **`Yes It's Pawsible` Pending Copy**: `"Website for a pet-services brand. URL and real screenshots are pending confirmation."` (`scroll: null`, `mobile: null`, `liveUrl: null`).

## 4. Screenshot Assets (`public/work/`)

All 18 WebP captures in `public/work/`:

| Project | Asset Files | Dimensions | Usage |
| --- | --- | --- | --- |
| **01 The Kerala Table** | `kt-desktop.webp`, `kt-mobile.webp`, `kt-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | `kt-scroll.webp` + `kt-mobile.webp` |
| **02 Practice Architects** | `pa-desktop.webp`, `pa-mobile.webp`, `pa-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | `pa-scroll.webp` + `pa-mobile.webp` |
| **03 Only Test Series** | `ots-desktop.webp`, `ots-mobile.webp`, `ots-scroll.webp` | `1920x1200`, `780x1688`, `1600x4000` | `ots-scroll.webp` + `ots-mobile.webp` |
| **04 Only Education** | `oe-desktop.webp`, `oe-mobile.webp`, `oe-scroll.webp`, `oe-screen-1..6.webp` | `1920x1200`, `780x1688`, `1600x4000`, `1280x800` | `oe-scroll.webp` + `oe-mobile.webp`; `oe-screen-1..6` retained for case study |

## 5. Missing Assets & Pending Content Requirements

1. **About Section Portrait (`profile.portrait.src`)**: High-resolution `4:5` natural-light photograph still pending from owner (`portrait.src` remains `null` using approved `.portrait__frame` placeholder).
2. **Only Education Navbar Logo (`public/work/oe-*.webp`)**: Top-left logo corner is blank in existing captures; requires recapture from `https://onlyeducation.in` without fabrication.
3. **Yes It's Pawsible Real Assets**: Live domain URL, WebP captures, and confirmed brand palette.
4. **Case Studies (`/work/[slug]`)**: Omitted until verified project outcomes, roles, and architecture notes are supplied.
5. **Task 07+ Assets**: Verified social links (`LinkedIn`, `GitHub`, `Instagram`), live contact form backend delivery endpoint, and final metadata/OG image.
