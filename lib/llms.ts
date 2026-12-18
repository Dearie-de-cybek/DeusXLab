import { getContent, getProjectBySlug, getProjects, getSite } from "./store";

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * The site as plain markdown for language-model crawlers and agents (llmstxt.org). Built from the same CRM data
 * as the pages, so it never drifts from them, and it only states what the studio has put in the CRM.
 * `full` adds the detail an agent would otherwise have to crawl every page for.
 */
export async function buildLlms(origin: string, full: boolean): Promise<string> {
  const [site, projects, { capabilities, stages: method, statements }] = await Promise.all([getSite(), getProjects(), getContent()]);
  const { identity, seo } = site;
  const u = (path: string) => `${origin}${path}`;
  const out: string[] = [];

  out.push(`# ${identity.name}`, "", `> ${clean(seo.description)}`, "");
  if (identity.tagline) out.push(identity.tagline, "");
  out.push(
    `${identity.name} designs, engineers and integrates digital systems for businesses. There is no public API; to start a project, use the contact page.`,
    "",
  );

  out.push("## How We Work", "");
  for (const s of statements) out.push(`- ${s}`);
  out.push("");

  out.push("## Pages", "");
  out.push(`- [Home](${u("/")}): Overview of the studio and its chapters: identity, possibility, creation, work, products, method, partnership.`);
  out.push(`- [Capabilities](${u("/capabilities")}): The ${capabilities.length} areas the studio works in ([Markdown](${u("/capabilities.md")})).`);
  out.push(`- [Work](${u("/work")}): Projects the studio has designed and engineered ([Markdown](${u("/work.md")})).`);
  if (site.products.some((p) => p.visible && p.name)) out.push(`- [Products](${u("/products")}): Core products built and run by the studio ([Markdown](${u("/products.md")})).`);
  out.push(`- [Method](${u("/method")}): How a system goes from first conversation to live and improving ([Markdown](${u("/method.md")})).`);
  out.push(`- [Careers](${u("/careers")}): Open roles and how to introduce yourself ([Markdown](${u("/careers.md")})).`);
  out.push(`- [Contact](${u("/contact")}): A short guided conversation that records what you need and how to reach you ([Markdown](${u("/contact.md")})).`, "");

  out.push("## Capabilities", "");
  for (const c of capabilities) {
    out.push(`- [${c.name}](${u(`/capabilities#${c.id}`)}): ${c.line}${full ? ` Covers: ${c.covers.join("; ")}.` : ""}`);
  }
  out.push("");

  if (projects.length) {
    out.push("## Work", "");
    for (const p of projects) {
      const bits = [p.kind, p.industry].filter(Boolean).join(", ");
      out.push(`- [${p.title}](${u(`/work/${p.slug}`)}) ([Markdown](${u(`/work/${p.slug}.md`)})): ${clean(p.tagline)}${bits ? ` (${bits})` : ""}`);
      if (full) {
        const detail: string[] = [];
        if (p.client) detail.push(`Client: ${p.client}.`);
        if (p.credit.label) detail.push(`Credit: ${p.credit.label}.`);
        if (p.overview) detail.push(clean(p.overview));
        if (p.tags.length) detail.push(`Disciplines: ${p.tags.join(", ")}.`);
        if (p.stack.length) detail.push(`Stack: ${p.stack.join(", ")}.`);
        if (p.links.live) detail.push(`Live: ${p.links.live}`);
        if (p.links.play) detail.push(`Google Play: ${p.links.play}`);
        if (p.problem) detail.push(`Brief: ${clean(p.problem)}`);
        if (p.strategy) detail.push(`Approach: ${clean(p.strategy)}`);
        if (p.outcome) detail.push(`Outcome: ${clean(p.outcome)}${p.outcomeSource ? ` (source: ${clean(p.outcomeSource)})` : ""}`);
        for (const d of detail) out.push(`  - ${d}`);
        for (const d of p.observed) out.push(`  - Shipped: ${clean(d)}`);
        for (const d of p.design) out.push(`  - Design: ${clean(d)}`);
        for (const d of p.engineering) out.push(`  - Engineering: ${clean(d)}`);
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
  out.push(`- [Capabilities Markdown](${u("/capabilities.md")})`);
  out.push(`- [Work Archive Markdown](${u("/work.md")})`);
  if (products.length) out.push(`- [Products Markdown](${u("/products.md")})`);
  out.push(`- [Method Markdown](${u("/method.md")})`);
  out.push(`- [Careers Markdown](${u("/careers.md")})`);
  out.push(`- [Contact Markdown](${u("/contact.md")})`);
  out.push(`- [Sitemap](${u("/sitemap.xml")}): Every public URL.`, "");
  return out.join("\n");
}

/** Per-route clean Markdown mirrors served at /*.md via next.config.ts rewrites. */
export async function buildTopicMarkdown(origin: string, parts: string[]): Promise<string | null> {
  const [site, projects, { capabilities, stages: method, statements }] = await Promise.all([getSite(), getProjects(), getContent()]);
  const { identity } = site;
  const u = (path: string) => `${origin}${path}`;

  if (parts.length === 1 && parts[0] === "capabilities") {
    const out = [
      `# Capabilities — ${identity.name}`,
      "",
      "> One team across strategy, design, engineering and integration.",
      "",
      `Canonical: ${u("/capabilities")}`,
      "",
    ];
    for (const c of capabilities) {
      out.push(`## ${c.name}`, "", clean(c.line), "", `Covers: ${c.covers.join(", ")}.`, "");
    }
    return out.join("\n");
  }

  if (parts.length === 1 && parts[0] === "work") {
    const out = [
      `# Selected Work — ${identity.name}`,
      "",
      "> A selection of digital products, platforms and systems designed and engineered across industries.",
      "",
      `Canonical: ${u("/work")}`,
      "",
    ];
    for (const p of projects) {
      out.push(`## ${p.title}`, "", clean(p.tagline), "");
      if (p.overview) out.push(clean(p.overview), "");
      out.push(`- Industry: ${p.industry || p.kind}`);
      out.push(`- Type: ${p.kind}`);
      if (p.tags.length) out.push(`- Disciplines: ${p.tags.join(", ")}`);
      if (p.stack.length) out.push(`- Stack: ${p.stack.join(", ")}`);
      out.push(`- Case study: ${u(`/work/${p.slug}`)} ([Markdown](${u(`/work/${p.slug}.md`)}))`, "");
    }
    return out.join("\n");
  }

  if (parts.length === 2 && parts[0] === "work") {
    const p = await getProjectBySlug(parts[1]);
    if (!p) return null;
    const out = [
      `# ${p.title} — ${identity.name}`,
      "",
      `> ${clean(p.tagline)}`,
      "",
      `Canonical: ${u(`/work/${p.slug}`)}`,
      "",
      "## Overview",
      "",
      clean(p.overview || p.tagline),
      "",
      `- Industry: ${p.industry || p.kind}`,
      `- Type: ${p.kind}`,
      `- Client: ${p.client}`,
      `- Credit: ${p.credit.label}`,
    ];
    if (p.tags.length) out.push(`- Disciplines: ${p.tags.join(", ")}`);
    if (p.stack.length) out.push(`- Stack: ${p.stack.join(", ")}`);
    if (p.links.live) out.push(`- Live site: ${p.links.live}`);
    if (p.links.play) out.push(`- Google Play: ${p.links.play}`);
    out.push("");

    if (p.problem) out.push("## The Challenge", "", clean(p.problem), "");
    if (p.strategy) out.push("## Our Approach", "", clean(p.strategy), "");
    if (p.design.length) {
      out.push("## Design", "");
      for (const d of p.design) out.push(`- ${clean(d)}`);
      out.push("");
    }
    if (p.engineering.length) {
      out.push("## What We Engineered", "");
      for (const d of p.engineering) out.push(`- ${clean(d)}`);
      out.push("");
    }
    if (p.observed.length) {
      out.push("## What Shipped", "");
      for (const d of p.observed) out.push(`- ${clean(d)}`);
      out.push("");
    }
    if (p.outcome) {
      out.push("## The Outcome", "", clean(p.outcome));
      if (p.outcomeSource) out.push("", `Source: ${clean(p.outcomeSource)}`);
      out.push("");
    }
    return out.join("\n");
  }

  if (parts.length === 1 && parts[0] === "products") {
    const products = site.products.filter((p) => p.visible && p.name);
    const out = [`# Products — ${identity.name}`, "", `Canonical: ${u("/products")}`, ""];
    if (products.length) {
      for (const p of products) {
        out.push(`## ${p.name}`, "");
        if (p.line) out.push(clean(p.line), "");
        if (p.description) out.push(clean(p.description), "");
        if (p.url) out.push(`URL: ${p.url}`, "");
      }
    } else {
      out.push("No public products are listed right now.");
    }
    return out.join("\n");
  }

  if (parts.length === 1 && parts[0] === "method") {
    const out = [
      `# Method — ${identity.name}`,
      "",
      "> Six stages from first conversation to a system that keeps moving.",
      "",
      `Canonical: ${u("/method")}`,
      "",
    ];
    for (const m of method) out.push(`## ${m.n} ${m.name}`, "", m.line, "");
    return out.join("\n");
  }

  if (parts.length === 1 && parts[0] === "careers") {
    const roles = site.careers.roles.filter((r) => r.visible && r.title);
    const out = [
      `# Careers — ${identity.name}`,
      "",
      `Canonical: ${u("/careers")}`,
      "",
      "## How We Work",
      "",
      ...statements.map((s) => `- ${s}`),
      "",
      "## Open Roles",
      "",
    ];
    if (roles.length) {
      for (const r of roles) {
        out.push(`### ${r.title}`, "");
        const meta = [r.type, r.location].filter(Boolean).join(" · ");
        if (meta) out.push(meta, "");
        if (r.description) out.push(clean(r.description), "");
      }
    } else {
      out.push("No roles are listed right now.", "");
    }
    return out.join("\n");
  }

  if (parts.length === 1 && parts[0] === "contact") {
    const out = [
      `# Contact — ${identity.name}`,
      "",
      "> Tell DeusX Lab what you need help with and start a project.",
      "",
      `Canonical: ${u("/contact")}`,
      "",
    ];
    if (identity.contactEmail) out.push(`- Email: ${identity.contactEmail}`);
    if (identity.phone) out.push(`- Phone: ${identity.phone}`);
    if (identity.location) out.push(`- Location: ${identity.location}`);
    out.push("");
    return out.join("\n");
  }

  return null;
}
