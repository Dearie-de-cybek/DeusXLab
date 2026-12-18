import type { Metadata } from "next";
import type { Capability, Stage } from "./content";
import type { ProjectRecord, SiteSettings } from "./schema";

/**
 * Normalizes a configured or request-derived site URL to an origin (plus optional subpath) with no trailing slash.
 * Rejects non-HTTP(S) schemes and handles comma-separated Coolify values.
 */
export function normalizeSiteUrl(raw?: string | null): string {
  const first = (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .find(Boolean);
  if (!first) return "";
  if (/^(mailto:|tel:|javascript:|data:)/i.test(first)) return "";
  const withProto = /^https?:\/\//i.test(first)
    ? first
    : /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(first)
      ? `http://${first}`
      : `https://${first}`;
  try {
    const u = new URL(withProto);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    const p = u.pathname.replace(/\/+$/, "");
    return `${u.origin}${p === "/" ? "" : p}`;
  } catch {
    return "";
  }
}

/**
 * Static configured public origin for SSG pages/layouts (does not touch request headers).
 */
export function siteOrigin(seoUrl: string): string | undefined {
  const candidates = [
    seoUrl,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.COOLIFY_URL,
    process.env.COOLIFY_FQDN,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ];
  for (const c of candidates) {
    const norm = normalizeSiteUrl(c);
    if (norm) return norm;
  }
  return undefined;
}

/**
 * Dynamic request-aware origin for robots.txt, sitemap.xml, and llms.txt endpoints.
 * Falls back to request headers when no static origin is configured.
 */
export function requestOrigin(seoUrl: string, hdrs?: Headers | null, reqUrl?: string): string | undefined {
  const configured = siteOrigin(seoUrl);
  if (configured) return configured;
  if (hdrs) {
    const host = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").split(",")[0]?.trim();
    if (host) {
      const proto =
        hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
        (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ? "http" : "https");
      const norm = normalizeSiteUrl(`${proto}://${host}`);
      if (norm) return norm;
    }
  }
  if (reqUrl) {
    try {
      const norm = normalizeSiteUrl(new URL(reqUrl).origin);
      if (norm) return norm;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** Collapses whitespace and truncates cleanly on a word boundary. */
export function truncateMeta(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}

/** Resolves a relative path against origin when available, leaving absolute http(s) URLs untouched. */
export function absUrl(origin: string | undefined, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (!origin) return pathOrUrl;
  return `${origin}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/** Safe to drop inside <script type="application/ld+json">. */
export const ldJson = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

export function buildRobots(indexable: boolean): NonNullable<Metadata["robots"]> {
  if (!indexable) {
    return {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    };
  }
  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  };
}

export type OgImageInput = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

export function buildPageMetadata(opts: {
  site: SiteSettings;
  pathname: string;
  title: Metadata["title"];
  socialTitle: string;
  description: string;
  image?: OgImageInput;
  type?: "website" | "article";
  tags?: string[];
  noindex?: boolean;
}): Metadata {
  const { site, pathname, title, socialTitle, description, image, type = "website", tags, noindex = false } = opts;
  const origin = siteOrigin(site.seo.url);
  const cleanDesc = truncateMeta(description);
  const fallbackImg: OgImageInput = site.seo.ogImage
    ? { url: site.seo.ogImage, alt: `${site.identity.name} — ${socialTitle}` }
    : { url: "/brand/og.jpg", width: 1200, height: 630, alt: `${site.identity.name} — ${socialTitle}` };
  const img = image?.url ? image : fallbackImg;
  const imgUrl = absUrl(origin, img.url);
  const canonical = origin ? `${origin}${pathname}` : undefined;

  return {
    title,
    description: cleanDesc,
    robots: buildRobots(site.seo.indexable && !noindex),
    alternates: {
      ...(canonical ? { canonical } : {}),
      types: {
        "text/plain": [{ url: "/llms.txt", title: `${site.identity.name} for language models` }],
      },
    },
    openGraph: {
      siteName: site.identity.name,
      type,
      locale: "en_US",
      title: socialTitle,
      description: cleanDesc,
      ...(canonical ? { url: canonical } : {}),
      ...(type === "article" && tags?.length ? { tags } : {}),
      images: [
        {
          url: imgUrl,
          ...(img.width ? { width: img.width } : {}),
          ...(img.height ? { height: img.height } : {}),
          ...(img.alt ? { alt: img.alt } : {}),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: cleanDesc,
      images: [imgUrl],
      ...(site.seo.twitterHandle ? { site: site.seo.twitterHandle, creator: site.seo.twitterHandle } : {}),
    },
  };
}

function orgId(origin?: string) {
  return origin ? `${origin}/#organization` : "#organization";
}

function websiteId(origin?: string) {
  return origin ? `${origin}/#website` : "#website";
}

/** Root Organization + ProfessionalService + OfferCatalog + WebSite JSON-LD graph. */
export function buildSiteGraph(site: SiteSettings, capabilities: Capability[], origin?: string) {
  const { identity, seo } = site;
  const sameAs = site.social.filter((s) => s.visible && /^https?:\/\//i.test(s.url)).map((s) => s.url);
  const knowsAbout = Array.from(new Set([...capabilities.map((c) => c.name), ...capabilities.flatMap((c) => c.covers)]));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": orgId(origin),
        name: identity.name,
        alternateName: "DeusX Labs",
        url: origin ? `${origin}/` : undefined,
        description: seo.description,
        slogan: identity.tagline || undefined,
        logo: {
          "@type": "ImageObject",
          url: absUrl(origin, "/icons/icon-512.png"),
          width: 512,
          height: 512,
        },
        image: absUrl(origin, seo.ogImage || "/brand/og.jpg"),
        email: identity.contactEmail || undefined,
        telephone: identity.phone || undefined,
        address: identity.location
          ? {
              "@type": "PostalAddress",
              addressLocality: identity.location,
            }
          : undefined,
        sameAs: sameAs.length ? sameAs : undefined,
        knowsAbout,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${identity.name} Capabilities`,
          itemListElement: capabilities.map((c) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: c.name,
              description: c.line,
              serviceType: c.covers.join(", "),
              url: absUrl(origin, `/capabilities#${c.id}`),
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId(origin),
        name: identity.name,
        url: origin ? `${origin}/` : undefined,
        description: seo.description,
        inLanguage: "en",
        publisher: { "@id": orgId(origin) },
      },
    ],
  };
}

function breadcrumb(origin: string | undefined, items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absUrl(origin, item.path),
    })),
  };
}

export function buildCapabilitiesJsonLd(site: SiteSettings, capabilities: Capability[], origin?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": absUrl(origin, "/capabilities#webpage"),
        name: `Capabilities / ${site.identity.name}`,
        description: "Eight technical disciplines across enterprise systems, applied AI, creative production, robotics and edge, infrastructure, compute optimization, FinTech and technical advisory.",
        url: absUrl(origin, "/capabilities"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        about: { "@id": orgId(origin) },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: capabilities.length,
          itemListElement: capabilities.map((c, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            item: {
              "@type": "Service",
              name: c.name,
              description: c.line,
              serviceType: c.covers.join(", "),
              provider: { "@id": orgId(origin) },
              url: absUrl(origin, `/capabilities#${c.id}`),
            },
          })),
        },
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Capabilities", path: "/capabilities" },
      ]),
    ],
  };
}

export function buildWorkJsonLd(site: SiteSettings, projects: ProjectRecord[], origin?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": absUrl(origin, "/work#webpage"),
        name: `${site.pages.work.title || "Selected Work"} / ${site.identity.name}`,
        description: site.pages.work.description || "Digital products, platforms and systems designed and engineered across industries.",
        url: absUrl(origin, "/work"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        about: { "@id": orgId(origin) },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: projects.length,
          itemListElement: projects.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.title,
            description: p.tagline,
            url: absUrl(origin, `/work/${p.slug}`),
          })),
        },
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Work", path: "/work" },
      ]),
    ],
  };
}

export function buildProjectJsonLd(site: SiteSettings, p: ProjectRecord, origin?: string) {
  const images = p.seo.ogImage
    ? [absUrl(origin, p.seo.ogImage)]
    : p.shots.length > 0
      ? p.shots.map((s) => absUrl(origin, s.src))
      : [absUrl(origin, `/api/og/work/${p.slug}`)];
  const keywords = Array.from(new Set([...p.tags, p.industry, ...p.stack].filter(Boolean)));
  const sameAs = [p.links.live, p.links.play].filter((x): x is string => Boolean(x));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": absUrl(origin, `/work/${p.slug}#article`),
        headline: p.title,
        alternativeHeadline: p.tagline,
        description: p.seo.description || p.overview || p.tagline,
        url: absUrl(origin, `/work/${p.slug}`),
        inLanguage: "en",
        image: images,
        keywords: keywords.length ? keywords.join(", ") : undefined,
        isPartOf: { "@id": websiteId(origin) },
        author: { "@id": orgId(origin) },
        publisher: { "@id": orgId(origin) },
        about: {
          "@type": "CreativeWork",
          name: p.title,
          description: p.overview || p.tagline,
          genre: p.industry || p.kind,
          ...(p.credit.confirmed ? { creator: { "@id": orgId(origin) } } : {}),
          ...(p.links.live ? { url: p.links.live } : {}),
          ...(sameAs.length ? { sameAs } : {}),
        },
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Work", path: "/work" },
        { name: p.title, path: `/work/${p.slug}` },
      ]),
    ],
  };
}

export function buildProductsJsonLd(site: SiteSettings, origin?: string) {
  const products = site.products.filter((p) => p.visible && p.name);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": absUrl(origin, "/products#webpage"),
        name: `Products / ${site.identity.name}`,
        description: "Core software products built and operated by DeusX Lab.",
        url: absUrl(origin, "/products"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        about: { "@id": orgId(origin) },
        ...(products.length
          ? {
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: products.length,
                itemListElement: products.map((p, idx) => ({
                  "@type": "ListItem",
                  position: idx + 1,
                  item: {
                    "@type": "SoftwareApplication",
                    name: p.name,
                    description: [p.line, p.description].filter(Boolean).join(" ") || p.name,
                    applicationCategory: "BusinessApplication",
                    ...(p.url ? { url: p.url } : {}),
                    creator: { "@id": orgId(origin) },
                  },
                })),
              },
            }
          : {}),
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
      ]),
    ],
  };
}

export function buildMethodJsonLd(site: SiteSettings, method: Stage[], origin?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": absUrl(origin, "/method#webpage"),
        name: `Method / ${site.identity.name}`,
        description: "Understand, architect, design, engineer, integrate, evolve: how DeusX Lab takes a system from first conversation to live and improving.",
        url: absUrl(origin, "/method"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        about: { "@id": orgId(origin) },
        mainEntity: {
          "@type": "HowTo",
          name: `${site.identity.name} Engineering Method`,
          description: "Six stages from initial discovery to an evolving production system.",
          step: method.map((m, idx) => ({
            "@type": "HowToStep",
            position: idx + 1,
            name: m.name,
            text: m.line,
          })),
        },
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Method", path: "/method" },
      ]),
    ],
  };
}

export function buildCareersJsonLd(site: SiteSettings, statements: string[], origin?: string) {
  const roles = site.careers.roles.filter((r) => r.visible && r.title);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": absUrl(origin, "/careers#webpage"),
        name: `Careers / ${site.identity.name}`,
        description: statements.join(" "),
        url: absUrl(origin, "/careers"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        about: { "@id": orgId(origin) },
        ...(roles.length
          ? {
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: roles.length,
                itemListElement: roles.map((r, idx) => ({
                  "@type": "ListItem",
                  position: idx + 1,
                  item: {
                    "@type": "JobPosting",
                    title: r.title,
                    description: r.description || r.title,
                    ...(r.type ? { employmentType: r.type } : {}),
                    hiringOrganization: { "@id": orgId(origin) },
                    ...(r.location
                      ? {
                          jobLocation: {
                            "@type": "Place",
                            address: { "@type": "PostalAddress", addressLocality: r.location },
                          },
                        }
                      : {}),
                  },
                })),
              },
            }
          : {}),
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Careers", path: "/careers" },
      ]),
    ],
  };
}

export function buildContactJsonLd(site: SiteSettings, origin?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": absUrl(origin, "/contact#webpage"),
        name: `Contact / ${site.identity.name}`,
        description: "Tell DeusX Lab what you need help with and start a project.",
        url: absUrl(origin, "/contact"),
        inLanguage: "en",
        isPartOf: { "@id": websiteId(origin) },
        mainEntity: { "@id": orgId(origin) },
      },
      breadcrumb(origin, [
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  };
}
