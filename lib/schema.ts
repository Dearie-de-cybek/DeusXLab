/** CRM data model + defaults. Defaults mirror what the site shipped with; nothing here is invented content. */
import type { Project } from "./content";

export type NavLink = { id: string; label: string; href: string; transition: boolean; visible: boolean };
export type FooterLink = { id: string; label: string; href: string };
export type FooterColumn = { id: string; title: string; links: FooterLink[] };

export const SOCIAL_PLATFORMS = [
  "Instagram",
  "X",
  "LinkedIn",
  "GitHub",
  "YouTube",
  "Facebook",
  "TikTok",
  "WhatsApp",
  "Dribbble",
  "Behance",
  "Telegram",
  "Other",
] as const;
export type SocialLink = { id: string; platform: (typeof SOCIAL_PLATFORMS)[number]; label: string; url: string; visible: boolean };

export type PageMeta = { title: string; description: string; ogImage: string };

export type SiteSettings = {
  identity: { name: string; tagline: string; contactEmail: string; phone: string; location: string };
  seo: {
    url: string;
    titleTemplate: string;
    defaultTitle: string;
    description: string;
    ogImage: string;
    twitterHandle: string;
    themeColor: string;
    indexable: boolean;
  };
  pages: { home: PageMeta; work: PageMeta };
  nav: NavLink[];
  footer: { blurb: string; columns: FooterColumn[]; legal: string; showEmail: boolean };
  social: SocialLink[];
};

export type ProjectRecord = Project & {
  /** Hidden projects stay in the CRM but are not rendered, linked or put in the sitemap. */
  published: boolean;
  problem: string;
  strategy: string;
  outcome: string;
  outcomeSource: string;
  seo: { title: string; description: string; ogImage: string };
};

const empty: PageMeta = { title: "", description: "", ogImage: "" };

export const defaultSite: SiteSettings = {
  identity: { name: "DeusX Lab", tagline: "Ideas become systems. Systems move businesses forward.", contactEmail: "", phone: "", location: "" },
  seo: {
    url: "",
    titleTemplate: "%s / DeusX Lab",
    defaultTitle: "DeusX Lab",
    description: "We design, engineer and integrate digital systems that help ambitious businesses operate, scale and compete.",
    ogImage: "",
    twitterHandle: "",
    themeColor: "#14110f",
    indexable: true,
  },
  pages: { home: { ...empty }, work: { ...empty } },
  nav: [
    { id: "n1", label: "Capabilities", href: "/#creation", transition: false, visible: true },
    { id: "n2", label: "Work", href: "/work", transition: true, visible: true },
    { id: "n3", label: "Method", href: "/#method", transition: false, visible: true },
    { id: "n4", label: "Contact", href: "/#contact", transition: false, visible: true },
  ],
  footer: {
    blurb: "Ideas become systems. Systems move businesses forward.",
    columns: [
      {
        id: "c1",
        title: "Studio",
        links: [
          { id: "f1", label: "Capabilities", href: "/#creation" },
          { id: "f2", label: "Work", href: "/work" },
          { id: "f3", label: "Method", href: "/#method" },
          { id: "f4", label: "Contact", href: "/#contact" },
        ],
      },
    ],
    legal: "DeusX Lab",
    showEmail: true,
  },
  social: [],
};

export const defaultProject = (): Omit<ProjectRecord, "slug"> => ({
  title: "",
  client: "",
  kind: "Website",
  tags: [],
  tagline: "",
  palette: { bg: "#14110f", fg: "#f3ece1", accent: "#f9b11f", accent2: "#e62091" },
  art: "graticule",
  links: {},
  credit: { label: "Role to be confirmed", confirmed: false },
  observed: [],
  design: [],
  engineering: [],
  hasRealVisuals: false,
  published: false,
  industry: "",
  overview: "",
  layout: "landscape",
  stack: [],
  shots: [],
  problem: "",
  strategy: "",
  outcome: "",
  outcomeSource: "",
  seo: { title: "", description: "", ogImage: "" },
});

export const uid = () => Math.random().toString(36).slice(2, 9);
