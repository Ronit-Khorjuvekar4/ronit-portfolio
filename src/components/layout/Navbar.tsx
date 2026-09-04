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
    <header className="sticky top-0 z-50 bg-background/90 py-3 backdrop-blur-lg sm:py-4">
      <Container>
        <div className="relative flex min-h-14 items-center justify-between gap-4 border-b border-line px-1 text-foreground lg:min-h-[4.25rem] lg:rounded-full lg:border lg:border-primary/70 lg:bg-primary lg:px-3 lg:pl-7 lg:text-dark-section-text lg:shadow-[0_12px_30px_var(--shadow-color-soft)]">
          <Link
            href={siteConfig.homeHref}
            aria-label={`${siteConfig.name}, home`}
            className="font-sans text-[0.8125rem] font-bold uppercase leading-none tracking-[0.04em] lg:text-dark-section-text"
          >
            {siteConfig.name}
          </Link>

          <nav aria-label="Primary navigation" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-6 font-sans text-xs font-semibold leading-none text-dark-section-text/80 xl:gap-8">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block py-3 transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden lg:block">
            <Button
              href={navigationCallToAction.href}
              variant="accent"
              icon="↗"
              className="min-h-11 border-accent px-5 py-3 text-xs"
            >
              {navigationCallToAction.label}
            </Button>
          </div>

          <button
            type="button"
            aria-controls="mobile-navigation"
            aria-expanded={isOpen}
            aria-haspopup="true"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setIsOpen((open) => !open)}
            className="group relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-primary/35 text-primary transition-colors hover:border-primary hover:bg-primary hover:text-dark-section-text lg:hidden"
          >
            <span aria-hidden="true" className="relative block size-6">
              <span
                className={`absolute left-1/2 top-1/2 h-0.5 rounded-full bg-current transition-[width,transform] duration-200 ${
                  isOpen
                    ? "w-5 -translate-x-1/2 -translate-y-1/2 rotate-45"
                    : "w-5 -translate-x-1/2 -translate-y-[0.3125rem]"
                }`}
              />
              <span
                className={`absolute left-1/2 top-1/2 h-0.5 rounded-full bg-current transition-[width,transform] duration-200 ${
                  isOpen
                    ? "w-5 -translate-x-1/2 -translate-y-1/2 -rotate-45"
                    : "w-3.5 -translate-x-1/2 translate-y-[0.1875rem]"
                }`}
              />
            </span>
          </button>

          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            hidden={!isOpen}
            className="absolute inset-x-0 top-[calc(100%+0.75rem)] overflow-hidden rounded-2xl border border-primary/70 bg-primary p-3 text-dark-section-text shadow-[0_20px_50px_var(--shadow-color-strong)] lg:hidden"
          >
            <ul className="font-sans text-base font-semibold">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-12 items-center justify-between border-b border-line-dark px-3 transition-colors hover:text-accent"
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
                  icon="↗"
                  onClick={() => setIsOpen(false)}
                  className="w-full"
                >
                  {navigationCallToAction.label}
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      </Container>
    </header>
  );
}
