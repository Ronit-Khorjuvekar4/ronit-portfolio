"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  navigationCallToAction,
  navigationItems,
} from "@/data/navigation";
import { siteConfig } from "@/data/site";

import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-foreground/10 bg-brand-background/95 backdrop-blur-md">
      <Container className="relative flex min-h-[4.5rem] items-center justify-between gap-4 md:min-h-20">
        <Link
          href={siteConfig.homeHref}
          aria-label={`${siteConfig.name}, home`}
          className="font-display text-[0.8125rem] font-semibold leading-none tracking-[0.02em] sm:text-[0.9375rem]"
        >
          {siteConfig.name.toUpperCase()}
        </Link>

        <nav aria-label="Primary navigation" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-8 font-sans text-[0.8125rem] font-medium leading-none">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="relative block py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform hover:after:origin-left hover:after:scale-x-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden md:block">
          <Button
            href={navigationCallToAction.href}
            variant="accent"
            icon="↗"
            className="min-h-0 px-5 py-3 text-[0.8125rem]"
          >
            {navigationCallToAction.label}
          </Button>
        </div>

        <button
          type="button"
          aria-controls="mobile-navigation"
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setIsOpen((open) => !open)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-foreground/30 px-4 font-sans text-xs font-semibold uppercase tracking-[0.08em] md:hidden"
        >
          {isOpen ? "Close" : "Menu"}
        </button>

        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!isOpen}
          className="absolute inset-x-site-gutter top-full border border-brand-line bg-brand-surface p-3 shadow-[0_18px_45px_rgba(21,21,21,0.12)] md:hidden"
        >
          <ul className="font-sans text-lg font-medium">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-14 items-center justify-between border-b border-brand-line px-3 last:border-b-0"
                >
                  {item.label}
                  <span aria-hidden="true">↘</span>
                </Link>
              </li>
            ))}
            <li className="pt-3">
              <Button
                href={navigationCallToAction.href}
                variant="accent"
                icon="→"
                onClick={() => setIsOpen(false)}
                className="w-full"
              >
                {navigationCallToAction.label}
              </Button>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}
