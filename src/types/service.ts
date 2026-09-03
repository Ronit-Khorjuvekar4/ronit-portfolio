export interface Service {
  id: string;
  number: string;
  title: string;
  description: string;
  featured: boolean;
  tags?: readonly string[];
}
