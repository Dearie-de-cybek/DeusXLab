/**
 * Content model. Everything here is either (a) observed on the live product / store listing / project repository,
 * (b) stated by the studio in chat, or (c) explicitly marked "pending".
 * Do not add metrics, client quotes or dates that were not supplied.
 */

export type ArtKind = "horizon" | "graticule" | "facade" | "wave" | "route" | "contour";
/** How a project's screenshots are composed in the editorial layout. */
export const LAYOUTS = ["landscape", "portrait", "bleed", "stack", "trio", "showcase"] as const;
export type Layout = (typeof LAYOUTS)[number];
/** Typefaces a project can be set in. Each one has a loader in lib/brand-fonts.ts. */
export const FONT_IDS = [
  "fraunces",
  "league-gothic",
  "plus-jakarta-sans",
  "instrument-serif",
  "playfair-display",
  "inter",
  "cormorant-garamond",
  "manrope",
  "overpass",
  "space-grotesk",
  "dm-sans",
  "montserrat",
  "lora",
  "outfit",
  "archivo",
  "bricolage-grotesque",
  "bodoni-moda",
  "inter-tight",
  "geist",
] as const;
export type FontId = (typeof FONT_IDS)[number];
export type ShotKind = "desktop" | "phone" | "plain";
export type Shot = { id: string; src: string; kind: ShotKind; caption: string; w: number; h: number };

export type Project = {
  slug: string;
  title: string;
  client: string;
  kind: "Website" | "Website + CMS" | "Mobile app" | "Platform";
  /** Disciplines. Drive the archive's discipline filter. */
  tags: string[];
  /** Sector the product serves. Drives the archive's industry filter. */
  industry: string;
  tagline: string;
  /** What it is and who it serves. */
  overview: string;
  layout: Layout;
  /** Relevant technologies only. Leave empty when not known. */
  stack: string[];
  /** Approximate, taken from first-screen renders / store art. Replace with brand tokens when supplied. */
  palette: { bg: string; fg: string; accent: string; accent2: string };
  /** The project's own mark, shown beside its name. */
  logo?: string;
  /** Address shown running inside the project page. Only for sites that allow being framed. */
  embed?: string;
  /** The project's own typefaces. Empty means the studio's. */
  fonts?: { display: FontId | ""; body: FontId | "" };
  art: ArtKind;
  /** Real captures. The first one is the hero. Abstract artwork shows when there are none. */
  shots: Shot[];
  links: { live?: string; play?: string };
  credit: { label: string; confirmed: boolean };
  observed: string[];
  design: string[];
  engineering: string[];
  hasRealVisuals: boolean;
};

export type Capability = {
  id: string;
  name: string;
  /** Label for tight places: the home rail and the footer. */
  short: string;
  covers: string[];
  line: string;
  /** Its stop on the logo's spectrum, and the text colour that reads on it. */
  color: string;
  ink: string;
};

export type Stage = { n: string; name: string; line: string };

/** Site copy that is not settings or a project: data/content.json. */
export type SiteContent = {
  hero: { headline: string[]; copy: string; cue: string };
  possibility: { kicker: string; title: string; lines: string[]; sub: string };
  creation: { kicker: string; title: string };
  method: { kicker: string };
  partnership: { kicker: string; headline: string; aboutLabel: string };
  statements: string[];
  /** Eight, in spectrum order: the dot figures and rail colours are tied to position. */
  capabilities: Capability[];
  /** Six, one per state of the method diagram. */
  stages: Stage[];
};
