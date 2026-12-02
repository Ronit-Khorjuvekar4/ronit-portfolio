// RONIT — Concept D · Selected Work content (single source of truth for project identities, URLs & assets).
// Chips describe what each site contains — not unconfirmed role or outcome claims.
// Published projects link directly to `/work/[slug]`; unpublished entries (`published: false`) keep `caseStudyUrl: null`.

export interface ProjectTheme {
  cls: 'kerala' | 'practice' | 'ots' | 'oe' | 'paws';
}

export interface Project {
  index: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  chipsLabel: string;
  chips: string[];
  liveUrl: string | null;
  published: boolean;
  caseStudyUrl: string | null;
  domain: string;
  theme: ProjectTheme['cls'];
  desktop: string | null;
  scroll: string | null;
  mobile: string | null;
  desktopAlt?: string;
  scrollAlt?: string;
  mobileAlt?: string;
}

const RAW_PROJECTS: Omit<Project, 'caseStudyUrl'>[] = [
  {
    index: '01',
    slug: 'the-kerala-table',
    title: 'The Kerala Table',
    category: 'Hospitality / Brand Website',
    description: 'Brand website for an authentic Kerala restaurant in Vashi, Navi Mumbai.',
    chipsLabel: 'Inside the site',
    chips: ['Brand website', 'Menu', 'Table reservations', 'Story & gallery'],
    liveUrl: 'https://thekeralatable.com',
    published: true,
    domain: 'thekeralatable.com',
    theme: 'kerala',
    desktop: '/work/kerala-desktop.webp',
    scroll: '/work/kerala-scroll.webp',
    mobile: '/work/kerala-mobile.webp',
    desktopAlt: 'The Kerala Table website first screen on desktop showing the dining room hero',
    scrollAlt: 'The Kerala Table website on desktop: homepage with the restaurant interior',
    mobileAlt: 'The Kerala Table website on a phone',
  },
  {
    index: '02',
    slug: 'practice-architects',
    title: 'Practice Architects',
    category: 'Architecture / Portfolio Website',
    description:
      'Portfolio for a multidisciplinary studio working across architecture, interiors, planning and landscape.',
    chipsLabel: 'Inside the site',
    chips: ['Portfolio website', 'Four disciplines', 'Project gallery', 'Competitions'],
    liveUrl: 'https://practicearchitects.in',
    published: true,
    domain: 'practicearchitects.in',
    theme: 'practice',
    desktop: '/work/practice-desktop.webp',
    scroll: '/work/practice-scroll.webp',
    mobile: '/work/practice-mobile.webp',
    desktopAlt: 'Practice Architects website first screen on desktop featuring studio introduction and key facts',
    scrollAlt: 'Practice Architects website on desktop: studio introduction',
    mobileAlt: 'Practice Architects website on a phone',
  },
  {
    index: '03',
    slug: 'only-test-series',
    title: 'Only Test Series',
    category: 'EdTech / Web Application',
    description:
      'Practice-test platform for students preparing for NEET UG, JEE Main and MHT CET.',
    chipsLabel: 'Inside the site',
    chips: ['Web application', 'Chapter & mock tests', 'Previous-year papers', 'Result reports'],
    liveUrl: 'https://onlytestseries.com',
    published: true,
    domain: 'onlytestseries.com',
    theme: 'ots',
    desktop: '/work/ots-desktop.webp',
    scroll: '/work/ots-scroll.webp',
    mobile: '/work/ots-mobile.webp',
    desktopAlt: 'Only Test Series homepage first screen on desktop for NEET UG, JEE Main and MHT CET practice',
    scrollAlt: 'Only Test Series website on desktop: practice tests for NEET UG, JEE Main and MHT CET',
    mobileAlt: 'Only Test Series on a phone',
  },
  {
    index: '04',
    slug: 'only-education',
    title: 'Only Education',
    category: 'Education / Dynamic Website',
    description:
      'Education platform covering colleges, exams, admissions and study abroad — across engineering, medical, dental, MBA, design, law and media.',
    chipsLabel: 'Inside the site',
    chips: ['Dynamic website', 'College rankings', 'Exam test series', 'Study abroad', 'News'],
    liveUrl: 'https://onlyeducation.in',
    published: true,
    domain: 'onlyeducation.in',
    theme: 'oe',
    desktop: '/work/oe-desktop.webp',
    scroll: '/work/oe-scroll.webp',
    mobile: '/work/oe-mobile.webp',
    desktopAlt: 'Only Education homepage first screen on desktop with navigation bar, search bar and campus hero',
    scrollAlt: 'Only Education website on desktop: college search, test series and rankings',
    mobileAlt: 'Only Education on a phone',
  },
  {
    index: '05',
    slug: 'yes-its-pawsible',
    title: "Yes It's Pawsible",
    category: 'Service Business Website',
    description:
      'Website for a pet-services brand. URL and real screenshots are pending confirmation.',
    chipsLabel: 'Project type',
    chips: ['Service business website', 'Pet services'],
    liveUrl: null,
    published: false,
    domain: 'URL pending confirmation',
    theme: 'paws',
    desktop: null,
    scroll: null,
    mobile: null,
  },
];

export const projects: Project[] = RAW_PROJECTS.map((project) => ({
  ...project,
  caseStudyUrl: project.published ? `/work/${project.slug}` : null,
}));
