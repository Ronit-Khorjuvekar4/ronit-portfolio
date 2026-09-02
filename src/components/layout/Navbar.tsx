import Link from "next/link";

import {
  navigationCallToAction,
  navigationItems,
} from "@/data/navigation";
import { siteConfig } from "@/data/site";

import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

export function Navbar() {
  return (
    <header>
      <Container className="flex items-center justify-between gap-4 py-4">
        <Link
          href={siteConfig.homeHref}
          aria-label={`${siteConfig.name}, home`}
        >
          {siteConfig.name}
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="flex flex-wrap items-center gap-4">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <Button href={navigationCallToAction.href}>
          {navigationCallToAction.label}
        </Button>
      </Container>
    </header>
  );
}
