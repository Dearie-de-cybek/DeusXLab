import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import Star from "@/components/Star";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const configured = adminConfigured();
  return (
    <main className="ad-login">
      <div className="ad-login-card">
        <Star className="ad-login-star" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/deusx-lockup.png" alt="DeusX" width={756} height={329} className="ad-login-logo" />
        <p className="mono">Studio CRM</p>
        {configured && (
          // A full page load on purpose: the route sets a cookie and leaves the site.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a className="ad-btn ad-btn-primary" href="/api/admin/auth/start">
            Sign in with GitHub <span aria-hidden="true">{"→"}</span>
          </a>
        )}
        {error && (
          <p className="mono ad-err" role="alert">
            Sign-in failed, or that GitHub account is not allowed here.
          </p>
        )}
        {!configured && <p className="mono ad-err">Sign-in is not set up. See .env.example.</p>}
      </div>
    </main>
  );
}
