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
        answer="As regras para usar a integração da Procemiza com o WhatsApp da sua empresa: o que cabe a cada lado, custos e como encerrar."
        size="title"
        actions={false}
      />
      <PageSummary
        id="resumo"
        items={[
          "Sua empresa conecta o número e pode desconectar quando quiser.",
          "As conversas são cobradas pela Meta, direto da sua empresa.",
          "Sua empresa segue as regras do WhatsApp Business.",
          "Se houver contrato assinado, vale o contrato.",
        ]}
      />
      <div className="page-body theme-light">
        <PageSection id="objeto" title="O que é">
          <p>
            A integração liga o número de WhatsApp da sua empresa aos seus sistemas pela API oficial do WhatsApp (WhatsApp Business
            Platform, da Meta, a empresa dona do WhatsApp), para automações como receber pedidos e responder clientes.
          </p>
          <p>
            Estes termos valem entre a {entity.legalName}
            {entity.cnpj ? ` (CNPJ ${entity.cnpj})` : ""} e a empresa que usa a integração. Se houver contrato assinado entre as
            partes, o contrato prevalece.
          </p>
        </PageSection>
        <PageSection id="acesso" title="Acesso">
          <p>
            Sua empresa conecta o número, num passo guiado pela Meta, e escolhe quem da equipe usa a integração. Cuidar dessas
            pessoas e das senhas é responsabilidade da sua empresa.
          </p>
        </PageSection>
        <PageSection id="regras" title="Regras do WhatsApp">
          <p>
            Sua empresa segue as Políticas do WhatsApp Business e de Comércio da Meta: só envia mensagens a quem autorizou, não
            envia spam e não oferece produtos proibidos. Se essas regras forem descumpridas, a Meta pode limitar ou bloquear o número
            por conta própria.
          </p>
        </PageSection>
        <PageSection id="custos" title="Custos">
          <p>
            As conversas do WhatsApp são cobradas pela Meta direto da sua empresa, no cartão cadastrado na conta do WhatsApp
            Business. O valor da Procemiza é o da proposta ou do contrato.
          </p>
        </PageSection>
        <PageSection id="dados" title="Dados">
          <p>
            Sobre as conversas, a Procemiza age como operadora, em nome da sua empresa. Os detalhes estão em{" "}
            <Link href={privacy.path}>Privacidade na integração com WhatsApp</Link>.
          </p>
        </PageSection>
        <PageSection id="disponibilidade" title="Disponibilidade">
          <p>
            A integração depende dos serviços da Meta. Falhas, mudanças ou interrupções da WhatsApp Business Platform estão fora do
            controle da Procemiza.
          </p>
        </PageSection>
        <PageSection id="encerramento" title="Encerramento">
          <p>
            Sua empresa pode desconectar o número a qualquer momento. Depois disso, apagamos os dados como descrito em{" "}
            <Link href={`${privacy.path}#${deletionAnchor}`}>Exclusão de dados</Link>.
          </p>
        </PageSection>
        <PageSection id="responsabilidades" title="Responsabilidades">
          <p>
            A Procemiza responde pelo funcionamento da integração, nos limites do contrato. Sua empresa responde pelo que envia e
            pelo cumprimento das regras do WhatsApp.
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
