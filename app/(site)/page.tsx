import type { Metadata } from "next";
import ChapterDriver from "@/components/chapters/ChapterDriver";
import Hero from "@/components/chapters/Hero";
import Possibility from "@/components/chapters/Possibility";
import Creation from "@/components/chapters/Creation";
import SelectedWork from "@/components/work/SelectedWork";
import Products from "@/components/Products";
import Method from "@/components/chapters/Method";
import Partnership from "@/components/chapters/Partnership";
import { getContent, getProjects, getSite } from "@/lib/store";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo, pages, identity } = site;
  const home = pages.home;
  const title =
    home.title ||
    (seo.defaultTitle && seo.defaultTitle !== "DeusX Lab"
      ? seo.defaultTitle
      : `${identity.name}: Digital Systems, AI & Software Engineering Studio`);
  const description = home.description || seo.description;
  const rawImage = home.ogImage || seo.ogImage;
  return buildPageMetadata({
    site,
    pathname: "/",
    title: { absolute: title },
    socialTitle: title,
    description,
    image: rawImage
      ? { url: rawImage, alt: `${identity.name}: ${identity.tagline}` }
      : { url: "/brand/og.jpg", width: 1200, height: 630, alt: `${identity.name}: ${identity.tagline}` },
  });
}

export default async function Home() {
  const [projects, site, content] = await Promise.all([getProjects(), getSite(), getContent()]);
  const email = site.identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  return (
    <>
      <ChapterDriver />
      <Hero text={content.hero} />
      <Possibility text={content.possibility} />
      <Creation text={content.creation} capabilities={content.capabilities} />
      <SelectedWork projects={projects} />
      <Products products={site.products} />
      <Method kicker={content.method.kicker} stages={content.stages} />
      <Partnership email={email} content={content} ai={Boolean(process.env.GEMINI_API_KEY)} />
    </>
  );
}
