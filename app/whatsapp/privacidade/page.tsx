import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageHero, PageSection, PageSummary } from "@/components/page/parts";
import { entity } from "@/content/site";
import { pages } from "@/content/pages";
import { deletionAnchor, deletionSubject, integrationDeadlines } from "@/content/whatsappIntegration";
import { breadcrumbNode, buildMetadata, graph, webPageNode } from "@/lib/seo";

const page = pages.whatsappPrivacidade;

export const metadata: Metadata = buildMetadata(page);

/**
 * Privacidade da integração com WhatsApp (WhatsApp Business Platform), separada da do site:
 * o público é a empresa que liga o WhatsApp aos sistemas com a Procemiza e quem conversa com ela.
 * URL dos campos "Política de Privacidade" e (com #exclusao) "Instruções de exclusão de dados"
 * do app na Meta. Texto estático: sai inteiro no HTML do servidor.
 */
export default function Page() {
  const email = entity.email ?? "contato@procemiza.com.br";
  const mail = <a href={`mailto:${email}`}>{email}</a>;
  const deletionMail = <a href={`mailto:${email}?subject=${encodeURIComponent(deletionSubject)}`}>{email}</a>;
  const { deletionAfterEndDays, deletionRequestDays } = integrationDeadlines;
  const company = [entity.legalName, entity.cnpj ? `CNPJ ${entity.cnpj}` : undefined, entity.cityState].filter(Boolean).join(", ");
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(page), breadcrumbNode(page))} />
      <PageHero
        page="whatsappPrivacidade"
        h1="Privacidade na integração com WhatsApp"
        answer={
          <>
            Quais dados passam pela integração do WhatsApp da sua empresa, para quê e como apagar. Para quem só visita o site, vale
            a <Link href={pages.privacidade.path}>Política de privacidade</Link>.
          </>
        }
        size="title"
        actions={false}
      />
      <div className="page-body theme-light">
        <PageSummary
          items={[
            "As conversas são da sua empresa.",
            "Usamos os dados só nas automações contratadas.",
            "Não vendemos dados nem usamos para publicidade.",
            `Fim do contrato: tudo apagado em até ${deletionAfterEndDays} dias.`,
          ]}
        />
        <PageSection id="funcionamento" title="Como funciona">
          <p>
            Em automações como o pedido que chega pelo WhatsApp e entra sozinho no sistema, ligamos o número da sua empresa aos{" "}
            <Link href={pages.integracao.path}>seus sistemas</Link> pela WhatsApp Business Platform, a API oficial da Meta, dona do
            WhatsApp.
          </p>
          <p>
            Quem autoriza é a sua empresa, entrando com o Facebook num passo guiado pela Meta. O acesso pode ser retirado quando
            quiser.
          </p>
        </PageSection>
        <PageSection id="papeis" title="Quem responde">
          <ul>
            <li>
              <strong>Sua empresa</strong> decide como as conversas são usadas (controladora, pela LGPD).
            </li>
            <li>
              <strong>A Procemiza</strong> opera a integração conforme essas instruções (operadora): {company}.
            </li>
            <li>
              <strong>A Meta</strong> entrega as mensagens, conforme os termos do WhatsApp Business.
            </li>
          </ul>
        </PageSection>
        <PageSection id="dados" title="Dados tratados">
          <ul>
            <li>
              <strong>Da sua empresa:</strong> nome e e-mail de quem autorizou, conta do Facebook usada, contas na Meta e no WhatsApp
              Business, número e modelos de mensagem.
            </li>
            <li>
              <strong>De quem conversa com ela:</strong> número, nome do perfil, mensagens (texto, áudio, imagem e documento) e data e
              hora.
            </li>
          </ul>
        </PageSection>
        <PageSection id="finalidade" title="Para quê">
          <p>
            Só para as automações contratadas, suporte, segurança e obrigações legais. Os dados de cada empresa ficam separados.
          </p>
        </PageSection>
        <PageSection id="compartilhamento" title="Com quem">
          <ul>
            <li>
              <strong>Meta</strong>, para enviar e receber as mensagens.
            </li>
            <li>
              <strong>Hospedagem e infraestrutura</strong>, com prestadores que podem operar fora do Brasil.
            </li>
          </ul>
        </PageSection>
        <PageSection id="guarda" title="Guarda">
          <p>
            Enquanto o contrato durar. Depois do fim ou da desconexão do número, apagamos tudo em até {deletionAfterEndDays} dias,
            salvo obrigação legal.
          </p>
        </PageSection>
        <PageSection id={deletionAnchor} title="Exclusão de dados" anchor>
          <p>Depende de quem pede:</p>
          <ul>
            <li>
              <strong>Sua empresa:</strong> e-mail para {deletionMail} com o assunto “{deletionSubject}”.
            </li>
            <li>
              <strong>Quem autorizou com o Facebook:</strong> retire o acesso da Procemiza nas configurações do Facebook ou do
              portfólio da Meta e peça a exclusão pelo mesmo e-mail.
            </li>
            <li>
              <strong>Clientes da sua empresa:</strong> o pedido vai para a sua empresa, que decide sobre esses dados. Se chegar até
              nós, repassamos e ajudamos a atender.
            </li>
          </ul>
          <p>Confirmamos por e-mail e concluímos em até {deletionRequestDays} dias, salvo obrigação legal.</p>
        </PageSection>
        <PageSection id="direitos" title="Seus direitos">
          <p>
            Pela LGPD (art. 18): confirmação, acesso, correção, eliminação, portabilidade e revogação do consentimento. Fale com{" "}
            {mail}.
          </p>
          <p>
            Veja também os <Link href={pages.whatsappTermos.path}>Termos de uso da integração com WhatsApp</Link>.
          </p>
          <p>Última atualização: {page.modified}.</p>
        </PageSection>
      </div>
    </main>
  );
}
