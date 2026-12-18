import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";
import SiteEditor from "@/components/admin/SiteEditor";

export const metadata = { title: "Navigation" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Navigation</p>
        <h1>
          Header links, <em>as visitors see them.</em>
        </h1>
      </header>
      <SiteEditor initial={await getSite(true)} mode="navigation" />
    </>
  );
}
