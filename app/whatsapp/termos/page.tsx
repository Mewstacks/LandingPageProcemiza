import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHero, PageSection, PageSummary } from "@/components/page/parts";
import { entity } from "@/content/site";
import { pages } from "@/content/pages";
import { deletionAnchor } from "@/content/whatsappIntegration";
import { breadcrumbNode, buildMetadata, graph, webPageNode } from "@/lib/seo";

const page = pages.whatsappTermos;

export const metadata: Metadata = buildMetadata(page);

/**
 * Termos de uso da integração com WhatsApp: campo "Termos de Serviço" do app na Meta,
 * obrigatório para o modo Live. Texto estático: sai inteiro no HTML do servidor.
 */
export default function Page() {
  const privacy = pages.whatsappPrivacidade;
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(page), breadcrumbNode(page))} />
      <PageHero
        page="whatsappTermos"
        h1="Termos de uso da integração com WhatsApp"
        answer="As regras da integração do WhatsApp da sua empresa com a Procemiza: o que cabe a cada lado, custos e encerramento."
        size="title"
        actions={false}
      />
      <div className="page-body theme-light">
        <PageSummary
          items={[
            "Sua empresa conecta e desconecta o número quando quiser.",
            "A Meta cobra as conversas direto da sua empresa.",
            "Sua empresa segue as regras do WhatsApp Business.",
            "Havendo contrato assinado, vale o contrato.",
          ]}
        />
        <PageSection id="objeto" title="O que é">
          <p>
            A integração liga o WhatsApp da sua empresa aos seus sistemas pela WhatsApp Business Platform, a API oficial da Meta,
            dona do WhatsApp.
          </p>
          <p>
            Estes termos valem entre a {entity.legalName}
            {entity.cnpj ? ` (CNPJ ${entity.cnpj})` : ""} e a empresa que usa a integração. Havendo contrato assinado, ele prevalece.
          </p>
        </PageSection>
        <PageSection id="acesso" title="Acesso">
          <p>
            Sua empresa conecta o número num passo guiado pela Meta e escolhe quem da equipe usa a integração, cuidando desses
            acessos e senhas.
          </p>
        </PageSection>
        <PageSection id="regras" title="Regras do WhatsApp">
          <p>
            Sua empresa segue as políticas do WhatsApp Business e de Comércio da Meta: só envia mensagens a quem autorizou, sem spam
            nem produtos proibidos. Se descumprir, a Meta pode limitar ou bloquear o número.
          </p>
        </PageSection>
        <PageSection id="custos" title="Custos">
          <p>
            A Meta cobra as conversas direto da sua empresa, no cartão da conta do WhatsApp Business. O valor da Procemiza é o da
            proposta ou do contrato.
          </p>
        </PageSection>
        <PageSection id="dados" title="Dados">
          <p>
            A Procemiza trata as conversas como operadora, em nome da sua empresa. Detalhes em{" "}
            <Link href={privacy.path}>Privacidade na integração com WhatsApp</Link>.
          </p>
        </PageSection>
        <PageSection id="disponibilidade" title="Disponibilidade">
          <p>
            A integração depende da Meta. Falhas ou mudanças da WhatsApp Business Platform estão fora do controle da Procemiza.
          </p>
        </PageSection>
        <PageSection id="encerramento" title="Encerramento">
          <p>
            Sua empresa pode desconectar o número quando quiser. Os dados são apagados como descrito em{" "}
            <Link href={`${privacy.path}#${deletionAnchor}`}>Exclusão de dados</Link>.
          </p>
        </PageSection>
        <PageSection id="responsabilidades" title="Responsabilidades">
          <p>
            A Procemiza responde pelo funcionamento da integração, nos limites do contrato. Sua empresa, pelo que envia e pelas
            regras do WhatsApp.
          </p>
        </PageSection>
        <PageSection id="foro" title="Foro">
          <p>Comarca de Caxias do Sul, RS.</p>
          <p>Última atualização: {page.modified}.</p>
        </PageSection>
      </div>
    </main>
  );
}
