import type { Metadata } from "next";
import { getProjects, getSite } from "@/lib/store";
import { buildPageMetadata, buildWorkJsonLd, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import SelectedWork from "@/components/work/SelectedWork";
import SetTheme from "@/components/SetTheme";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { pages, seo, identity } = site;
  const m = pages.work;
  const title = m.title || "Selected Work";
  const description =
    m.description ||
    "Platforms, mobile apps, FinTech and custom business systems designed and engineered by DeusX Lab across seven industries.";
  const image = m.ogImage || seo.ogImage;
  return buildPageMetadata({
    site,
    pathname: "/work",
    title,
    socialTitle: `${title} / ${identity.name}`,
    description,
    image: image ? { url: image, alt: `${title} — ${identity.name}` } : undefined,
  });
}

export default async function WorkPage() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  return (
    <div className="archive-page">
      <JsonLd data={buildWorkJsonLd(site, projects, siteOrigin(site.seo.url))} />
      <SetTheme theme="light" label="Selected work" />
      <SelectedWork projects={projects} archive />
    </div>
  );
}
