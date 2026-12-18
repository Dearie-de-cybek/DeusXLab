import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Geist_Mono } from "next/font/google";
import "../globals.css";
import Stage from "@/components/Stage";
import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import { TransitionProvider } from "@/components/PageTransition";
import { getContent, getSite } from "@/lib/store";
import { absUrl, buildRobots, buildSiteGraph, ldJson, siteOrigin, truncateMeta } from "@/lib/seo";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const [{ seo, pages, identity }, { capabilities }] = await Promise.all([getSite(), getContent()]);
  const home = pages.home;
  const defaultTitle =
    home.title ||
    (seo.defaultTitle && seo.defaultTitle !== "DeusX Lab"
      ? seo.defaultTitle
      : `${identity.name} — Digital Systems, AI & Software Engineering Studio`);
  const description = truncateMeta(home.description || seo.description);
  const origin = siteOrigin(seo.url);
  const base = origin ? new URL(origin) : undefined;
  const rawImage = home.ogImage || seo.ogImage || "/brand/og.jpg";
  const imageUrl = absUrl(origin, rawImage);
  const keywords = Array.from(new Set([...capabilities.map((c) => c.short), ...capabilities.flatMap((c) => c.covers), "software engineering studio", "digital systems"]));

  return {
    metadataBase: base,
    title: { default: defaultTitle, template: seo.titleTemplate || `%s / ${identity.name}` },
    description,
    keywords,
    applicationName: identity.name,
    creator: identity.name,
    publisher: identity.name,
    formatDetection: { email: false, address: false, telephone: false },
    robots: buildRobots(seo.indexable),
    alternates: {
      ...(origin ? { canonical: `${origin}/` } : {}),
      // Agents that look for a plain-text version of the site are pointed at llms.txt.
      types: { "text/plain": [{ url: "/llms.txt", title: `${identity.name} for language models` }] },
    },
    category: "technology",
    openGraph: {
      siteName: identity.name,
      title: defaultTitle,
      description,
      type: "website",
      locale: "en_US",
      ...(origin ? { url: `${origin}/` } : {}),
      images: [
        {
          url: imageUrl,
          ...(!home.ogImage && !seo.ogImage ? { width: 1200, height: 630, alt: `${identity.name} — ${identity.tagline}` } : {}),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: [imageUrl],
      ...(seo.twitterHandle ? { site: seo.twitterHandle, creator: seo.twitterHandle } : {}),
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { seo } = await getSite();
  return { themeColor: seo.themeColor || "#14110f", width: "device-width", initialScale: 1 };
}

// Adds .anim before first paint so the hero can start masked; removed by the hero (or by a safety timer).
const animFlag = `try{if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('anim');setTimeout(function(){document.documentElement.classList.remove('anim')},6000)}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, { capabilities }] = await Promise.all([getSite(), getContent()]);
  const origin = siteOrigin(site.seo.url);
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: animFlag }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(buildSiteGraph(site, capabilities, origin)) }} />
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
