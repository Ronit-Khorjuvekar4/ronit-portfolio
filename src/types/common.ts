export interface NavigationItem {
  label: string;
  href: string;
}

export interface Industry {
  id: string;
  number: string;
  title: string;
  description: string;
  href?: string;
  accent?: boolean;
  icon?: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}
