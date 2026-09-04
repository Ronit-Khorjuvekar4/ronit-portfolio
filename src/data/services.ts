import type { Service } from "@/types/service";

export const services = [
  {
    id: "website-development",
    number: "01",
    title: "Website Development",
    description:
      "Responsive business websites planned, designed, and built around what your customers need to do next.",
    featured: true,
    tags: [
      "Responsive build",
      "Business websites",
      "Landing pages",
      "Enquiry flows",
      "Speed and SEO basics",
    ],
  },
  {
    id: "digital-marketing",
    number: "02",
    title: "Digital Marketing",
    description:
      "Practical campaigns and content direction designed to bring the right audience to your business.",
    featured: false,
  },
  {
    id: "graphic-design",
    number: "03",
    title: "Graphic Design",
    description:
      "Clear, consistent brand and campaign assets that work across your website and marketing.",
    featured: false,
  },
  {
    id: "video-editing-and-shooting",
    number: "04",
    title: "Video Editing & Shooting",
    description:
      "Purposeful short-form content for social and campaigns, from the shoot through the final edit.",
    featured: false,
  },
] satisfies readonly Service[];
