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
  sectionLabel: '(05) How I Build',
  heading: {
    line1: 'From idea',
    line2Bold: 'to experience.',
  },
  stages: [
    {
      number: '01',
      title: 'Discover',
      description: 'Understanding the problem space, content model and user workflows before writing code.',
    },
    {
      number: '02',
      title: 'Design',
      description: 'Structuring layout hierarchy, typography and interaction details in tight prototype loops.',
    },
    {
      number: '03',
      title: 'Develop',
      description: 'Building modular frontend interfaces, APIs and validation with accessibility and speed in mind.',
    },
    {
      number: '04',
      title: 'Launch',
      description: 'Testing across real viewports, auditing performance and shipping clean production builds.',
    },
  ],
};
