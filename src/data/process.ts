import type { ProcessStep } from "@/types/common";

export const processSteps = [
  {
    number: "01",
    title: "Discover",
    description:
      "What the business does, who it sells to, what the site must achieve.",
  },
  {
    number: "02",
    title: "Plan",
    description:
      "Sitemap, section order and the enquiry path, agreed before design.",
  },
  {
    number: "03",
    title: "Build",
    description:
      "Responsive front-end, built mobile up, reviewed on a live link.",
  },
  {
    number: "04",
    title: "Refine",
    description:
      "Copy, spacing and speed passes. Two rounds of changes included.",
  },
  {
    number: "05",
    title: "Launch",
    description:
      "Domain, hosting, analytics, and a handover you can actually use.",
  },
] satisfies readonly ProcessStep[];
