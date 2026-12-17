import type { CSSProperties, ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PilotCTA } from "@/components/PilotCTA";
import { PageHero, Related } from "@/components/page/parts";
import type { IntentContent } from "@/content/intents";
import { pages, type PageKey } from "@/content/pages";
import { breadcrumbNode, graph, serviceNode, webPageNode } from "@/lib/seo";

/**
 * Página de solução em três capítulos de cor: título em cartaz (tinta), quando faz sentido (papel)
 * e o exemplo com os outros caminhos (laranja), fechando no convite. Só o que ajuda a decidir.
 */
/** Páginas cujo ganho a calculadora mede: lá a calculadora é a ação principal; nas outras, o WhatsApp. */
const NO_CALCULATOR: readonly PageKey[] = ["sobMedida", "sitesSeo", "marketing"];

export function IntentPage({ pageKey, content, extra }: { pageKey: PageKey; content: IntentContent; extra?: ReactNode }) {
  const page = pages[pageKey];

  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(page), breadcrumbNode(page), serviceNode(page, content.serviceType))} />
      <PageHero page={pageKey} h1={content.h1} answer={content.answer} primary={NO_CALCULATOR.includes(pageKey) ? null : "calculadora"} />

      <section className="page-when theme-light" aria-labelledby="quando-title">
        <div className="wrap">
          <h2 id="quando-title" className="page-h2" data-reveal>{content.whenTitle}</h2>
          <ul className="when-grid" role="list" style={{ "--n": content.when.length } as CSSProperties}>
            {content.when.map((item, index) => (
              <li key={item} data-reveal={Math.min(index + 1, 4)}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-example theme-orange" aria-label={content.exampleTitle}>
        <div className="wrap example-grid">
          <p className="example-text" data-reveal>
            <span className="sr-only">{content.exampleTitle}: </span>
            {content.example}
          </p>
          <div data-reveal="2">
            <Related current={pageKey} />
          </div>
        </div>
      </section>

      {extra}
      <PilotCTA compact />
    </main>
  );
}
