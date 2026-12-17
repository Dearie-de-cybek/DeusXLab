import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Geist_Mono } from "next/font/google";
import "../globals.css";
import Stage from "@/components/Stage";
import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import { TransitionProvider } from "@/components/PageTransition";
import { getSite } from "@/lib/store";
import { ldJson, siteOrigin } from "@/lib/seo";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo, pages, identity } = await getSite();
  const home = pages.home;
  const title = home.title || seo.defaultTitle;
  const description = home.description || seo.description;
  const origin = siteOrigin(seo.url);
  const base = origin ? new URL(origin) : undefined;
  // Share images and canonical links need a real address to point at, so they wait for one.
  const image = home.ogImage || seo.ogImage || (base ? "/brand/og.jpg" : "");
  return {
    metadataBase: base,
    title: { default: title, template: seo.titleTemplate || "%s" },
    description,
    applicationName: identity.name,
    robots: seo.indexable ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: false },
    alternates: {
      ...(base ? { canonical: "./" } : {}),
      // Agents that look for a plain-text version of the site are pointed at llms.txt.
      types: { "text/plain": [{ url: "/llms.txt", title: `${identity.name} for language models` }] },
    },
    category: "technology",
    openGraph: { siteName: identity.name, title, description, type: "website", locale: "en", ...(image ? { images: [{ url: image, ...(!home.ogImage && !seo.ogImage ? { width: 1200, height: 630, alt: `${identity.name} logo` } : {}) }] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(seo.twitterHandle ? { site: seo.twitterHandle } : {}), ...(image ? { images: [image] } : {}) },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { seo } = await getSite();
  return { themeColor: seo.themeColor || "#14110f", width: "device-width", initialScale: 1 };
}

// Adds .anim before first paint so the hero can start masked; removed by the hero (or by a safety timer).
const animFlag = `try{if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('anim');setTimeout(function(){document.documentElement.classList.remove('anim')},6000)}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const origin = siteOrigin(site.seo.url);
  const { identity } = site;
  // Only facts the studio has supplied: name, tagline, links it chose to show, and contact details if set.
  const sameAs = site.social.filter((s) => s.visible && /^https?:\/\//.test(s.url)).map((s) => s.url);
  const graph = [
    {
      "@type": "Organization",
      "@id": origin ? `${origin}/#organization` : undefined,
      name: identity.name,
      url: origin,
      description: site.seo.description,
      slogan: identity.tagline || undefined,
      logo: origin ? `${origin}/icons/icon-512.png` : undefined,
      email: identity.contactEmail || undefined,
      telephone: identity.phone || undefined,
      sameAs: sameAs.length ? sameAs : undefined,
    },
    {
      "@type": "WebSite",
      "@id": origin ? `${origin}/#website` : undefined,
      name: identity.name,
      url: origin,
      description: site.seo.description,
      inLanguage: "en",
      publisher: origin ? { "@id": `${origin}/#organization` } : undefined,
    },
  ];
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: animFlag }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@graph": graph }) }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <TransitionProvider>
          <Stage />
          <Header nav={site.nav.filter((n) => n.visible)} />
          <main id="main">{children}</main>
          <SiteFooter site={site} />
        </TransitionProvider>
      </body>
    </html>
  );
}
