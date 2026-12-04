// RONIT — Concept D · Centralized personal profile & About content.
// Update portrait.src once Ronit provides an approved high-resolution 4:5 portrait photo.

export interface PortraitConfig {
  /** Path under /public (e.g. '/images/ronit/portrait.webp') or null while placeholder is active. */
  src: string | null;
  alt: string;
  caption: string;
  placeholderLabel: string;
  placeholderSpec: string;
}

export interface WorkPrinciple {
  step: string;
  title: string;
  description: string;
}

export interface Profile {
  name: string;
  title: string;
  location: string;
  experienceYears: string;
  experienceLabelLines: readonly [string, string];
  sectionLabel: string;
  headline: {
    line1: string;
    line2Bold: string;
  };
  portrait: PortraitConfig;
  lead: string;
  bio: string;
  expertise: readonly string[];
  principles: readonly WorkPrinciple[];
  statement: {
    line1: string;
    line2Bold: string;
  };
}

export const profile: Profile = {
  name: 'Ronit Khorjuvekar',
  title: 'Creative Full-Stack Developer',
  location: 'Mumbai',
  experienceYears: '4+',
  experienceLabelLines: ['Years of software', 'development'],
  sectionLabel: '(02) About',
  headline: {
    line1: 'Curious by nature.',
    line2Bold: 'Creative by choice.',
  },
  portrait: {
    src: null,
    alt: 'Portrait of Ronit Khorjuvekar',
    caption: 'Ronit Khorjuvekar — Mumbai',
    placeholderLabel: 'Portrait placeholder',
    placeholderSpec: '4 : 5 · natural light · off-camera gaze',
  },
  lead: "Hey, I'm Ronit Khorjuvekar, a creative full-stack developer with over four years of experience building websites, digital platforms and intelligent solutions.",
  bio: 'I bring together thoughtful design, modern development and creative technology to build experiences that look distinctive and work beautifully.',
  expertise: [
    'Custom web development',
    'E-commerce systems',
    'Dynamic websites',
    'Backend & API engineering',
    'Full-stack web applications',
    'Technical SEO',
    'AI integration & automation',
  ],
  principles: [
    {
      step: 'i — Listen',
      title: 'Purpose first',
      description: 'Every build starts with clear goals, real users and the content it needs to serve.',
    },
    {
      step: 'ii — Shape',
      title: 'A point of view',
      description: 'A distinct visual direction and interface crafted around the subject — never a generic template.',
    },
    {
      step: 'iii — Build',
      title: 'Made to last',
      description: 'Clean architecture, strong performance and accessibility baked in from the start.',
    },
  ],
  statement: {
    line1: 'Beautiful on the outside.',
    line2Bold: 'Powerful under the hood.',
  },
};
