// RONIT — Concept D · Services and illustrative technology capabilities ("every project gets the tools that fit it").

export interface TechnologyItem {
  name: string;
  desc: string;
}

export interface ServiceItem {
  n: string;
  title: string;
  desc: string;
  tools: readonly number[];
}

export const tools: readonly TechnologyItem[] = [
  { name: 'Next.js', desc: 'Fast, search-friendly pages — what your visitors see.' },
  { name: 'Node.js', desc: 'The engine behind forms, logins, payments and integrations.' },
  { name: 'Python', desc: 'Data processing and the logic behind AI features.' },
  { name: 'MySQL', desc: 'Where products, bookings or customer records are stored.' },
  { name: 'AI Integration & Automation', desc: 'Connecting AI to your tools to cut repetitive work.' },
  { name: 'Technical SEO', desc: 'Helping Google find, read and rank your site.' },
];

export const services: readonly ServiceItem[] = [
  {
    n: '01',
    title: 'Custom Website Development',
    desc: 'A website designed around your brand, content and customers — not a template.',
    tools: [0, 1, 5],
  },
  {
    n: '02',
    title: 'E-commerce Development',
    desc: 'An online store with clear product pages, a smooth checkout and room to grow.',
    tools: [0, 1, 3, 5],
  },
  {
    n: '03',
    title: 'Landing Pages',
    desc: 'One focused page for a launch, campaign or offer, built around a single action.',
    tools: [0, 5],
  },
  {
    n: '04',
    title: 'Premium Portfolio Websites',
    desc: 'A distinctive showcase for studios, creatives and professionals.',
    tools: [0, 5],
  },
  {
    n: '05',
    title: 'Full-Stack Web Applications',
    desc: 'Custom tools such as dashboards, portals and booking systems, from database to screen.',
    tools: [0, 1, 2, 3],
  },
  {
    n: '06',
    title: 'AI Integration & Automation',
    desc: 'Practical AI that answers, sorts or drafts for you, connected to tools you already use.',
    tools: [2, 1, 4],
  },
];
