import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import SetTheme from "@/components/SetTheme";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell DeusX Lab what you need help with and start a project.",
};

export default async function ContactPage() {
  const { identity } = await getSite();
  const email = identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  return (
    <div className="pg ct">
      <SetTheme theme="light" label="Contact" />
      <header className="pg-head">
        <p className="mono">Contact</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>
              Let&rsquo;s build <em>the system.</em>
            </span>
          </span>
        </h1>
        <p className="pg-lead">Pick what you need, add your details and send it as one sentence.</p>
        {(email || identity.phone || identity.location) && (
          <ul className="ct-details">
            {email && (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {identity.phone && (
              <li>
                <a href={`tel:${identity.phone.replace(/\s+/g, "")}`}>{identity.phone}</a>
              </li>
            )}
            {identity.location && <li>{identity.location}</li>}
          </ul>
        )}
      </header>
      <ContactForm email={email} />
    </div>
  );
}
