import type { ProcessStep } from "@/types/common";

export const processSteps = [
  {
    number: "01",
    title: "Discover",
    description:
      "We clarify what your business does, who it serves, and what the website must achieve.",
  },
  {
    number: "02",
    title: "Plan",
    description:
      "I map the pages, content hierarchy, and clearest route from visit to enquiry.",
  },
  {
    number: "03",
    title: "Build",
    description:
      "The responsive website takes shape in code, with regular previews as it develops.",
  },
  {
    number: "04",
    title: "Refine",
    description:
      "We review the details, tighten the experience, and test it across real screen sizes.",
  },
  {
    number: "05",
    title: "Launch",
    description:
      "Once everything is ready, I help move the approved website live and hand it over clearly.",
  },
] satisfies readonly ProcessStep[];
