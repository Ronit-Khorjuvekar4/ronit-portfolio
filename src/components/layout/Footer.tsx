import Link from "next/link";

import { navigationItems } from "@/data/navigation";
import { siteConfig } from "@/data/site";

import { Container } from "../ui/Container";

export function Footer() {
  return (
    <footer className="bg-brand-dark text-brand-on-dark">
      <Container className="pb-10 pt-[clamp(3.5rem,4.86vw,4.375rem)]">
        <div className="flex flex-col justify-between gap-12 border-b border-brand-line-dark pb-14 md:flex-row md:items-start">
          <div>
            <p className="font-display text-xl font-semibold leading-none tracking-[0.02em]">
              {siteConfig.name.toUpperCase()}
            </p>
            <p className="mt-3 font-sans text-[0.84375rem] leading-none text-brand-on-dark/55">
              {siteConfig.role}
            </p>
            <p className="mt-6 flex items-center gap-2.5 font-sans text-xs font-medium leading-none text-brand-on-dark/60">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-brand-accent"
              />
              Available for freelance projects
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-8 gap-y-4 font-sans text-[0.84375rem] font-medium leading-none text-brand-on-dark/80 lg:gap-x-11">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-brand-accent"
                  >
                    {item.label} <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 pt-7 font-sans text-xs leading-none text-brand-on-dark/40 sm:flex-row">
          <small>
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </small>
          <small>Designed and built by me</small>
        </div>
      </Container>
    </footer>
  );
}
