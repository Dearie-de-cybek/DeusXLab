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

export const CHANNELS = ["email", "phone", "whatsapp"] as const;
export type Channel = (typeof CHANNELS)[number];

/** One conversation from the contact page. Holds a visitor's personal details: never commit data/enquiries.json. */
export type Enquiry = {
  id: string;
  at: string;
  needs: string[];
  note: string;
  timing: string;
  name: string;
  company: string;
  channel: Channel;
  contact: string;
  bestTime: string;
  handled: boolean;
};

export type PageMeta = { title: string; description: string; ogImage: string };

export type Product = {
  id: string;
  name: string;
  line: string;
  description: string;
  url: string;
  visible: boolean;
  /** Everything below is optional: a product without captures shows as a plain row. */
  logo?: string;
  palette?: Project["palette"];
  fonts?: Project["fonts"];
  layout?: Project["layout"];
  shots?: Project["shots"];
};
export type Role = { id: string; title: string; type: string; location: string; description: string; visible: boolean };

export type SiteSettings = {
  products: Product[];
  careers: { email: string; roles: Role[] };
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
  products: [],
  careers: { email: "", roles: [] },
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
    { id: "n1", label: "Capabilities", href: "/capabilities", transition: true, visible: true },
    { id: "n2", label: "Work", href: "/work", transition: true, visible: true },
    { id: "n5", label: "Products", href: "/products", transition: true, visible: true },
    { id: "n3", label: "Method", href: "/method", transition: true, visible: true },
    { id: "n6", label: "Careers", href: "/careers", transition: true, visible: false },
    { id: "n4", label: "Contact", href: "/contact", transition: true, visible: true },
  ],
  footer: {
    blurb: "Ideas become systems. Systems move businesses forward.",
    columns: [
      {
        id: "c1",
        title: "Studio",
        links: [
          { id: "f1", label: "Capabilities", href: "/capabilities" },
          { id: "f2", label: "Work", href: "/work" },
          { id: "f5", label: "Products", href: "/products" },
          { id: "f3", label: "Method", href: "/method" },
          { id: "f6", label: "Careers", href: "/careers" },
          { id: "f4", label: "Contact", href: "/contact" },
        ],
      },
      {
        id: "c2",
        title: "Capabilities",
        links: [
          { id: "k1", label: "Enterprise systems", href: "/capabilities#transformation" },
          { id: "k2", label: "Applied AI & automation", href: "/capabilities#ai" },
          { id: "k3", label: "Creative & ad production", href: "/capabilities#creative" },
          { id: "k4", label: "Robotics & edge", href: "/capabilities#robotics" },
          { id: "k5", label: "Cloud & infrastructure", href: "/capabilities#infrastructure" },
          { id: "k6", label: "Compute optimization", href: "/capabilities#compute" },
          { id: "k7", label: "FinTech architecture", href: "/capabilities#fintech" },
          { id: "k8", label: "Advisory & audits", href: "/capabilities#advisory" },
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
  logo: "",
    embed: "",
  fonts: { display: "", body: "" },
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

/** The contact form's fixed choices, shared by the form and the brief helper. */
export const UNSURE = "Not sure yet, let’s talk";
export const TIMING = ["As soon as possible", "Within a month", "In the next few months", "Just exploring for now"];
