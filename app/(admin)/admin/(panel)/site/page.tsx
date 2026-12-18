import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";
import SiteEditor from "@/components/admin/SiteEditor";

export const metadata = { title: "Site + SEO" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Site + SEO</p>
        <h1>
          Identity, contact <em>and meta data.</em>
        </h1>
      </header>
      <SiteEditor initial={await getSite(true)} mode="site" />
    </>
  );
}
