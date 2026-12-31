import type { Metadata } from "next";
import { getContent, getSite } from "@/lib/store";
import { buildContactJsonLd, buildPageMetadata, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import SetTheme from "@/components/SetTheme";
import ContactStudio from "@/components/contact/ContactStudio";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return buildPageMetadata({
    site,
    pathname: "/contact",
    title: "Contact",
    socialTitle: `Contact / ${site.identity.name}`,
    description: "Start a project with DeusX Lab: tell us what system you need to design, engineer or integrate.",
  });
}

export default async function ContactPage() {
  const [site, { capabilities }] = await Promise.all([getSite(), getContent()]);
  const { identity } = site;
  const email = identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  return (
    <div className="pg ct">
      <JsonLd data={buildContactJsonLd(site, siteOrigin(site.seo.url))} />
      <SetTheme theme="light" label="Contact" />
      <ContactStudio
        capabilities={capabilities}
        email={email}
        ai={Boolean(process.env.GEMINI_API_KEY)}
        intro={
        <header className="pg-head">
          <p className="mono">Contact</p>
          <h1 className="pg-title">
            <span className="mask">
              <span>
                Let&rsquo;s build <em>the system.</em>
              </span>
            </span>
          </h1>
          <p className="pg-lead">A few quick questions, one at a time. Tell us what you need and where to reach you.</p>
          {(email || identity.phone || identity.location) && (
            <ul className="ct-details">
              {email && (
                <li>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
              {identity.phone && (
                <li>
                  <a href={`tel:${identity.phone.replace(/\(0\)|[^\d+]/g, "")}`}>{identity.phone}</a>
                </li>
              )}
              {identity.location && <li>{identity.location}</li>}
            </ul>
          )}
        </header>
        }
      />
    </div>
  );
}
