import Link from "next/link";
import { cta, site } from "@/content/site";
import { pages, serviceKeys, type PageKey } from "@/content/pages";
import "./page.css";

export function PageHero({
  page,
  h1,
  answer,
  primary = "calculadora",
  size = "poster",
  actions = true,
}: {
  page: PageKey;
  h1: string;
  answer: React.ReactNode;
  primary?: PageKey | null;
  /** `poster`: título do tamanho do fecho. `title`: tamanho de capítulo (páginas de ferramenta). */
  size?: "poster" | "title";
  actions?: boolean;
}) {
  const current = pages[page];
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="wrap page-hero-inner">
        <nav className="crumbs" aria-label="Você está em">
          <ol>
            <li><Link href="/">Início</Link></li>
            <li aria-current="page">{current.name}</li>
          </ol>
        </nav>
        <h1 id="page-title" className={`page-title${size === "title" ? " page-title--sm" : ""}`}>{h1}</h1>
        <p className="page-answer">{answer}</p>
        {actions ? (
          <div className="hero-actions">
            {primary ? (
              <Link href={pages[primary].path} className="btn btn-primary">
                {cta.primary}
              </Link>
            ) : null}
            {/* sem calculadora, o WhatsApp vira a ação cheia */}
            <a href={site.contactUrl} target="_blank" rel="noopener noreferrer" className={primary ? "text-link" : "btn btn-primary"}>
              {cta.whatsapp}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * O essencial da página em frases curtas, na mesma grade das seções (rótulo à esquerda), em letra
 * um pouco maior que o texto corrido. Sem `data-reveal`: o texto aparece sem depender de JS.
 */
export function PageSummary({ items }: { items: readonly string[] }) {
  return (
    <section className="page-section page-summary" aria-labelledby="resumo-title">
      <div className="wrap page-section-grid">
        <h2 id="resumo-title">Em resumo</h2>
        <ul className="summary-list" role="list">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Texto corrido com rótulo à esquerda (privacidade). `anchor` põe o `id` na seção, para um link
 * rolar direto até ela (ex.: /whatsapp/privacidade#exclusao).
 */
export function PageSection({
  id,
  title,
  anchor = false,
  children,
}: {
  id: string;
  title: string;
  anchor?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={anchor ? id : undefined} className="page-section" aria-labelledby={`${id}-title`}>
      <div className="wrap page-section-grid">
        <h2 id={`${id}-title`}>{title}</h2>
        <div className="page-section-body">{children}</div>
      </div>
    </section>
  );
}

export function Related({ current }: { current: PageKey }) {
  const keys: PageKey[] = [...serviceKeys, "calculadora"];
  return (
    <nav className="related" aria-label="Veja também">
      <h2 className="related-title">Veja também</h2>
      <ul>
        {keys
          .filter((k) => k !== current)
          .map((k) => (
            <li key={k}>
              <Link href={pages[k].path}>{pages[k].name}</Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
