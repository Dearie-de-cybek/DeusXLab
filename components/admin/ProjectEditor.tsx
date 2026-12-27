"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { checkEmbedAction, deleteProjectAction, saveProjectAction } from "@/app/(admin)/admin/actions";
import { defaultProject, type ProjectRecord } from "@/lib/schema";
import Composition from "@/components/work/Device";
import { FONT_IDS, LAYOUTS, type FontId } from "@/lib/content";
import { brandFont, fontName } from "@/lib/brand-fonts";
import { contrast } from "@/lib/palette";
import Mark from "@/components/work/Mark";
import { ExtractColours, WheelField } from "./Brand";
import { Area, ImageField, LayoutPicker, SaveBar, ShotsEditor, Section, Select, StringList, TagInput, Text, Toggle, useDoc } from "./ui";

const KINDS = ["Website", "Website + CMS", "Mobile app", "Platform"] as const;
const FONT_OPTIONS = ["", ...FONT_IDS] as const;
const faceName = (id: FontId | "") => (id ? fontName(id) : "Studio default");
const INDUSTRIES = ["FinTech", "Hospitality", "Education", "Travel", "Business Systems", "Geospatial", "Beauty & Wellness", "Faith & Community", "Agriculture"];
const ARTS = ["horizon", "graticule", "facade", "wave", "route", "contour"] as const;
const TAGS = ["Web", "Mobile", "FinTech", "Backend", "Business systems", "Integration", "Security/Audit", "Cloud", "Next.js"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function ProjectEditor({ initial, isNew }: { initial: ProjectRecord | null; isNew: boolean }) {
  const router = useRouter();
  const original = initial?.slug ?? null;
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [embedNote, setEmbedNote] = useState("");
  const { doc, update, dirty, savedAt, error, pending, save } = useDoc<ProjectRecord>(initial ?? { ...defaultProject(), slug: "" });
  const set = (patch: Partial<ProjectRecord>) => update((d) => ({ ...d, ...patch }));
  const c = doc.palette;
  const fonts = doc.fonts ?? { display: "", body: "" };
  const sources = [...(doc.logo ? [{ src: doc.logo, label: "Logo" }] : []), ...doc.shots.map((s, i) => ({ src: s.src, label: s.caption || `Capture ${i + 1}` }))];

  return (
    <div className="ad-split">
      <div className="ad-editor">
        <Section title="Basics">
          <Text
            label="Title"
            value={doc.title}
            onChange={(title) => update((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }))}
            maxLength={120}
          />
          <Text
            label="Slug"
            value={doc.slug}
            onChange={(slug) => {
              setSlugTouched(true);
              set({ slug: slugify(slug) });
            }}
            hint={`Page address: /work/${doc.slug || "…"}`}
            mono
          />
          <Text label="Client" value={doc.client} onChange={(client) => set({ client })} />
          <Select label="Kind" value={doc.kind} options={KINDS} onChange={(kind) => set({ kind })} />
          <Text label="Industry" value={doc.industry} onChange={(industry) => set({ industry })} hint="The sector it serves. Drives the archive's industry filter." maxLength={60} />
          <div className="ad-suggest ad-wide">
            {INDUSTRIES.filter((i) => i !== doc.industry).map((i) => (
              <button type="button" key={i} onClick={() => set({ industry: i })}>
                {i}
              </button>
            ))}
          </div>
          <Area label="Overview" value={doc.overview} onChange={(overview) => set({ overview })} rows={3} maxLength={800} hint="What it is and who it serves. Opens the case study." />
          <TagInput label="Technology stack" values={doc.stack} onChange={(stack) => set({ stack })} hint="Relevant technologies only. Leave empty if unknown: the section is hidden." />
          <Text label="Tagline" value={doc.tagline} onChange={(tagline) => set({ tagline })} maxLength={240} wide hint="One sentence. Shown on the archive and under the case-study title." />
          <TagInput label="Disciplines" values={doc.tags} onChange={(tags) => set({ tags })} suggestions={TAGS} hint="These become the archive filters." />
          <Toggle label="Published" checked={doc.published} onChange={(published) => set({ published })} hint="Off keeps it in the CRM only: no page, no archive entry, no sitemap." />
        </Section>

        <Section title="Captures" note="Real screenshots of the product. They replace the abstract artwork on the home page, the archive and the case study.">
          <LayoutPicker value={doc.layout} options={LAYOUTS} onChange={(layout) => set({ layout })} />
          <ShotsEditor shots={doc.shots} onChange={(shots) => set({ shots })} />
        </Section>

        <Section title="Look" note="Each project carries its own colour world. The site chrome stays DeusX.">
          <ImageField label="Logo" value={doc.logo ?? ""} onChange={(logo) => set({ logo })} />
          <ExtractColours sources={sources} onApply={(palette) => set({ palette })} />
          <WheelField label="Background" value={c.bg} onChange={(bg) => set({ palette: { ...c, bg } })} />
          <WheelField label="Text" value={c.fg} onChange={(fg) => set({ palette: { ...c, fg } })} />
          <WheelField label="Accent" value={c.accent} onChange={(accent) => set({ palette: { ...c, accent } })} />
          <WheelField label="Accent 2" value={c.accent2} onChange={(accent2) => set({ palette: { ...c, accent2 } })} />
          {/^#[0-9a-f]{6}$/i.test(c.bg) && /^#[0-9a-f]{6}$/i.test(c.fg) && contrast(c.fg, c.bg) < 4.5 && <p className="ad-field ad-wide mono ad-draft">Text on this background is hard to read (below 4.5:1).</p>}
          <Select label="Heading typeface" value={fonts.display} options={FONT_OPTIONS} onChange={(display) => set({ fonts: { ...fonts, display } })} />
          <Select label="Text typeface" value={fonts.body} options={FONT_OPTIONS} onChange={(body) => set({ fonts: { ...fonts, body } })} hint={`Heading: ${faceName(fonts.display)}. Text: ${faceName(fonts.body)}.`} />
          <Select label="Placeholder artwork" value={doc.art} options={ARTS} onChange={(art) => set({ art })} />
          <Toggle label="Real captures live elsewhere" checked={doc.hasRealVisuals} onChange={(hasRealVisuals) => set({ hasRealVisuals })} hint="Hides the 'Placeholder artwork' label without captures. Captures hide it automatically." />
        </Section>

        <Section title="Links and credit">
          <Text label="Live site" value={doc.links.live ?? ""} onChange={(live) => set({ links: { ...doc.links, live } })} placeholder="https://…" mono />
          <Text label="Live preview on the page" value={doc.embed ?? ""} onChange={(embed) => { set({ embed }); setEmbedNote(""); }} placeholder="https://… (leave empty for none)" mono />
          <button type="button" className="ad-check" disabled={!doc.embed} onClick={async () => { setEmbedNote("Checking…"); setEmbedNote((await checkEmbedAction(doc.embed ?? "")).message); }}>
            Check it can be embedded
          </button>
          <p role="status">{embedNote}</p>
          <Text label="Google Play" value={doc.links.play ?? ""} onChange={(play) => set({ links: { ...doc.links, play } })} placeholder="https://play.google.com/…" mono />
          <Text label="Credit line" value={doc.credit.label} onChange={(label) => set({ credit: { ...doc.credit, label } })} wide />
          <Toggle label="Credit confirmed with client" checked={doc.credit.confirmed} onChange={(confirmed) => set({ credit: { ...doc.credit, confirmed } })} />
        </Section>

        <Section title="Case study" note="Empty sections show 'Pending' on the site. Only write what is verified.">
          <Area label="01 Problem" value={doc.problem} onChange={(problem) => set({ problem })} rows={4} maxLength={2000} />
          <Area label="02 Strategy" value={doc.strategy} onChange={(strategy) => set({ strategy })} rows={4} maxLength={2000} />
          <StringList label="03 Design" values={doc.design} onChange={(design) => set({ design })} />
          <StringList label="04 Engineering" values={doc.engineering} onChange={(engineering) => set({ engineering })} />
          <StringList label="05 Implementation (what shipped)" values={doc.observed} onChange={(observed) => set({ observed })} />
          <Area label="06 Verified outcome" value={doc.outcome} onChange={(outcome) => set({ outcome })} rows={3} maxLength={2000} hint="Measured results only." />
          <Text label="Outcome source" value={doc.outcomeSource} onChange={(outcomeSource) => set({ outcomeSource })} wide hint="Required in spirit: where the numbers come from." />
        </Section>

        <Section title="Search and sharing" note="Blank uses the project title and tagline.">
          <Text label="Meta title" value={doc.seo.title} onChange={(title) => set({ seo: { ...doc.seo, title } })} />
          <Area label="Meta description" value={doc.seo.description} onChange={(description) => set({ seo: { ...doc.seo, description } })} maxLength={160} />
          <Text label="Share image" value={doc.seo.ogImage} onChange={(ogImage) => set({ seo: { ...doc.seo, ogImage } })} mono />
        </Section>

        <SaveBar
          dirty={dirty}
          savedAt={savedAt}
          error={error}
          pending={pending}
          onSave={() =>
            save(
              (d) => saveProjectAction(d, original),
              () => {
                if (isNew || doc.slug !== original) router.replace(`/admin/projects/${doc.slug}`);
                else router.refresh();
              },
            )
          }
          extra={
            !isNew && (
              <button
                type="button"
                className="ad-btn ad-danger"
                onClick={async () => {
                  if (!confirm(`Delete "${doc.title}" permanently? Hide it instead to keep the record.`)) return;
                  const r = await deleteProjectAction(original!);
                  if (!r.ok) return alert(r.error);
                  router.push("/admin/projects");
                }}
              >
                Delete
              </button>
            )
          }
        />
      </div>

      <aside className="ad-preview" aria-label="Live preview">
        <p className="mono">Live preview</p>
        <p className="mono">Home tile</p>
        <div className="ad-tile">
          <Composition p={{ ...doc, layout: "landscape", shots: doc.shots.slice(0, 1) }} />
          <span>
            <Mark p={doc} />
            <b style={brandFont(fonts.display)}>{doc.title || "Untitled project"}</b>
          </span>
        </div>
        <p className="mono">Project page</p>
        <div className="ad-stagebox" style={{ background: c.bg, color: c.fg }}>
          <Composition p={doc} />
        </div>
        <div className="ad-opener" style={{ background: c.bg, color: c.fg, ...brandFont(fonts.body) }}>
          <Mark p={doc} large />
          <p className="mono">
            {doc.kind} / {doc.client || "Client"}
          </p>
          <h3 style={brandFont(fonts.display)}>{doc.title || "Untitled project"}</h3>
          <p>{doc.tagline || "Tagline appears here."}</p>
          <span className="ad-swatches" aria-hidden="true">
            <i style={{ background: c.accent }} />
            <i style={{ background: c.accent2 }} />
          </span>
        </div>
        {!doc.published && <p className="mono ad-draft">Hidden from the site</p>}
      </aside>
    </div>
  );
}
