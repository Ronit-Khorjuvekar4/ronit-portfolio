import type { NavigationItem } from "@/types/common";

export const navigationTargets = {
  services: "#services",
  work: "#work",
  about: "#about",
  process: "#process",
  faq: "#faq",
  contact: "#contact",
} as const;

export const navigationItems = [
  { label: "Services", href: navigationTargets.services },
  { label: "Work", href: navigationTargets.work },
  { label: "About", href: navigationTargets.about },
  { label: "Process", href: navigationTargets.process },
  { label: "FAQ", href: navigationTargets.faq },
  { label: "Contact", href: navigationTargets.contact },
] satisfies readonly NavigationItem[];

export const navigationCallToAction = {
  label: "Let's Talk",
  href: navigationTargets.contact,
} satisfies NavigationItem;
