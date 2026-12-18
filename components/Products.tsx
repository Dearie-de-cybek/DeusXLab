import type { Product } from "@/lib/schema";

/** Our own products, as opposed to client work. Edited in the CRM under Products. */
export default function Products({ products, page = false }: { products: Product[]; page?: boolean }) {
  const list = products.filter((p) => p.visible && p.name);
  const Title = page ? "h1" : "h2";
  // Nothing to show yet: leave the home page without the chapter.
  if (list.length === 0 && !page) return null;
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
        <p className="cs-pending mono">Our products will be listed here.</p>
      ) : (
        <ol className="pr-list">
          {list.map((p, i) => (
            <li key={p.id}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <h3>{p.name}</h3>
              <div>
                {p.line && <p className="pr-line">{p.line}</p>}
                {p.description && <p>{p.description}</p>}
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    Visit {p.name} <span aria-hidden="true">{"↗"}</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
