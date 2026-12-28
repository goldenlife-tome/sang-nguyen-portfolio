export const SITE = {
  name: "Sang Nguyen",
  title: "Technology & Business Transformation Professional",
  description:
    "Sang Nguyen bridges business strategy and technology through enterprise applications, intelligent automation, cloud architecture and connected systems.",
  tagline: "Connecting technology, business, and people.",
  privatePreview: true,
} as const;

export const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Expertise", href: "/expertise" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
] as const;

export const FOOTER_LINKS = [
  ...NAV.filter((item) => item.href !== "/"),
  { label: "Architecture Lab", href: "/architecture" },
] as const;
