import type { Service } from "@/types/service";

export const services = [
  {
    id: "website-development",
    number: "01",
    title: "Website Development",
    description:
      "Custom responsive websites built around your requirements — structure, copy, layout and speed, handled end to end.",
    featured: true,
    tags: [
      "Responsive build",
      "Landing pages",
      "Enquiry flows",
      "Speed & SEO basics",
    ],
  },
  {
    id: "digital-marketing",
    number: "02",
    title: "Digital Marketing",
    description:
      "Helping businesses grow online — the paid and organic side of getting found.",
    featured: false,
  },
  {
    id: "graphic-design",
    number: "03",
    title: "Graphic Design",
    description:
      "Brand and campaign assets that stay consistent with the website.",
    featured: false,
  },
  {
    id: "video-editing-and-shooting",
    number: "04",
    title: "Video Editing & Shooting",
    description: "Short-form content for social, shot and cut in-house.",
    featured: false,
  },
] satisfies readonly Service[];
