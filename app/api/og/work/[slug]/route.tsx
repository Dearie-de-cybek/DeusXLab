import { ImageResponse } from "next/og";
import { STAR_PATH } from "@/components/Star";
import { getProjectBySlug, getSite } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, site] = await Promise.all([getProjectBySlug(slug), getSite()]);

  const bg = p?.palette.bg ?? "#14110f";
  const fg = p?.palette.fg ?? "#f4f1e8";
  const accent = p?.palette.accent ?? "#f9b11f";
  const accent2 = p?.palette.accent2 ?? "#e62091";
  const eyebrow = p ? [p.industry || p.kind, p.kind].filter(Boolean).join(" · ") : "Case Study";
  const title = p?.title ?? site.identity.name;
  const tagline = p?.tagline ?? site.seo.description;
  const tags = p?.tags.slice(0, 5) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: bg,
          color: fg,
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              fontSize: 20,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              opacity: 0.78,
            }}
          >
            {eyebrow}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill={accent}>
              <path d={STAR_PATH} />
            </svg>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>{site.identity.name}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 1000 }}>
          <div
            style={{
              fontSize: title.length > 26 ? 64 : 78,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.32,
              opacity: 0.86,
              maxWidth: 920,
            }}
          >
            {tagline}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {tags.map((tag) => (
              <div
                key={tag}
                style={{
                  fontSize: 18,
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: `1.5px solid ${accent}`,
                  color: fg,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 18, opacity: 0.68, letterSpacing: "0.08em", textTransform: "uppercase" }}>Case Study</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
