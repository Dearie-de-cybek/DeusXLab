import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import { STATEMENTS } from "@/lib/site";
import SetTheme from "@/components/SetTheme";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at DeusX Lab, and how to introduce yourself.",
};

export default async function CareersPage() {
  const { careers, identity } = await getSite();
  const email = careers.email || identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  const roles = careers.roles.filter((r) => r.visible && r.title);
  const apply = (subject: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  return (
    <div className="pg">
      <SetTheme theme="light" label="Careers" />
      <header className="pg-head">
        <p className="mono">Careers</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>
              Come build <em>with us.</em>
            </span>
          </span>
        </h1>
        <p className="pg-lead">We design, engineer and integrate digital systems. If that is the work you want to do, introduce yourself.</p>
      </header>

      <section className="ca" aria-labelledby="ca-how">
        <h2 id="ca-how" className="mono">
          How we work
        </h2>
        <ul className="ca-how">
          {STATEMENTS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="ca" aria-labelledby="ca-roles">
        <h2 id="ca-roles" className="mono">
          Open roles
        </h2>
        {roles.length === 0 ? (
          <p className="ca-none">No roles are listed right now.</p>
        ) : (
          <ul className="ca-roles">
            {roles.map((r) => (
              <li key={r.id}>
                <h3>{r.title}</h3>
                <p className="mono">{[r.type, r.location].filter(Boolean).join(" · ")}</p>
                {r.description && <p className="ca-desc">{r.description}</p>}
                {email && (
                  <a href={apply(`Application: ${r.title}`)}>
                    Apply for this role <span aria-hidden="true">{"→"}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="pg-next">
        {email ? (
          <a href={apply("Introducing myself")}>
            Introduce yourself <span aria-hidden="true">{"→"}</span>
          </a>
        ) : (
          <p className="mono pt-warn">Application address not set yet. Set it in the CRM under Careers.</p>
        )}
      </div>
    </div>
  );
}
