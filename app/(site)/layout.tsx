import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Geist_Mono } from "next/font/google";
import "../globals.css";
import Stage from "@/components/Stage";
import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import { TransitionProvider } from "@/components/PageTransition";
import { getSite } from "@/lib/store";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo, pages, identity } = await getSite();
  const home = pages.home;
  const title = home.title || seo.defaultTitle;
  const description = home.description || seo.description;
  const image = home.ogImage || seo.ogImage;
  const base = /^https?:\/\//.test(seo.url) ? new URL(seo.url) : undefined;
  return {
    metadataBase: base,
    title: { default: title, template: seo.titleTemplate || "%s" },
    description,
    applicationName: identity.name,
    robots: seo.indexable ? undefined : { index: false, follow: false },
    openGraph: { siteName: identity.name, title, description, type: "website", ...(image ? { images: [image] } : {}) },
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
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: animFlag }} />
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
