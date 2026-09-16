export interface Project {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tag: string;
  year: string;
  href?: `https://${string}`;
  featured?: boolean;
}
