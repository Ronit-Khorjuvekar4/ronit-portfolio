// RONIT — Concept D · Selected Work content (facts and features observed on the live sites, 30 Nov 2026).
// Chips describe what each site contains — NOT Ronit's role. Add role labels only once Ronit confirms them.

export interface ProjectTheme { cls: 'kerala' | 'practice' | 'ots' | 'oe' | 'paws' }
export interface Project {
  index: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  chipsLabel: string;
  chips: string[];
  liveUrl: string | null;
  caseStudyUrl: string | null;           // null → "#" (as in the prototype) until /work/[slug] pages exist
  domain: string;
  theme: ProjectTheme['cls'];           // maps to .scard--{theme} in concept-d-work.css (brand colours)
  scroll: string | null;                 // tall desktop capture, scrolls on hover
  mobile: string | null;                 // mobile capture
  scrollAlt?: string;
  mobileAlt?: string;
}

export const projects: Project[] = [
  {
    index: '01', slug: 'the-kerala-table', title: 'The Kerala Table', category: 'Hospitality / Brand Website',
    description: 'Brand website for an authentic Kerala restaurant in Vashi, Navi Mumbai.',
    chipsLabel: 'Inside the site', chips: ['Brand website', 'Menu', 'Table reservations', 'Story & gallery'],
    liveUrl: 'https://thekeralatable.com', caseStudyUrl: null, domain: 'thekeralatable.com', theme: 'kerala',
    scroll: '/work/kerala-scroll.webp', mobile: '/work/kerala-mobile.webp',
    scrollAlt: 'The Kerala Table website on desktop: homepage with the restaurant interior',
    mobileAlt: 'The Kerala Table website on a phone',
  },
  {
    index: '02', slug: 'practice-architects', title: 'Practice Architects', category: 'Architecture / Portfolio Website',
    description: 'Portfolio for a multidisciplinary studio working across architecture, interiors, planning and landscape.',
    chipsLabel: 'Inside the site', chips: ['Portfolio website', 'Four disciplines', 'Project gallery', 'Competitions'],
    liveUrl: 'https://practicearchitects.in', caseStudyUrl: null, domain: 'practicearchitects.in', theme: 'practice',
    scroll: '/work/practice-scroll.webp', mobile: '/work/practice-mobile.webp',
    scrollAlt: 'Practice Architects website on desktop: studio introduction',
    mobileAlt: 'Practice Architects website on a phone',
  },
  {
    index: '03', slug: 'only-test-series', title: 'Only Test Series', category: 'EdTech / Web Application',
    description: 'Practice-test platform for students preparing for NEET UG, JEE Main and MHT CET.',
    chipsLabel: 'Inside the site', chips: ['Web application', 'Chapter & mock tests', 'Previous-year papers', 'Result reports'],
    liveUrl: 'https://onlytestseries.com', caseStudyUrl: null, domain: 'onlytestseries.com', theme: 'ots',
    scroll: '/work/ots-scroll.webp', mobile: '/work/ots-mobile.webp',
    scrollAlt: 'Only Test Series website on desktop: practice tests for NEET UG, JEE Main and MHT CET',
    mobileAlt: 'Only Test Series on a phone',
  },
  {
    index: '04', slug: 'only-education', title: 'Only Education', category: 'Education / Dynamic Website',
    description: 'Education platform covering colleges, exams, admissions and study abroad — across engineering, medical, dental, MBA, design, law and media.',
    chipsLabel: 'Inside the site', chips: ['Dynamic website', 'College rankings', 'Exam test series', 'Study abroad', 'News'],
    liveUrl: 'https://onlyeducation.in', caseStudyUrl: null, domain: 'onlyeducation.in', theme: 'oe',
    scroll: '/work/oe-scroll.webp', mobile: '/work/oe-mobile.webp',
    scrollAlt: 'Only Education website on desktop: college search, test series and rankings',
    mobileAlt: 'Only Education on a phone',
  },
  {
    index: '05', slug: 'yes-its-pawsible', title: "Yes It's Pawsible", category: 'Service Business Website',
    description: 'Website for a pet-services brand. Launching soon — real screenshots appear here once the URL is confirmed.',
    chipsLabel: 'Project type', chips: ['Service business website', 'Pet services'],
    liveUrl: null, caseStudyUrl: null, domain: 'URL pending confirmation', theme: 'paws',
    scroll: null, mobile: null,
  },
];
