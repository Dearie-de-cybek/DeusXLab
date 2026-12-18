import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { githubStore } from "@/lib/store";
import AdminNav from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="ad-shell">
      <aside className="ad-side">
        <Link href="/admin" className="ad-brand" aria-label="CRM overview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/deusx-lockup.png" alt="DeusX" width={756} height={329} />
          <span className="mono">CRM</span>
        </Link>
        <AdminNav />
        <div className="ad-side-foot">
          <a className="mono" href="/" target="_blank" rel="noopener noreferrer">
            View site {"↗"}
          </a>
          <form action={logout}>
            <button className="mono" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="ad-main">
        {githubStore() && <p className="ad-empty mono">Saves are drafts. They reach the site when you publish.</p>}
        {children}
      </main>
    </div>
  );
}
