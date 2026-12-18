import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { enquiriesStored, getAllProjects, getEnquiries, getSite } from "@/lib/store";

export default async function Overview() {
  await requireAdmin();
  const [projects, site, enquiries] = await Promise.all([getAllProjects(true), getSite(true), getEnquiries()]);
  const fresh = enquiries.filter((e) => !e.handled).length;
  const live = projects.filter((p) => p.published);
  const socials = site.social.filter((s) => s.visible && s.url);
  const todo: { text: string; href: string }[] = [];
  if (!site.identity.contactEmail) todo.push({ text: "No contact email: the home-page form cannot send.", href: "/admin/site" });
  if (!site.seo.url) todo.push({ text: "No site URL: sitemap and share images are off.", href: "/admin/site" });
  if (!site.seo.ogImage) todo.push({ text: "No default share image.", href: "/admin/site" });
  if (socials.length === 0) todo.push({ text: "No social links in the footer.", href: "/admin/footer" });
  const unconfirmed = projects.filter((p) => !p.credit.confirmed).length;
  if (unconfirmed) todo.push({ text: `${unconfirmed} project credit${unconfirmed > 1 ? "s" : ""} not confirmed with the client.`, href: "/admin/projects" });
  const noOutcome = live.filter((p) => !p.outcome).length;
  if (noOutcome) todo.push({ text: `${noOutcome} live case stud${noOutcome > 1 ? "ies have" : "y has"} no verified outcome.`, href: "/admin/projects" });

  const cards = [
    ...(enquiriesStored() ? [{ n: fresh, of: enquiries.length, label: "New enquiries", href: "/admin/enquiries" }] : []),
    { n: live.length, of: projects.length, label: "Projects live", href: "/admin/projects" },
    { n: site.nav.filter((n) => n.visible).length, of: site.nav.length, label: "Header links", href: "/admin/navigation" },
    { n: socials.length, of: site.social.length, label: "Social links", href: "/admin/footer" },
  ];

  return (
    <>
      <header className="ad-head">
        <p className="mono">Overview</p>
        <h1>
          Run the site <em>from here.</em>
        </h1>
      </header>
      <div className="ad-cards">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="ad-card">
            <span className="ad-card-n">{c.n}</span>
            <span className="mono">
              {c.label} · of {c.of}
            </span>
          </Link>
        ))}
      </div>
      <section className="ad-section">
        <header>
          <h2>Needs attention</h2>
          <p>Gaps that show up on the live site.</p>
        </header>
        {todo.length === 0 ? (
          <p className="ad-empty mono">Nothing outstanding.</p>
        ) : (
          <ul className="ad-todo">
            {todo.map((t) => (
              <li key={t.text}>
                <Link href={t.href}>
                  {t.text} <span aria-hidden="true">{"→"}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
