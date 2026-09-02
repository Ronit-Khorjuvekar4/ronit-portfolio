import type { NavigationItem } from "@/types/common";

export const navigationTargets = {
  work: "#work",
  services: "#services",
  about: "#about",
  contact: "#contact",
} as const;

export const navigationItems = [
  { label: "Work", href: navigationTargets.work },
  { label: "Services", href: navigationTargets.services },
  { label: "About", href: navigationTargets.about },
  { label: "Contact", href: navigationTargets.contact },
] satisfies readonly NavigationItem[];

export const navigationCallToAction = {
  label: "Start a project",
  href: navigationTargets.contact,
} satisfies NavigationItem;
