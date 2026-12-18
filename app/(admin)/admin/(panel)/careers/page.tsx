import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/store";
import SiteEditor from "@/components/admin/SiteEditor";

export const metadata = { title: "Careers" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Careers</p>
        <h1>
          Open roles, <em>and who to write to.</em>
        </h1>
      </header>
      <SiteEditor initial={await getSite(true)} mode="careers" />
    </>
  );
}
