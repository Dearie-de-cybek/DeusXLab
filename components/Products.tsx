import Composition from "@/components/work/Device";
import Mark from "@/components/work/Mark";
import ShowStage from "@/components/work/ShowStage";
import { brandFont } from "@/lib/brand-fonts";
import { defaultProject, type Product, type ProjectRecord } from "@/lib/schema";

const ARTS = ["contour", "horizon", "graticule"] as const;

/** A product dressed as a project, so it can stand on the same stage in the same frames as client work. */
const asProject = (x: Product, i: number): ProjectRecord => ({
  ...defaultProject(),
  slug: x.id,
  title: x.name,
  kind: "Mobile app",
  logo: x.logo,
  fonts: x.fonts,
  shots: x.shots ?? [],
  layout: x.layout ?? "trio",
  palette: x.palette ?? { bg: "#14110f", fg: "#f3ece1", accent: "#f9b11f", accent2: "#e62091" },
  art: ARTS[i % ARTS.length],
});

/** Our own products, as opposed to client work. Edited in the CRM under Products. */
export default function Products({ products, page = false }: { products: Product[]; page?: boolean }) {
  const list = products.filter((p) => p.visible && p.name);
  const Title = page ? "h1" : "h2";
  return (
    <section className={`pr${page ? " pr-page" : ""}`} id="products" data-chapter={page ? undefined : "products"} aria-labelledby="pr-h">
      <header className="pr-head">
        <p className="mono">{page ? "Products" : "05 / Products"}</p>
        <Title id="pr-h" className="pg-title">
          <span className="mask">
            <span>
              Our core <em>products.</em>
            </span>
          </span>
        </Title>
      </header>

      {list.length === 0 ? (
        <p className="cs-pending mono">Pending: product names and descriptions.</p>
      ) : (
        <ol className="pr-list">
          {list.map((x, i) => {
            const p = asProject(x, i);
            const vars = { "--bg": p.palette.bg, "--fg": p.palette.fg, "--ac": p.palette.accent, "--ac2": p.palette.accent2, ...brandFont(x.fonts?.body) } as React.CSSProperties;
            return (
              <li key={x.id} className={p.shots.length ? "pr-panel" : "pr-row"} style={p.shots.length ? vars : undefined}>
                <div className="pr-copy">
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <Mark p={p} large />
                  <h3 style={brandFont(x.fonts?.display)}>{x.name}</h3>
                  {x.line && <p className="pr-line">{x.line}</p>}
                  {x.description && <p>{x.description}</p>}
                  {x.url && (
                    <a href={x.url} target="_blank" rel="noopener noreferrer">
                      Visit {x.name} <span aria-hidden="true">{"↗"}</span>
                    </a>
                  )}
                </div>
                {p.shots.length > 0 && (
                  <ShowStage p={p}>
                    <Composition p={p} />
                  </ShowStage>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
