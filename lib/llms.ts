import { capabilities, method } from "./content";
import { getProjects, getSite } from "./store";

/**
 * The site as plain markdown for language-model crawlers and agents (llmstxt.org). Built from the same CRM data
 * as the pages, so it never drifts from them, and it only states what the studio has put in the CRM.
 * `full` adds the detail an agent would otherwise have to crawl every page for.
 */
export async function buildLlms(origin: string, full: boolean): Promise<string> {
  const [site, projects] = await Promise.all([getSite(), getProjects()]);
  const { identity, seo } = site;
  const u = (path: string) => `${origin}${path}`;
  const clean = (s: string) => s.replace(/\s+/g, " ").trim();
  const out: string[] = [];

  out.push(`# ${identity.name}`, "", `> ${clean(seo.description)}`, "");
  if (identity.tagline) out.push(identity.tagline, "");
  out.push(
    `${identity.name} designs, engineers and integrates digital systems for businesses. There is no public API; to start a project, use the contact page.`,
    "",
  );

  out.push("## Pages", "");
  out.push(`- [Home](${u("/")}): Overview of the studio and its six chapters: identity, possibility, creation, work, method, partnership.`);
  out.push(`- [Capabilities](${u("/capabilities")}): The ${capabilities.length} areas the studio works in.`);
  out.push(`- [Work](${u("/work")}): Projects the studio has designed and engineered.`);
  if (site.products.some((p) => p.visible && p.name)) out.push(`- [Products](${u("/products")}): Core products built and run by the studio.`);
  out.push(`- [Method](${u("/method")}): How a system goes from first conversation to live and improving.`);
  out.push(`- [Careers](${u("/careers")}): Open roles and how to introduce yourself.`);
  out.push(`- [Contact](${u("/contact")}): A short guided conversation that records what you need and how to reach you.`, "");

  out.push("## Capabilities", "");
  for (const c of capabilities) {
    out.push(`- [${c.name}](${u(`/capabilities#${c.id}`)}): ${c.line}${full ? ` Covers: ${c.covers.join("; ")}.` : ""}`);
  }
  out.push("");

  if (projects.length) {
    out.push("## Work", "");
    for (const p of projects) {
      const bits = [p.kind, p.industry].filter(Boolean).join(", ");
      out.push(`- [${p.title}](${u(`/work/${p.slug}`)}): ${clean(p.tagline)}${bits ? ` (${bits})` : ""}`);
      if (full) {
        const detail: string[] = [];
        if (p.client) detail.push(`Client: ${p.client}.`);
        if (p.overview) detail.push(clean(p.overview));
        if (p.tags.length) detail.push(`Disciplines: ${p.tags.join(", ")}.`);
        if (p.stack.length) detail.push(`Stack: ${p.stack.join(", ")}.`);
        if (p.links.live) detail.push(`Live: ${p.links.live}`);
        if (p.links.play) detail.push(`Google Play: ${p.links.play}`);
        if (p.problem) detail.push(`Brief: ${clean(p.problem)}`);
        if (p.strategy) detail.push(`Approach: ${clean(p.strategy)}`);
        if (p.outcome) detail.push(`Outcome: ${clean(p.outcome)}${p.outcomeSource ? ` (source: ${clean(p.outcomeSource)})` : ""}`);
        for (const d of detail) out.push(`  - ${d}`);
        for (const d of [...p.design.map((x) => `Design: ${x}`), ...p.engineering.map((x) => `Engineering: ${x}`)]) out.push(`  - ${clean(d)}`);
      }
    }
    out.push("");
  }

  const products = site.products.filter((p) => p.visible && p.name);
  if (products.length) {
    out.push("## Products", "");
    for (const p of products) out.push(`- [${p.name}](${p.url || u("/products")}): ${clean([p.line, full ? p.description : ""].filter(Boolean).join(" "))}`);
    out.push("");
  }

  out.push("## Method", "");
  for (const m of method) out.push(`- ${m.n} ${m.name}: ${m.line}`);
  out.push("");

  const roles = site.careers.roles.filter((r) => r.visible && r.title);
  out.push("## Careers", "");
  if (roles.length) for (const r of roles) out.push(`- ${r.title}${[r.type, r.location].filter(Boolean).length ? ` (${[r.type, r.location].filter(Boolean).join(", ")})` : ""}${full && r.description ? `: ${clean(r.description)}` : ""}`);
  else out.push(`- No open roles are listed right now. See [Careers](${u("/careers")}).`);
  out.push("");

  out.push("## Contact", "", `- [Contact page](${u("/contact")}): the way to start a project.`);
  if (identity.contactEmail) out.push(`- Email: ${identity.contactEmail}`);
  if (identity.phone) out.push(`- Phone: ${identity.phone}`);
  if (identity.location) out.push(`- Location: ${identity.location}`);
  for (const s of site.social.filter((x) => x.visible && /^https?:\/\//.test(x.url))) out.push(`- ${s.label || s.platform}: ${s.url}`);
  out.push("", "## Optional", "");
  out.push(full ? `- [Short index](${u("/llms.txt")}): This content without the detail.` : `- [Full detail](${u("/llms-full.txt")}): Capabilities, projects and products with every supplied detail.`);
  out.push(`- [Sitemap](${u("/sitemap.xml")}): Every public URL.`, "");
  return out.join("\n");
}
