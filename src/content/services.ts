// RONIT — Concept D · Technical expertise and stack capabilities.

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
  { name: 'Next.js', desc: 'Server-rendered React architecture built for speed, routing and technical SEO.' },
  { name: 'Node.js', desc: 'APIs, authentication, server validation and backend integrations.' },
  { name: 'Python', desc: 'Data pipelines, automation scripts and the logic behind AI workflows.' },
  { name: 'MySQL', desc: 'Relational schemas, structured records and dependable data storage.' },
  { name: 'AI Integration & Automation', desc: 'Connecting language models and APIs into practical software workflows.' },
  { name: 'Technical SEO', desc: 'Semantic HTML, metadata, structured data and crawlable site architecture.' },
];

export const services: readonly ServiceItem[] = [
  {
    n: '01',
    title: 'Custom Web Development',
    desc: 'Bespoke websites engineered around content architecture, responsive craft and distinctive visual systems.',
    tools: [0, 1, 5],
  },
  {
    n: '02',
    title: 'E-commerce Systems',
    desc: 'Storefront experiences with structured product catalogs, cart state and reliable checkout integrations.',
    tools: [0, 1, 3, 5],
  },
  {
    n: '03',
    title: 'High-Impact Web Experiences',
    desc: 'Interactive showcases, editorial pages and focused web experiences built around clarity and motion.',
    tools: [0, 5],
  },
  {
    n: '04',
    title: 'Creative & Portfolio Interfaces',
    desc: 'Distinctive, typography-led showcases with interactive canvas experiments and fluid choreography.',
    tools: [0, 5],
  },
  {
    n: '05',
    title: 'Full-Stack Web Applications',
    desc: 'End-to-end applications such as dashboards, portals and assessment platforms, from database to UI.',
    tools: [0, 1, 2, 3],
  },
  {
    n: '06',
    title: 'AI Integration & Automation',
    desc: 'Practical AI pipelines, structured content workflows and intelligent tooling built into web stacks.',
    tools: [2, 1, 4],
  },
];
