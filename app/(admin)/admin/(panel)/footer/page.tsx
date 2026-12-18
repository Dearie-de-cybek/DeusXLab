import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";
import SiteEditor from "@/components/admin/SiteEditor";

export const metadata = { title: "Footer + Social" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Footer + Social</p>
        <h1>
          Footer, <em>and where to find you.</em>
        </h1>
      </header>
      <SiteEditor initial={await getSite(true)} mode="footer" />
    </>
  );
}
