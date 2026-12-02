// RONIT — Concept D · Process section content (#process, 4 stages).

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}

export interface ProcessContent {
  sectionLabel: string;
  heading: {
    line1: string;
    line2Bold: string;
  };
  stages: readonly ProcessStage[];
}

export const processContent: ProcessContent = {
  sectionLabel: '(05) Process',
  heading: {
    line1: 'From idea',
    line2Bold: 'to experience.',
  },
  stages: [
    {
      number: '01',
      title: 'Discover',
      description: 'Goals, audience and content, mapped before anything is drawn.',
    },
    {
      number: '02',
      title: 'Design',
      description: 'Structure and visual direction, shared as a clickable prototype.',
    },
    {
      number: '03',
      title: 'Develop',
      description: 'Built, connected and tested on real devices and real content.',
    },
    {
      number: '04',
      title: 'Launch',
      description: 'Deployed, checked and refined once real visitors arrive.',
    },
  ],
};
