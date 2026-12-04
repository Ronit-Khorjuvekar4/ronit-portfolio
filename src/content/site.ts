// RONIT — Concept D · Centralized site identity & SEO baseline derived from single-source content modules.
import { profile } from '@/content/profile';
import { services as expertise } from '@/content/services';

export const siteConfig = {
  siteName: profile.name,
  brandMark: 'ronit.',
  developerName: profile.name,
  jobTitle: profile.title,
  locationLabel: 'Mumbai, India',
  language: 'en',
  locale: 'en_IN',
  defaultTitle: 'Ronit Khorjuvekar — Creative Full-Stack Developer',
  titleTemplate: `%s | ${profile.name}`,
  defaultDescription:
    'Personal portfolio of Ronit Khorjuvekar, a creative full-stack developer in Mumbai with 4+ years of experience building Next.js websites, Node.js and Python web platforms, interactive experiences and AI automations.',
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
    'Custom Web Development',
    'E-commerce Systems',
    'High-Impact Web Experiences',
    'Creative & Portfolio Interfaces',
    'Full-Stack Web Applications',
    'Technical SEO',
    'AI Integration & Automation',
  ] as const,
  expertise,
} as const;
