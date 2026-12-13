import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import SetTheme from "@/components/SetTheme";
import Products from "@/components/Products";
import { TLink } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Products",
  description: "The core products built and run by DeusX Lab.",
};

export default async function ProductsPage() {
  const { products } = await getSite();
  return (
    <div className="pr-wrap">
      <SetTheme theme="dark" label="Products" />
      <Products products={products} page />
      <div className="pg-next">
        <TLink href="/contact">
          Start a project <span aria-hidden="true">{"→"}</span>
        </TLink>
      </div>
    </div>
  );
}
