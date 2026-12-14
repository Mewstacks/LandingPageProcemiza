import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHero, PageSection } from "@/components/page/parts";
import { entity, site } from "@/content/site";
import { pages, sectorKeys } from "@/content/pages";
import { breadcrumbNode, buildMetadata, graph, webPageNode } from "@/lib/seo";

export const metadata: Metadata = buildMetadata(pages.portoAlegre);

const metro = ["Porto Alegre", "Canoas", "Novo Hamburgo", "São Leopoldo"] as const;

/**
 * Página regional única. Cidade atendida entra como lista, não como página (uma por cidade seria página-porta).
 * Só afirma o que é verdade: atendimento online e visita, sede em Caxias do Sul.
 */
export default function Page() {
  const { address } = entity;
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(pages.portoAlegre), breadcrumbNode(pages.portoAlegre))} />
      <PageHero
        page="portoAlegre"
        h1="Automação e sistemas sob medida em Porto Alegre e região"
        answer="Atendemos empresas de Porto Alegre e da Região Metropolitana online, com reunião por vídeo, e visitamos quando o processo pede. A sede fica em Caxias do Sul."
      />
      <div className="page-body theme-light">
        <PageSection id="atendemos" title="Atendemos">
          <ul className="local-cities" role="list">
            {metro.map((city) => <li key={city}>{city}</li>)}
          </ul>
        </PageSection>
        <PageSection id="como" title="Como funciona">
          <ul className="local-links" role="list">
            <li>Mapeamento do processo por vídeo</li>
            <li>Visita à empresa quando faz diferença</li>
            <li>Acompanhamento pelo WhatsApp</li>
          </ul>
        </PageSection>
        <PageSection id="solucoes" title="Soluções">
          <ul className="local-links" role="list">
            {([pages.automacao, pages.integracao, pages.sobMedida] as const).map((p) => (
              <li key={p.path}><Link href={p.path}>{p.name}</Link></li>
            ))}
          </ul>
          <ul className="local-links" role="list" aria-label="Por setor">
            {sectorKeys.map((k) => <li key={k}><Link href={pages[k].path}>{pages[k].name}</Link></li>)}
          </ul>
        </PageSection>
        <PageSection id="sede" title="Sede">
          {address ? (
            <address className="local-address">
              {site.name}
              <br />
              {address.street}
              <br />
              {address.neighborhood}, {address.locality}, {address.region}
            </address>
          ) : null}
          <ul className="local-links" role="list">
            <li><Link href={pages.caxias.path}>{pages.caxias.name}</Link></li>
            <li>
              <a href={site.contactUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </PageSection>
      </div>
    </main>
  );
}
