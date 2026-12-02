// RONIT — Concept D · Centralized site identity & SEO baseline derived from single-source content modules.
import { profile } from '@/content/profile';
import { services } from '@/content/services';

export const siteConfig = {
  siteName: profile.name,
  brandMark: 'ronit.',
  developerName: profile.name,
  jobTitle: profile.title,
  locationLabel: 'Mumbai, India',
  language: 'en',
  locale: 'en_IN',
  defaultTitle: 'Ronit Khorjuvekar | Freelance Full-Stack Web Developer',
  titleTemplate: `%s | ${profile.name}`,
  defaultDescription:
    'Creative full-stack developer in Mumbai with 4+ years of experience building custom websites, web applications, e-commerce experiences and AI automations.',
  homePath: '/',
  ogImages: {
    home: '/og/home.png',
    caseStudyPrefix: '/og',
  },
  // Populate strictly with confirmed public profile URLs once verified by Ronit.
  verifiedSocialUrls: [] as readonly string[],
  knownCapabilities: [
    'Next.js',
    'Node.js',
    'Python',
    'MySQL',
    'Custom Website Development',
    'E-commerce Development',
    'Landing Page Development',
    'Premium Portfolio Websites',
    'Full-Stack Web Applications',
    'Technical SEO',
    'AI Integration and Automation',
  ] as const,
  services,
} as const;
