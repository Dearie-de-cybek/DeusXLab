"use client";
import { saveContentAction } from "@/app/(admin)/admin/actions";
import type { Capability, SiteContent, Stage } from "@/lib/content";
import { Area, ColorField, SaveBar, Section, StringList, Text, useDoc } from "./ui";

/** Site copy. `home` is the homepage chapters; `capabilities` is the eight disciplines and six method stages. */
export default function ContentEditor({ initial, mode }: { initial: SiteContent; mode: "home" | "capabilities" }) {
  const { doc, update, dirty, savedAt, error, pending, save } = useDoc(initial);
  const patch = <K extends "hero" | "possibility" | "creation" | "method" | "partnership">(key: K, value: Partial<SiteContent[K]>) =>
    update((d) => ({ ...d, [key]: { ...d[key], ...value } }));
  const capability = (id: string, value: Partial<Capability>) => update((d) => ({ ...d, capabilities: d.capabilities.map((c) => (c.id === id ? { ...c, ...value } : c)) }));
  const stage = (n: string, value: Partial<Stage>) => update((d) => ({ ...d, stages: d.stages.map((m) => (m.n === n ? { ...m, ...value } : m)) }));
  const at = (list: string[], i: number, v: string) => list.map((x, k) => (k === i ? v : x));

  return (
    <div className="ad-editor">
      {mode === "home" && (
        <>
          <Section title="01 Hero" note="The second headline line is set in bold.">
            {doc.hero.headline.map((line, i) => (
              <Text key={i} label={`Headline line ${i + 1}`} value={line} onChange={(v) => patch("hero", { headline: at(doc.hero.headline, i, v) })} maxLength={60} />
            ))}
            <Text label="Scroll cue" value={doc.hero.cue} onChange={(cue) => patch("hero", { cue })} maxLength={30} />
            <Area label="Copy" value={doc.hero.copy} onChange={(copy) => patch("hero", { copy })} maxLength={300} />
          </Section>

          <Section title="02 Possibility">
            <Text label="Label" value={doc.possibility.kicker} onChange={(kicker) => patch("possibility", { kicker })} maxLength={40} />
            <Text label="Screen-reader heading" value={doc.possibility.title} onChange={(title) => patch("possibility", { title })} maxLength={60} />
            <StringList label="Large lines" values={doc.possibility.lines} onChange={(lines) => patch("possibility", { lines })} />
            <Area label="Sentence below" value={doc.possibility.sub} onChange={(sub) => patch("possibility", { sub })} maxLength={300} />
          </Section>

          <Section title="03 Creation and 06 Method" note="The capability and stage text is under Capabilities + Method.">
            <Text label="Creation label" value={doc.creation.kicker} onChange={(kicker) => patch("creation", { kicker })} maxLength={40} />
            <Text label="Creation screen-reader heading" value={doc.creation.title} onChange={(title) => patch("creation", { title })} maxLength={60} />
            <Text label="Method label" value={doc.method.kicker} onChange={(kicker) => patch("method", { kicker })} maxLength={40} />
          </Section>

          <Section title="07 Partnership" note="The statements also appear on Careers and in the text version of the site.">
            <Text label="Label" value={doc.partnership.kicker} onChange={(kicker) => patch("partnership", { kicker })} maxLength={40} />
            <Text label="Headline" value={doc.partnership.headline} onChange={(headline) => patch("partnership", { headline })} maxLength={80} />
            <Text label="About label" value={doc.partnership.aboutLabel} onChange={(aboutLabel) => patch("partnership", { aboutLabel })} maxLength={30} />
            <StringList label="Statements" values={doc.statements} onChange={(statements) => update((d) => ({ ...d, statements }))} />
          </Section>
        </>
      )}

      {mode === "capabilities" && (
        <>
          {doc.capabilities.map((c, i) => (
            <Section key={c.id} title={`Capability ${i + 1}: ${c.short}`}>
              <Text label="Name" value={c.name} onChange={(name) => capability(c.id, { name })} maxLength={80} wide />
              <Text label="Short name" value={c.short} onChange={(short) => capability(c.id, { short })} maxLength={40} />
              <ColorField label="Colour" value={c.color} onChange={(color) => capability(c.id, { color })} />
              <ColorField label="Text on colour" value={c.ink} onChange={(ink) => capability(c.id, { ink })} />
              <Area label="Description" value={c.line} onChange={(line) => capability(c.id, { line })} maxLength={400} />
              <StringList label="Covers" values={c.covers} onChange={(covers) => capability(c.id, { covers })} />
            </Section>
          ))}
          {doc.stages.map((m) => (
            <Section key={m.n} title={`Method stage ${m.n}`}>
              <Text label="Name" value={m.name} onChange={(name) => stage(m.n, { name })} maxLength={40} />
              <Area label="Line" value={m.line} onChange={(line) => stage(m.n, { line })} maxLength={300} />
            </Section>
          ))}
        </>
      )}

      <SaveBar dirty={dirty} savedAt={savedAt} error={error} pending={pending} onSave={() => save(saveContentAction)} />
    </div>
  );
}
