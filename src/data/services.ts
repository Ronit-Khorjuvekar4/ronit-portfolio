import type { Service } from "@/types/service";

export const services = [
  {
    id: "website-development",
    title: "Website Development",
    featured: true,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    featured: false,
  },
  {
    id: "graphic-design",
    title: "Graphic Design",
    featured: false,
  },
  {
    id: "video-editing-and-shooting",
    title: "Video Editing & Shooting",
    featured: false,
  },
] satisfies readonly Service[];
