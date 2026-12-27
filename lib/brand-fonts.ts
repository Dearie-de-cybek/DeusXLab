/**
 * The typefaces projects are set in. next/font downloads them at build time and serves them from this site, so a
 * visitor makes no request to Google. None is preloaded: a browser fetches a face only when a page uses it.
 */
import { Bodoni_Moda, Geist, Inter_Tight, Archivo, Bricolage_Grotesque, Outfit, Cormorant_Garamond, DM_Sans, Fraunces, Instrument_Serif, Inter, League_Gothic, Lora, Manrope, Montserrat, Overpass, Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import type { FontId } from "./content";

const fraunces = Fraunces({ subsets: ["latin"], preload: false });
const leagueGothic = League_Gothic({ subsets: ["latin"], preload: false });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], preload: false });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], preload: false });
const inter = Inter({ subsets: ["latin"], preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], preload: false });
const manrope = Manrope({ subsets: ["latin"], preload: false });
const overpass = Overpass({ subsets: ["latin"], preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], preload: false });
const montserrat = Montserrat({ subsets: ["latin"], preload: false });
const lora = Lora({ subsets: ["latin"], preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], preload: false });
const interTight = Inter_Tight({ subsets: ["latin"], preload: false });
const geist = Geist({ subsets: ["latin"], preload: false });
const outfit = Outfit({ subsets: ["latin"], preload: false });
const archivo = Archivo({ subsets: ["latin"], preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], preload: false });

const FONTS: Record<FontId, { name: string; family: string }> = {
  fraunces: { name: "Fraunces", family: fraunces.style.fontFamily },
  "league-gothic": { name: "League Gothic", family: leagueGothic.style.fontFamily },
  "plus-jakarta-sans": { name: "Plus Jakarta Sans", family: plusJakarta.style.fontFamily },
  "instrument-serif": { name: "Instrument Serif", family: instrumentSerif.style.fontFamily },
  "playfair-display": { name: "Playfair Display", family: playfair.style.fontFamily },
  inter: { name: "Inter", family: inter.style.fontFamily },
  "cormorant-garamond": { name: "Cormorant Garamond", family: cormorant.style.fontFamily },
  manrope: { name: "Manrope", family: manrope.style.fontFamily },
  overpass: { name: "Overpass", family: overpass.style.fontFamily },
  "space-grotesk": { name: "Space Grotesk", family: spaceGrotesk.style.fontFamily },
  "dm-sans": { name: "DM Sans", family: dmSans.style.fontFamily },
  montserrat: { name: "Montserrat", family: montserrat.style.fontFamily },
  lora: { name: "Lora", family: lora.style.fontFamily },
  "bodoni-moda": { name: "Bodoni Moda", family: bodoni.style.fontFamily },
  "inter-tight": { name: "Inter Tight", family: interTight.style.fontFamily },
  geist: { name: "Geist", family: geist.style.fontFamily },
  outfit: { name: "Outfit", family: outfit.style.fontFamily },
  archivo: { name: "Archivo", family: archivo.style.fontFamily },
  "bricolage-grotesque": { name: "Bricolage Grotesque", family: bricolage.style.fontFamily },
};

/** Style that sets an element in a project's face; nothing when the project has none. */
export const brandFont = (id?: FontId | ""): CSSProperties => (id ? { fontFamily: FONTS[id].family } : {});
export const fontName = (id: FontId) => FONTS[id].name;
