import Link from "next/link";

import { navigationItems } from "@/data/navigation";
import { siteConfig } from "@/data/site";

import { Container } from "../ui/Container";

export function Footer() {
  return (
    <footer className="bg-dark-section text-dark-section-text">
      <Container className="pb-8 pt-[clamp(4rem,7vw,6.5rem)]">
        <div className="grid gap-12 border-b border-line-dark pb-[clamp(3.5rem,6vw,5rem)] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-accent">
              Ready when you are
            </p>
            <p className="mt-5 max-w-[12ch] text-balance font-sans text-[clamp(2.75rem,5.5vw,5.5rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
              Let&apos;s make your next website{" "}
              <span className="font-accent text-accent">work.</span>
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-4 font-sans text-sm font-semibold text-dark-section-text/75 sm:grid-cols-3 lg:grid-cols-2">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 transition-colors hover:text-accent"
                  >
                    {item.label} <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-5 pt-7 font-sans text-xs text-dark-section-muted sm:flex-row sm:items-center">
          <div>
            <p className="font-bold uppercase tracking-[0.08em] text-dark-section-text">
              {siteConfig.name}
            </p>
            <p className="mt-1.5">{siteConfig.role}</p>
          </div>
          <div className="sm:text-right">
            <p>© {new Date().getFullYear()} {siteConfig.name}</p>
            <p className="mt-1.5">Designed and built by Ronit</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
