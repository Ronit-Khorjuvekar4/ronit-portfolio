// RONIT — Concept D · Typed Case Study Architecture (/work/[slug]).
// Single source of truth extends `@/content/projects` so names, URLs, domains, and screenshots stay synchronized.
// Content discipline: distinguish verified portfolio records from publicly observable live website features,
// and omit unconfirmed metrics, testimonials, or inferred backend infrastructure.

import { projects, type Project, type ProjectTheme } from '@/content/projects';

export interface CaseStudyPalette {
  bg: string;
  fg: string;
  accent: string;
  muted: string;
  line: string;
  btnSolidBg: string;
  btnSolidFg: string;
}

export interface CaseStudySectionShot {
  src: string;
  alt: string;
  width: number;
  height: number;
  label: string;
  caption: string;
}

export interface CaseStudyObservableFeature {
  code: string;
  title: string;
  detail: string;
}

export interface CaseStudyRecord {
  slug: string;
  projectNumber: string;
  title: string;
  category: string;
  industry: string;
  projectType: string;
  domain: string;
  liveUrl: string | null;
  caseStudyUrl: string | null;
  theme: ProjectTheme['cls'];
  published: boolean;
  summary: string;
  brandColors: CaseStudyPalette;
  screenshots: {
    desktop: { src: string; alt: string; width: number; height: number; caption: string } | null;
    mobile: { src: string; alt: string; width: number; height: number; caption: string } | null;
    scroll: { src: string; alt: string; width: number; height: number; caption: string } | null;
    sections?: readonly CaseStudySectionShot[];
  };
  overview: {
    whatItIs: string;
    whoItServes: string;
    purpose: string;
  };
  projectContext: {
    heading: string;
    summary: string;
    considerations: readonly string[];
  };
  confirmedRole: {
    summary: string;
    portfolioFocus?: string;
    verificationNote: string;
  };
  verifiedFeatures: {
    observable: readonly CaseStudyObservableFeature[];
    scrollHighlights: readonly { step: string; label: string; note: string }[];
  };
  confirmedTechnologies?: readonly string[];
  verifiedOutcomes?: readonly string[];
  metadata: {
    title: string;
    description: string;
  };
}

const PALETTES: Record<ProjectTheme['cls'], CaseStudyPalette> = {
  kerala: {
    bg: '#1E3326',
    fg: '#F3EEDF',
    accent: '#D4AE5A',
    muted: 'rgba(243, 238, 223, 0.84)',
    line: 'rgba(243, 238, 223, 0.22)',
    btnSolidBg: '#F3EEDF',
    btnSolidFg: '#101110',
  },
  practice: {
    bg: '#ECEBE7',
    fg: '#111111',
    accent: '#111111',
    muted: '#45453F',
    line: 'rgba(17, 17, 17, 0.2)',
    btnSolidBg: '#111111',
    btnSolidFg: '#F3F3EC',
  },
  ots: {
    bg: '#3337B4',
    fg: '#F5F5FF',
    accent: '#F6CB72',
    muted: 'rgba(245, 245, 255, 0.86)',
    line: 'rgba(245, 245, 255, 0.26)',
    btnSolidBg: '#F5F5FF',
    btnSolidFg: '#101110',
  },
  oe: {
    bg: '#EE7D23',
    fg: '#101110',
    accent: '#101110',
    muted: 'rgba(16, 17, 16, 0.86)',
    line: 'rgba(16, 17, 16, 0.26)',
    btnSolidBg: '#101110',
    btnSolidFg: '#F3F3EC',
  },
  paws: {
    bg: '#2E2620',
    fg: '#F3EEE6',
    accent: '#E3C9A0',
    muted: 'rgba(243, 238, 230, 0.82)',
    line: 'rgba(243, 238, 230, 0.22)',
    btnSolidBg: '#F3EEE6',
    btnSolidFg: '#101110',
  },
};

type CaseStudyDetailDraft = Omit<
  CaseStudyRecord,
  | 'slug'
  | 'projectNumber'
  | 'title'
  | 'category'
  | 'domain'
  | 'liveUrl'
  | 'caseStudyUrl'
  | 'theme'
  | 'published'
  | 'brandColors'
>;

const CASE_STUDY_DETAILS: Record<string, CaseStudyDetailDraft> = {
  'the-kerala-table': {
    industry: 'Hospitality & Dining',
    projectType: 'Brand & Reservations Website',
    summary:
      'Hospitality website for The Kerala Table in Vashi, Navi Mumbai — pairing atmospheric Kerala dining storytelling with structured dish presentation, catering inquiries and table booking access.',
    screenshots: {
      desktop: {
        src: '/work/kerala-desktop.webp',
        alt: 'The Kerala Table desktop homepage with dark green interior photography, serif headline and Explore the Menu CTA',
        width: 1920,
        height: 1200,
        caption: 'Desktop hero framing the Vashi dining room, brand crest and Reserve a Table navigation.',
      },
      mobile: {
        src: '/work/kerala-mobile.webp',
        alt: 'The Kerala Table mobile viewport with condensed header navigation and stacked culinary hero',
        width: 780,
        height: 1688,
        caption: 'Mobile presentation keeping location cues, tagline and Explore the Menu CTA accessible on first screen.',
      },
      scroll: {
        src: '/work/kerala-scroll.webp',
        alt: 'Extended desktop page capture of The Kerala Table showing story sections, signature Kerala dishes, vision and booking blocks',
        width: 1600,
        height: 4000,
        caption: 'Top-to-bottom rhythm moving from first impression and Sadhya culture through signature dishes, ambience and table reservation prompts.',
      },
    },
    overview: {
      whatItIs:
        'A public-facing hospitality website built around The Kerala Table restaurant in Vashi, Navi Mumbai.',
      whoItServes:
        'Local diners exploring Kerala cuisine, families planning Sadhya or celebratory meals, and catering clients requesting event hospitality.',
      purpose:
        'Translate the restaurant’s dining atmosphere and traditional dishes online while giving visitors direct paths to inspect the menu, submit catering inquiries and reserve a table.',
    },
    projectContext: {
      heading: 'Hospitality Context & Discovery Needs',
      summary:
        'Publicly observable page flow emphasizes tactile warmth and culinary clarity ahead of functional reservation actions.',
      considerations: [
        'Establish restaurant ambience and culinary authenticity above the fold without burying the primary menu or reservation entry points.',
        'Showcase specialty dishes such as Fish Pottichoru, Kizhi Parotta, Sadhya Thali and Thalassery Biryani in a readable visual sequence.',
        'Separate private dining and catering enquiries onto a dedicated /catering-inquiry route rather than crowding main restaurant navigation.',
      ],
    },
    confirmedRole: {
      summary:
        'Featured in Ronit Khorjuvekar’s portfolio as a hospitality brand experience connecting visual food storytelling with practical menu and booking paths.',
      portfolioFocus: 'Menu structure, hospitality brand presentation and reservation flow',
      verificationNote:
        'Detailed split of design vs. engineering responsibilities and reservation backend tooling remain pending confirmation; capabilities listed below reflect inspected public routes and portfolio records.',
    },
    verifiedFeatures: {
      observable: [
        {
          code: '01',
          title: 'Single-Page Editorial Anchor Navigation',
          detail:
            'Primary navigation links jump cleanly across Story (#story), Menu (#menu), Ambience (#ambience), About Us (#founder), Contact (#contact) and Reserve a Table (#reserve).',
        },
        {
          code: '02',
          title: 'Signature Dish Showcase',
          detail:
            'Dedicated sections highlight flagship Kerala dishes — including Fish Pottichoru, Kizhi Parotta, Sadhya Thali, Non-Veg Sadhya, Kerala Meen Curry and Thalassery Biryani.',
        },
        {
          code: '03',
          title: 'Dedicated Catering Inquiry Route',
          detail:
            'Top navigation includes /catering-inquiry ("Kerala hospitality, planned with care.") to handle group and event hospitality requests separately.',
        },
        {
          code: '04',
          title: 'Founder Narrative & Dining Philosophy',
          detail:
            'Editorial story bands pair interior photography with narrative chapters covering Sadhya traditions and founder Ranjit Nair’s culinary vision.',
        },
      ],
      scrollHighlights: [
        { step: '01', label: 'Dining Room First Screen', note: 'Full-bleed interior photography, crest logo and Reserve a Table CTA.' },
        { step: '02', label: 'Culinary Narrative', note: 'Storytelling sections introducing banana-leaf Sadhya traditions and stone-ground spices.' },
        { step: '03', label: 'Signature Menu Cards', note: 'Structured signature dish showcase for quick scanning before visiting.' },
        { step: '04', label: 'Reservations & Catering', note: 'Direct booking prompts paired with the /catering-inquiry event pathway.' },
      ],
    },
    metadata: {
      title: 'The Kerala Table — Restaurant Website Case Study',
      description:
        'Case study for The Kerala Table restaurant website in Vashi, Navi Mumbai — hospitality storytelling, curated dishes, catering inquiries and table booking.',
    },
  },
  'practice-architects': {
    industry: 'Architecture & Spatial Design',
    projectType: 'Multidisciplinary Studio Portfolio',
    summary:
      'Editorial portfolio for Practice Architects — organizing architecture, interiors, planning and landscape work into a calm, discipline-led browsing experience.',
    screenshots: {
      desktop: {
        src: '/work/practice-desktop.webp',
        alt: 'Practice Architects desktop homepage on deep charcoal background showing studio mark, 2011 founding note, key features and founder portrait',
        width: 1920,
        height: 1200,
        caption: 'Desktop studio introduction anchoring the practice identity, 2011 founding context and numbered studio principles.',
      },
      mobile: {
        src: '/work/practice-mobile.webp',
        alt: 'Practice Architects mobile viewport showing compact navigation menu, wordmark and readable numbered Key Features list',
        width: 780,
        height: 1688,
        caption: 'Mobile layout preserving typographic spacing and scannable 01–03 Key Features rows.',
      },
      scroll: {
        src: '/work/practice-scroll.webp',
        alt: 'Extended desktop page capture of Practice Architects showing studio profile, four discipline links, photo gallery and competitions block',
        width: 1600,
        height: 4000,
        caption: 'Continuous scroll pacing from studio ethos into Selected Practice disciplines, photo gallery and competition highlights.',
      },
    },
    overview: {
      whatItIs:
        'A studio portfolio website for Practice Architects, an architectural practice founded in 2011 by Ar. Shashiker Chowdhary.',
      whoItServes:
        'Prospective residential, institutional and commercial clients, collaborators and design competition reviewers evaluating studio breadth.',
      purpose:
        'Present a restrained, high-contrast architectural showcase while routing visitors directly into the studio’s four specialized practice areas.',
    },
    projectContext: {
      heading: 'Portfolio Architecture & Multi-Discipline Clarity',
      summary:
        'Based on the live public routes and studio structure, the site avoids heavy decorative clutter so spatial work remains legible.',
      considerations: [
        'Organize four distinct service pillars — Architecture, Interior, Planning and Landscape — without overwhelming the opening studio screen.',
        'Provide dedicated sub-routes (/architecture, /interior, /planning, /landscape) so visitors can inspect work by discipline.',
        'Balance editorial studio credentials and competition recognition ("Freedom Pokect") alongside direct studio contact paths.',
      ],
    },
    confirmedRole: {
      summary:
        'Included in Ronit Khorjuvekar’s portfolio as a responsive editorial architecture build centered on structured imagery and clear project discovery.',
      portfolioFocus: 'Responsive portfolio build, visual system and multi-discipline discovery',
      verificationNote:
        'Specific division of visual design, CMS setup and implementation duties remains pending owner confirmation.',
    },
    verifiedFeatures: {
      observable: [
        {
          code: '01',
          title: 'Four Dedicated Discipline Routes',
          detail:
            'Public top navigation routes visitors directly to /architecture, /interior, /planning and /landscape portfolio collections.',
        },
        {
          code: '02',
          title: 'Structured Studio Introduction & Key Features',
          detail:
            'Opening canvas pairs studio history (founded 2011) with a 01–03 numbered Key Features overview and turnkey execution scope.',
        },
        {
          code: '03',
          title: 'Selected Practice, Photo Gallery & Competitions',
          detail:
            'Homepage sections surface Selected Practice cards, studio photography and competition entry coverage ("Freedom Pokect").',
        },
        {
          code: '04',
          title: 'High-Contrast Editorial Typographic Hierarchy',
          detail:
            'Dark-surface homepage composition paired with neutral warm stone accents keeps dense architectural descriptions calm and readable.',
        },
      ],
      scrollHighlights: [
        { step: '01', label: 'Studio Introduction', note: 'Founding year (2011), principal architect attribution and studio portrait.' },
        { step: '02', label: 'Selected Practice', note: 'Cross-disciplinary gateways across Architecture, Interior, Planning and Landscape.' },
        { step: '03', label: 'Photo Gallery & Competitions', note: 'Curated visual documentation and competition spotlight section.' },
        { step: '04', label: 'Studio Contact Index', note: 'Clean bottom navigation and direct contact access.' },
      ],
    },
    metadata: {
      title: 'Practice Architects — Architecture Website Case Study',
      description:
        'Architecture portfolio website case study for Practice Architects showcasing architecture, interior design, urban planning and landscape projects.',
    },
  },
  'only-test-series': {
    industry: 'EdTech & Competitive Exam Prep',
    projectType: 'Student Practice-Test Web Application',
    summary:
      'Practice-test web application for students preparing for NEET UG, JEE Main and MHT CET — built around exam filtering, chapter-wise practice and structured result analysis.',
    screenshots: {
      desktop: {
        src: '/work/ots-desktop.webp',
        alt: 'Only Test Series desktop homepage featuring indigo hero, NEET UG / JEE Main / MHT CET navigation and Free to start practice headline',
        width: 1920,
        height: 1200,
        caption: 'Desktop entry highlighting free practice start, top announcement bar for MHT CET PCM/PCB and exam navigation.',
      },
      mobile: {
        src: '/work/ots-mobile.webp',
        alt: 'Only Test Series mobile viewport stacking student preview card, exam tags and Start a free test button',
        width: 780,
        height: 1688,
        caption: 'Mobile student landing view prioritizing single-thumb CTA access and exam reassurance.',
      },
      scroll: {
        src: '/work/ots-scroll.webp',
        alt: 'Extended desktop capture of Only Test Series showing exam tracks, four-step study workflow, practice modes, sample analysis and FAQs',
        width: 1600,
        height: 4000,
        caption: 'Public landing journey explaining the four-step study loop, test modes and multi-view result review.',
      },
    },
    overview: {
      whatItIs:
        'An online practice-test web application (an Only Education product) built around focused entrance-exam preparation.',
      whoItServes:
        'Aspirants preparing for NEET UG, JEE Main and MHT CET across PCM and PCB subject groups.',
      purpose:
        'Help students move smoothly from picking a chapter or full mock exam to reviewing performance insights and planning next revision steps.',
    },
    projectContext: {
      heading: 'Exam Preparation Structure & Clarity',
      summary:
        'Publicly observable routes prioritize low-friction onboarding before account creation while covering multiple exam formats.',
      considerations: [
        'Support distinct exam syllabi (NEET UG, JEE Main and MHT CET) from shared top-level navigation queries (?exam=neet, ?exam=jee, ?exam=mhtcet).',
        'Explain test variety clearly across chapter/topic drills, custom tests, previous-year papers and full mock simulations.',
        'Include adjacent student utility tools on public routes such as /neet-college-predictor and study /articles alongside /sign-in and /signup.',
      ],
    },
    confirmedRole: {
      summary:
        'Listed in Ronit Khorjuvekar’s portfolio as a featured EdTech web application focused on exam practice discovery and public student onboarding flows.',
      portfolioFocus: 'Web application UI and public student exam discovery flows',
      verificationNote:
        'Internal role distribution, authenticated test-runner mechanics and server infrastructure remain unconfirmed and are omitted intentionally.',
    },
    verifiedFeatures: {
      observable: [
        {
          code: '01',
          title: 'Multi-Exam Entry Filtering',
          detail:
            'Header links route directly to chapter views scoped by NEET UG, JEE Main and MHT CET (PCM & PCB) without forcing immediate registration.',
        },
        {
          code: '02',
          title: 'Four-Step Student Practice Model',
          detail:
            'Public walkthrough outlines the Choose → Practise → Understand → Improve study cycle alongside topic and custom test modes.',
        },
        {
          code: '03',
          title: 'Four Practice Formats & Sample Analysis',
          detail:
            'Presents Chapter and Topic Tests, Custom Tests, Previous-Year Papers and Full Mock Tests backed by a public six-view result analysis preview.',
        },
        {
          code: '04',
          title: 'NEET College Predictor & Study Articles',
          detail:
            'Extends beyond tests via public /neet-college-predictor rank matching, student stories, FAQs and revision /articles.',
        },
      ],
      scrollHighlights: [
        { step: '01', label: 'Hero & Exam Track Switcher', note: 'Direct entry for NEET UG, JEE Main and MHT CET aspirants.' },
        { step: '02', label: 'Choose → Practise → Understand → Improve', note: 'Step-by-step orientation showing chapter-level drill progression.' },
        { step: '03', label: 'Four Practice Modes & Analysis', note: 'Comparison across topic tests, custom tests, PYQs and full mocks.' },
        { step: '04', label: 'Predictor, FAQs & Conversion Bar', note: 'Public college predictor utility and free test signup CTA.' },
      ],
    },
    metadata: {
      title: 'Only Test Series — EdTech Web Application Case Study',
      description:
        'EdTech web application case study for Only Test Series featuring NEET UG, JEE Main and MHT CET chapter drills, mock tests and exam analysis views.',
    },
  },
  'only-education': {
    industry: 'Higher Education & Admissions',
    projectType: 'Multi-Stream Education Portal',
    summary:
      'Education discovery platform spanning Engineering, Medical, Dental, MBA, Design, Law, Media and Study Abroad — combining search, rankings, course listings and student enquiry journeys.',
    screenshots: {
      desktop: {
        src: '/work/oe-desktop.webp',
        alt: 'Only Education desktop homepage showing loaded Only Education logo, global search bar, stream dropdowns and campus hero',
        width: 1920,
        height: 1200,
        caption: 'Freshly verified desktop capture showing full header navigation, loaded brand mark, keyboard-hinted search input and campus hero.',
      },
      mobile: {
        src: '/work/oe-mobile.webp',
        alt: 'Only Education mobile viewport showing compact navbar logo, search toggle, menu trigger, search bar and floating call/WhatsApp actions',
        width: 780,
        height: 1688,
        caption: 'Verified mobile capture presenting immediate college search bar, helpline trigger and thumb-reachable contact buttons.',
      },
      scroll: {
        src: '/work/oe-scroll.webp',
        alt: 'Extended desktop scroll capture of Only Education covering search hero, Only Test Series card, IIM management cards, YouTube expert sessions and NIRF college rankings table',
        width: 1600,
        height: 4000,
        caption: 'Extended scroll structure illustrating high-density academic discovery organized into scannable modules.',
      },
      sections: [
        {
          src: '/work/oe-screen-1.webp',
          alt: 'Only Education hero band with Choose One Choose Wisely headline, global search input and stream navigation bar',
          width: 1280,
          height: 800,
          label: '01 · Search & Navigation Header',
          caption:
            'Dual-row header pairing brand search (⌘E / ⌘K), Login trigger and stream menus across Engineering, Medical, Dental, MBA, Design, Law, Media and Study Abroad.',
        },
        {
          src: '/work/oe-screen-2.webp',
          alt: 'Only Test Series cross-platform promo section embedded on Only Education with JEE Main and NEET mock test cards',
          width: 1280,
          height: 800,
          label: '02 · Exam Prep Ecosystem Integration',
          caption:
            'Dedicated cross-product card directing Engineering and Medical aspirants cleanly into JEE Main and NEET test series on onlytestseries.com.',
        },
        {
          src: '/work/oe-screen-3.webp',
          alt: 'Top Management Colleges in India section with city filter tabs and IIMA, IIMC, FMS, IIMB, XLRI and SPJIMR fee and package cards',
          width: 1280,
          height: 800,
          label: '03 · Filtered College Cards',
          caption:
            'City and stream filters (All India, Mumbai, New Delhi, Chennai, Pune, Hyderabad, Bangalore) exposing package and fee metrics cleanly.',
        },
        {
          src: '/work/oe-screen-4.webp',
          alt: 'NIRF Top Rank Colleges comparative table with Engineering, Management, Medical, Law and Pharmacy discipline tabs',
          width: 1280,
          height: 800,
          label: '04 · Tabbed NIRF Rankings Table',
          caption:
            'Comparative data table switching across major degree streams with NIRF rank, first-year fees and placement package columns.',
        },
        {
          src: '/work/oe-screen-5.webp',
          alt: 'Quick Shorts vertical exam update reels alongside Study Abroad MBBS destination cards for Nepal, Russia, Georgia and Kazakhstan',
          width: 1280,
          height: 800,
          label: '05 · Quick Shorts & Study Abroad',
          caption:
            'Compact vertical video updates above country cards highlighting international MBBS admission destinations.',
        },
        {
          src: '/work/oe-screen-6.webp',
          alt: 'Education News section featuring top editorial pick CAT 2026 guidelines alongside Latest Updates feed',
          width: 1280,
          height: 800,
          label: '06 · Editorial News & Live Updates',
          caption:
            'Split editorial layout pairing featured exam guidelines with time-stamped counselling and registration alerts.',
        },
      ],
    },
    overview: {
      whatItIs:
        'A dynamic higher-education information and discovery portal covering Indian colleges, entrance exams and overseas study destinations.',
      whoItServes:
        'Students and parents comparing institutions, fees, cutoffs, exam schedules, articles and admission pathways across seven major academic streams.',
      purpose:
        'Consolidate structured college comparisons, exam news and direct counselling touchpoints inside an approachable, searchable portal.',
    },
    projectContext: {
      heading: 'Information Density & Student Enquiry Pathways',
      summary:
        'Inspecting the public portal highlights the challenge of organizing hundreds of state/stream directories alongside fast enquiry options.',
      considerations: [
        'Structure multi-stream dropdowns across Engineering, Medical, Dental, MBA, Design, Law and Media alongside state and ownership filters (/universities/engineering).',
        'Surface quick-compare decision points — NIRF rankings, total fees and highest package figures — inside both card grids and sortable tabs.',
        'Keep counselling enquiry triggers (+91 phone helpline, WhatsApp quick actions and resource verification prompts) accessible without blocking organic browsing.',
      ],
    },
    confirmedRole: {
      summary:
        'Featured in Ronit Khorjuvekar’s portfolio as a structured education platform simplifying course/college comparison and student enquiry flows.',
      portfolioFocus: 'Course comparison layout structure and prospective student enquiry flow',
      verificationNote:
        'Detailed internal engineering allocation, CMS/database specifics and traffic figures remain pending owner confirmation.',
    },
    verifiedFeatures: {
      observable: [
        {
          code: '01',
          title: 'Global Search & Keyboard Shortcuts',
          detail:
            'Persistent header search trigger (⌘E) paired with hero search input (⌘K) across colleges, courses and entrance exams.',
        },
        {
          code: '02',
          title: 'State & Ownership Directory Routing',
          detail:
            'Dedicated listing views such as /universities/engineering support Private, Government and state-filtered university browsing.',
        },
        {
          code: '03',
          title: 'NIRF Rankings & City-Filtered Carousels',
          detail:
            'Side-by-side institution comparisons pairing city pills, fee ranges, placement figures and multi-stream ranking tabs.',
        },
        {
          code: '04',
          title: 'Ecosystem Cross-Linking & Multimedia Feeds',
          detail:
            'Integrates Only Test Series cards, YouTube career sessions, Quick Shorts, international MBBS destination pages and time-stamped Education News.',
        },
      ],
      scrollHighlights: [
        { step: '01', label: 'Hero & Global Search', note: 'Verified logo header, keyboard-hinted search and multi-stream taxonomy.' },
        { step: '02', label: 'Only Test Series & MBA Cards', note: 'Exam prep callouts paired with city-filterable institution cards.' },
        { step: '03', label: 'YouTube Sessions & NIRF Table', note: 'Curated guidance videos above comparative NIRF stream rankings.' },
        { step: '04', label: 'Quick Shorts, Study Abroad & News', note: 'Vertical video updates, international MBBS tracks and live education news.' },
      ],
    },
    metadata: {
      title: 'Only Education — Education Website Case Study',
      description:
        'Education platform case study for Only Education featuring multi-stream college search, NIRF rankings, exam guides and student enquiry pathways.',
    },
  },
  'yes-its-pawsible': {
    industry: 'Pet Services',
    projectType: 'Service Business Website',
    summary: 'Website for a pet-services brand. URL, real screenshots and verified details remain pending.',
    screenshots: {
      desktop: null,
      mobile: null,
      scroll: null,
    },
    overview: {
      whatItIs: 'Service business website (entry reserved in typed catalog pending asset verification).',
      whoItServes: 'Pet owners exploring services and booking information.',
      purpose: 'Pending live URL and verified project assets prior to public case study publication.',
    },
    projectContext: {
      heading: 'Publication Status',
      summary: 'Case study remains unpublished until the live domain, genuine screenshots and confirmed scope are supplied.',
      considerations: [],
    },
    confirmedRole: {
      summary: 'Pending owner confirmation alongside live URL and real screenshots.',
      verificationNote: 'Unpublished intentionally so zero placeholder screenshots or unverified claims go live.',
    },
    verifiedFeatures: {
      observable: [],
      scrollHighlights: [],
    },
    metadata: {
      title: "Yes It's Pawsible — Case Study Pending",
      description: "Yes It's Pawsible case study entry (unpublished pending asset confirmation).",
    },
  },
};

function buildRecord(project: Project): CaseStudyRecord {
  const details = CASE_STUDY_DETAILS[project.slug];
  if (!details) {
    throw new Error(`Missing case study metadata entry for project slug "${project.slug}".`);
  }
  return {
    ...details,
    slug: project.slug,
    projectNumber: project.index,
    title: project.title,
    category: project.category,
    domain: project.domain,
    liveUrl: project.liveUrl,
    caseStudyUrl: project.caseStudyUrl,
    theme: project.theme,
    published: project.published,
    brandColors: PALETTES[project.theme],
  };
}

export const caseStudies: readonly CaseStudyRecord[] = projects.map(buildRecord);

export function getPublishedCaseStudies(): CaseStudyRecord[] {
  return caseStudies.filter((item) => item.published);
}

export function getAllCaseStudySlugs(): { slug: string }[] {
  return getPublishedCaseStudies().map((item) => ({ slug: item.slug }));
}

export function getCaseStudyBySlug(slug: string): CaseStudyRecord | null {
  const match = caseStudies.find((item) => item.slug === slug);
  if (!match || !match.published) {
    return null;
  }
  return match;
}

export function getNextPublishedCaseStudy(currentSlug: string): CaseStudyRecord | null {
  const published = getPublishedCaseStudies();
  if (published.length <= 1) return null;
  const idx = published.findIndex((item) => item.slug === currentSlug);
  if (idx === -1) return published[0] ?? null;
  return published[(idx + 1) % published.length] ?? null;
}

export function getPublishedCaseStudyCount(): number {
  return getPublishedCaseStudies().length;
}
