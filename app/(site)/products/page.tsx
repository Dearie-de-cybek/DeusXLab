import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import { buildPageMetadata, buildProductsJsonLd, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import SetTheme from "@/components/SetTheme";
import Products from "@/components/Products";
import { TLink } from "@/components/PageTransition";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const hasVisible = site.products.some((p) => p.visible && p.name);
  return buildPageMetadata({
    site,
    pathname: "/products",
    title: "Products",
    socialTitle: `Products / ${site.identity.name}`,
    description: "Core software products built and operated by DeusX Lab.",
    noindex: !hasVisible,
  });
}

export default async function ProductsPage() {
  const site = await getSite();
  return (
    <div className="pr-wrap">
      <JsonLd data={buildProductsJsonLd(site, siteOrigin(site.seo.url))} />
      <SetTheme theme="dark" label="Products" />
      <Products products={site.products} page />
      <div className="pg-next">
        <TLink href="/contact">
          Start a project <span aria-hidden="true">{"→"}</span>
        </TLink>
      </div>
    </div>
  );
}
