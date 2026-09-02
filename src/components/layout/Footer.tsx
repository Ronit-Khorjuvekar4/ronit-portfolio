import Link from "next/link";

import { navigationItems } from "@/data/navigation";
import { siteConfig } from "@/data/site";

import { Container } from "../ui/Container";

export function Footer() {
  return (
    <footer>
      <Container>
        <p>{siteConfig.name}</p>
        <p>{siteConfig.role}</p>

        <nav aria-label="Footer navigation">
          <ul>
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <small>
          &copy; {new Date().getFullYear()} {siteConfig.name}
        </small>
      </Container>
    </footer>
  );
}
