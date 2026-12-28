import { TLink } from "./PageTransition";
import Wordmark from "./Wordmark";
import type { SiteSettings } from "@/lib/schema";

const external = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return external(href) ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <TLink href={href}>{children}</TLink>
  );
}

/** Global footer. Everything in it is edited in the CRM (Footer + Social + Site identity). */
export default function SiteFooter({ site }: { site: SiteSettings }) {
  const { footer, social, identity } = site;
  const socials = social.filter((s) => s.visible && s.url);
  const cols = footer.columns.filter((c) => c.links.length);
  const email = footer.showEmail ? identity.contactEmail : "";

  return (
    <footer className="sf">
      <div className="sf-top">
        <div className="sf-lead">
          <p className="sf-blurb">{footer.blurb}</p>
          <TLink href="/contact" className="sf-cta">
            Start a project <span aria-hidden="true">{"\u2192"}</span>
          </TLink>
          {(email || identity.phone || identity.location) && (
            <ul className="sf-reach mono">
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
        </div>
        <div className="sf-cols">
          {cols.map((c) => (
            <nav key={c.id} aria-label={c.title}>
              <h2 className="mono">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.id}>
                    <A href={l.href}>{l.label}</A>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          {socials.length > 0 && (
            <nav aria-label="Social">
              <h2 className="mono">Elsewhere</h2>
              <ul>
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label || s.platform} <span aria-hidden="true">{"\u2197"}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
      <div className="sf-base mono">
        <span>
          &copy; {new Date().getFullYear()} {footer.legal || identity.name}
        </span>
        {identity.tagline !== footer.blurb && <span>{identity.tagline}</span>}
        <TLink href="/privacy">Privacy</TLink>
        <a href="#main">
          Back to top <span aria-hidden="true">{"\u2191"}</span>
        </a>
      </div>
      <Wordmark label={identity.name} />
    </footer>
  );
}
