"use client";
import { saveSiteAction } from "@/app/(admin)/admin/actions";
import { SOCIAL_PLATFORMS, uid, type SiteSettings } from "@/lib/schema";
import { FONT_IDS, LAYOUTS, type FontId } from "@/lib/content";
import { fontName } from "@/lib/brand-fonts";
import { ExtractColours, WheelField } from "./Brand";
import { Area, ImageField, LayoutPicker, Rows, ShotsEditor, SaveBar, Section, Select, Text, Toggle, useDoc } from "./ui";
import type { Product } from "@/lib/schema";

const FACES = ["", ...FONT_IDS] as const;
const faceName = (id: FontId | "") => (id ? fontName(id) : "Studio default");
const PLAIN = { bg: "#14110f", fg: "#f3ece1", accent: "#f9b11f", accent2: "#e62091" };

/** Logo, captures, colours and typefaces: the same controls a project has. */
function ProductLook({ x, p }: { x: Product; p: (patch: Partial<Product>) => void }) {
  const c = x.palette ?? PLAIN;
  const fonts = x.fonts ?? { display: "" as const, body: "" as const };
  const shots = x.shots ?? [];
  const sources = [...(x.logo ? [{ src: x.logo, label: "Logo" }] : []), ...shots.map((s, i) => ({ src: s.src, label: s.caption || `Capture ${i + 1}` }))];
  return (
    <>
      <ImageField label="Logo" value={x.logo ?? ""} onChange={(logo) => p({ logo })} />
      <LayoutPicker value={x.layout ?? "trio"} options={LAYOUTS} onChange={(layout) => p({ layout })} />
      <ShotsEditor shots={shots} onChange={(next) => p({ shots: next })} />
      <ExtractColours sources={sources} onApply={(palette) => p({ palette })} />
      <WheelField label="Background" value={c.bg} onChange={(bg) => p({ palette: { ...c, bg } })} />
      <WheelField label="Text" value={c.fg} onChange={(fg) => p({ palette: { ...c, fg } })} />
      <WheelField label="Accent" value={c.accent} onChange={(accent) => p({ palette: { ...c, accent } })} />
      <WheelField label="Accent 2" value={c.accent2} onChange={(accent2) => p({ palette: { ...c, accent2 } })} />
      <Select label="Heading typeface" value={fonts.display} options={FACES} onChange={(display) => p({ fonts: { ...fonts, display } })} hint={faceName(fonts.display)} />
      <Select label="Text typeface" value={fonts.body} options={FACES} onChange={(body) => p({ fonts: { ...fonts, body } })} hint={faceName(fonts.body)} />
    </>
  );
}

type Mode = "navigation" | "footer" | "site" | "products" | "careers";

/** One editor for every site-wide setting. `mode` picks which sections show; the whole document is saved together. */
export default function SiteEditor({ initial, mode }: { initial: SiteSettings; mode: Mode }) {
  const { doc, update, dirty, savedAt, error, pending, save } = useDoc(initial);
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => update((d) => ({ ...d, [k]: v }));

  return (
    <div className="ad-editor">
      {mode === "navigation" && (
        <Section title="Header links" note="Shown in the top bar, in this order. Pages: /capabilities, /work, /products, /method, /careers, /contact. 'Aperture' plays the colour-circle page transition.">
          <Rows
            items={doc.nav}
            onChange={(nav) => set("nav", nav)}
            empty="No links. The header will show only the logo."
            addLabel="Add link"
            make={() => ({ id: uid(), label: "", href: "/", transition: false, visible: true })}
            render={(n, p) => (
              <div className="ad-inline">
                <Text label="Label" value={n.label} onChange={(label) => p({ label })} maxLength={40} />
                <Text label="Link" value={n.href} onChange={(href) => p({ href })} placeholder="/work or https://…" mono />
                <Toggle label="Aperture" checked={n.transition} onChange={(transition) => p({ transition })} />
                <Toggle label="Visible" checked={n.visible} onChange={(visible) => p({ visible })} />
              </div>
            )}
          />
        </Section>
      )}

      {mode === "footer" && (
        <>
          <Section title="Footer text">
            <Area label="Statement" value={doc.footer.blurb} onChange={(blurb) => update((d) => ({ ...d, footer: { ...d.footer, blurb } }))} rows={2} maxLength={200} />
            <Text label="Legal line" value={doc.footer.legal} onChange={(legal) => update((d) => ({ ...d, footer: { ...d.footer, legal } }))} hint="Prints after the © and year." />
            <Toggle label="Show contact email in footer" checked={doc.footer.showEmail} onChange={(showEmail) => update((d) => ({ ...d, footer: { ...d.footer, showEmail } }))} hint="Email, phone and location come from Site." />
          </Section>

          <Section title="Footer columns" note="Up to four columns of links. A column with no links is hidden.">
            <Rows
              items={doc.footer.columns}
              onChange={(columns) => update((d) => ({ ...d, footer: { ...d.footer, columns } }))}
              addLabel="Add column"
              empty="No columns."
              make={() => ({ id: uid(), title: "New column", links: [] })}
              render={(c, p) => (
                <div className="ad-col">
                  <Text label="Column title" value={c.title} onChange={(title) => p({ title })} maxLength={40} />
                  <Rows
                    items={c.links}
                    onChange={(links) => p({ links })}
                    addLabel="Add link"
                    make={() => ({ id: uid(), label: "", href: "/" })}
                    render={(l, lp) => (
                      <div className="ad-inline">
                        <Text label="Label" value={l.label} onChange={(label) => lp({ label })} />
                        <Text label="Link" value={l.href} onChange={(href) => lp({ href })} mono />
                      </div>
                    )}
                  />
                </div>
              )}
            />
          </Section>

          <Section title="Social links" note="Only links with a URL are shown. None are published until you add them.">
            <Rows
              items={doc.social}
              onChange={(social) => set("social", social)}
              addLabel="Add social link"
              empty="No social links yet."
              make={() => ({ id: uid(), platform: "Instagram" as const, label: "Instagram", url: "", visible: true })}
              render={(s, p) => (
                <div className="ad-inline">
                  <Select label="Platform" value={s.platform} options={SOCIAL_PLATFORMS} onChange={(platform) => p({ platform, label: s.label && s.label !== s.platform ? s.label : platform })} />
                  <Text label="Shown as" value={s.label} onChange={(label) => p({ label })} />
                  <Text label="URL" value={s.url} onChange={(url) => p({ url })} placeholder="https://…" mono />
                  <Toggle label="Visible" checked={s.visible} onChange={(visible) => p({ visible })} />
                </div>
              )}
            />
          </Section>
        </>
      )}

      {mode === "site" && (
        <>
          <Section title="Identity and contact" note="The contact email feeds the home-page contact form and the footer.">
            <Text label="Studio name" value={doc.identity.name} onChange={(name) => update((d) => ({ ...d, identity: { ...d.identity, name } }))} />
            <Text label="Tagline" value={doc.identity.tagline} onChange={(tagline) => update((d) => ({ ...d, identity: { ...d.identity, tagline } }))} />
            <Text label="Contact email" type="email" value={doc.identity.contactEmail} onChange={(contactEmail) => update((d) => ({ ...d, identity: { ...d.identity, contactEmail } }))} hint="Where the contact sentence is sent." />
            <Text label="Phone" value={doc.identity.phone} onChange={(phone) => update((d) => ({ ...d, identity: { ...d.identity, phone } }))} />
            <Text label="Location" value={doc.identity.location} onChange={(location) => update((d) => ({ ...d, identity: { ...d.identity, location } }))} />
          </Section>

          <Section title="Search and sharing defaults" note="Applied to every page unless the page overrides it below.">
            <Text label="Site URL" value={doc.seo.url} onChange={(url) => update((d) => ({ ...d, seo: { ...d.seo, url } }))} placeholder="https://deusx.lab" hint="Needed for the sitemap and share images." mono />
            <Text label="Default title" value={doc.seo.defaultTitle} onChange={(defaultTitle) => update((d) => ({ ...d, seo: { ...d.seo, defaultTitle } }))} />
            <Text label="Title template" value={doc.seo.titleTemplate} onChange={(titleTemplate) => update((d) => ({ ...d, seo: { ...d.seo, titleTemplate } }))} hint="%s becomes the page title." mono />
            <Area label="Description" value={doc.seo.description} onChange={(description) => update((d) => ({ ...d, seo: { ...d.seo, description } }))} maxLength={160} hint="Search engines show about 160 characters." />
            <Text label="Share image" value={doc.seo.ogImage} onChange={(ogImage) => update((d) => ({ ...d, seo: { ...d.seo, ogImage } }))} placeholder="/brand/share.png or https://…" mono hint="1200 × 630 recommended. Put files in /public." />
            <Text label="X / Twitter handle" value={doc.seo.twitterHandle} onChange={(twitterHandle) => update((d) => ({ ...d, seo: { ...d.seo, twitterHandle } }))} placeholder="@deusxlab" />
            <Text label="Browser theme colour" value={doc.seo.themeColor} onChange={(themeColor) => update((d) => ({ ...d, seo: { ...d.seo, themeColor } }))} mono />
            <Toggle label="Let search engines index this site" checked={doc.seo.indexable} onChange={(indexable) => update((d) => ({ ...d, seo: { ...d.seo, indexable } }))} hint="Off adds noindex everywhere and blocks the sitemap." />
          </Section>

          {(["home", "work"] as const).map((k) => (
            <Section key={k} title={k === "home" ? "Home page meta" : "Work archive meta"} note="Leave blank to use the defaults above.">
              <Text label="Title" value={doc.pages[k].title} onChange={(title) => update((d) => ({ ...d, pages: { ...d.pages, [k]: { ...d.pages[k], title } } }))} />
              <Area label="Description" value={doc.pages[k].description} onChange={(description) => update((d) => ({ ...d, pages: { ...d.pages, [k]: { ...d.pages[k], description } } }))} maxLength={160} />
              <Text label="Share image" value={doc.pages[k].ogImage} onChange={(ogImage) => update((d) => ({ ...d, pages: { ...d.pages, [k]: { ...d.pages[k], ogImage } } }))} mono />
            </Section>
          ))}
        </>
      )}

      {mode === "products" && (
        <Section title="Core products" note="Shown on the home page and /products. A product needs a name to be saved.">
          <Rows
            items={doc.products}
            onChange={(products) => set("products", products)}
            addLabel="Add product"
            empty="No products yet. The site shows a pending notice until you add one."
            make={() => ({ id: uid(), name: "", line: "", description: "", url: "", visible: true })}
            render={(x, p) => (
              <div className="ad-col">
                <Text label="Name" value={x.name} onChange={(name) => p({ name })} maxLength={60} />
                <Text label="One line" value={x.line} onChange={(line) => p({ line })} maxLength={160} />
                <Area label="Description" value={x.description} onChange={(description) => p({ description })} maxLength={600} />
                <Text label="Link" value={x.url} onChange={(url) => p({ url })} placeholder="https://…" mono />
                <Toggle label="Visible" checked={x.visible} onChange={(visible) => p({ visible })} />
                <ProductLook x={x} p={p} />
              </div>
            )}
          />
        </Section>
      )}

      {mode === "careers" && (
        <>
          <Section title="Applications" note="Where application emails go. Blank uses the contact email from Site.">
            <Text label="Careers email" type="email" value={doc.careers.email} onChange={(email) => update((d) => ({ ...d, careers: { ...d.careers, email } }))} />
          </Section>
          <Section title="Open roles" note="Shown on /careers. A role needs a title to be saved.">
            <Rows
              items={doc.careers.roles}
              onChange={(roles) => update((d) => ({ ...d, careers: { ...d.careers, roles } }))}
              addLabel="Add role"
              empty="No open roles."
              make={() => ({ id: uid(), title: "", type: "", location: "", description: "", visible: true })}
              render={(x, p) => (
                <div className="ad-col">
                  <Text label="Title" value={x.title} onChange={(title) => p({ title })} maxLength={80} />
                  <Text label="Type" value={x.type} onChange={(type) => p({ type })} placeholder="Full-time, contract…" maxLength={40} />
                  <Text label="Location" value={x.location} onChange={(location) => p({ location })} placeholder="City or Remote" maxLength={80} />
                  <Area label="Description" value={x.description} onChange={(description) => p({ description })} maxLength={1200} rows={5} />
                  <Toggle label="Visible" checked={x.visible} onChange={(visible) => p({ visible })} />
                </div>
              )}
            />
          </Section>
        </>
      )}

      <SaveBar dirty={dirty} savedAt={savedAt} error={error} pending={pending} onSave={() => save(saveSiteAction)} />
    </div>
  );
}
