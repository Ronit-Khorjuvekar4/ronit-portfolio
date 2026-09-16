import type { Project } from "@/types/project";

export const projects = [
  {
    id: "practice-architects",
    number: "01",
    title: "Practice Architects",
    category: "Architecture",
    description:
      "An editorial architecture portfolio built around generous imagery, clear project discovery and a quiet, confident visual system.",
    image: "/images/projects/practice-architects-placeholder.svg",
    tag: "Responsive build",
    year: "2025",
    href: "https://practicearchitects.in/",
  },
  {
    id: "onlyeducation",
    number: "02",
    title: "OnlyEducation",
    category: "Education",
    description:
      "A structured education platform that makes courses easier to compare and gives prospective students a direct path to enquire.",
    image: "/images/projects/onlyeducation-placeholder.svg",
    tag: "Enquiry flow",
    year: "2025",
    href: "https://onlyeducation.in/",
  },
  {
    id: "the-kerala-table",
    number: "03",
    title: "The Kerala Table",
    category: "Food",
    description:
      "A warm restaurant experience pairing an atmospheric food story with a practical, easy-to-scan menu and reservation journey.",
    image: "/images/projects/the-kerala-table-placeholder.svg",
    tag: "Menu & brand",
    year: "2025",
    href: "https://thekeralatable.com/",
  },
  {
    id: "yesitspawsible",
    number: "04",
    title: "yesitspawsible",
    category: "Pet Services",
    description:
      "A friendly pet-services site that keeps the personality playful while making services, availability and booking feel effortless.",
    image: "/images/projects/yesitspawsible-placeholder.svg",
    tag: "Brand site",
    year: "2025",
  },
] satisfies readonly Project[];
