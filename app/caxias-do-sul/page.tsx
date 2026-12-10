import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PilotCTA } from "@/components/PilotCTA";
import { PageHero, PageSection } from "@/components/page/parts";
import { entity, site } from "@/content/site";
import { pages, sectorKeys } from "@/content/pages";
import { breadcrumbNode, buildMetadata, graph, webPageNode } from "@/lib/seo";
import { formatPhone } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata(pages.caxias);

/**
 * Página local: um lugar só, com endereço, telefone e horário iguais aos do Perfil da Empresa no Google.
 * Não é página-porta (uma por cidade): cidade atendida entra como lista, não como página.
 */
export default function Page() {
  const { address, maps, hours } = entity;
  const phone = formatPhone(site.contactUrl);
  const tel = `+${site.contactUrl.replace(/\D/g, "")}`;
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(pages.caxias), breadcrumbNode(pages.caxias))} />
      <PageHero
        page="caxias"
        h1="Automação e sistemas sob medida em Caxias do Sul"
        answer="Empresa de software no bairro Nossa Senhora de Lourdes. Automatizamos rotinas, integramos sistemas e criamos sistemas sob medida para empresas da Serra Gaúcha."
      />
      <div className="page-body theme-light">
        {address ? (
          <PageSection id="endereco" title="Endereço">
            <address className="local-address">
              {site.name}
              <br />
              {address.street}
              <br />
              {address.neighborhood}, {address.locality}, {address.region}
              <br />
              CEP {address.postalCode}
            </address>
            {maps ? (
              <ul className="local-links" role="list">
                <li>
                  <a href={maps.place} target="_blank" rel="noopener noreferrer">
                    Ver no Google Maps<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
                <li>
                  <a href={maps.directions} target="_blank" rel="noopener noreferrer">
                    Como chegar<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              </ul>
            ) : null}
          </PageSection>
        ) : null}
        <PageSection id="contato" title="Contato">
          <ul className="local-links" role="list">
            <li><a href={`tel:${tel}`}>{phone}</a></li>
            <li>
              <a href={site.contactUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
            {entity.email ? <li><a href={`mailto:${entity.email}`}>{entity.email}</a></li> : null}
          </ul>
          {hours ? <p>{hours.label}.</p> : null}
        </PageSection>
        <PageSection id="atendemos" title="Atendemos">
          <ul className="local-cities" role="list">
            {entity.areaServed.map((city) => <li key={city}>{city}</li>)}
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
      </div>
      <PilotCTA compact />
    </main>
  );
}
