import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";
import SiteEditor from "@/components/admin/SiteEditor";

export const metadata = { title: "Products" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Products</p>
        <h1>
          Our products, <em>in your words.</em>
        </h1>
      </header>
      <SiteEditor initial={await getSite(true)} mode="products" />
    </>
  );
}
