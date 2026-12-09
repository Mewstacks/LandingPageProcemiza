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
            Para empresas que ligam o WhatsApp aos seus sistemas com a Procemiza: quais dados passam pela integração, o que
            fazemos com eles e como apagar. A privacidade de quem só visita o site está na{" "}
            <Link href={pages.privacidade.path}>Política de privacidade</Link>.
          </>
        }
        size="title"
        actions={false}
      />
      <PageSummary
        id="resumo"
        items={[
          "As conversas são da sua empresa. Nós só operamos a integração.",
          "Usamos os dados só para as automações que a sua empresa contratou.",
          "Não vendemos dados nem usamos para publicidade.",
          `Fim do contrato: tudo apagado em até ${deletionAfterEndDays} dias.`,
        ]}
      />
      <div className="page-body theme-light">
        <PageSection id="funcionamento" title="Como funciona">
          <p>
            Em automações como o pedido que chega pelo WhatsApp e entra sozinho no sistema, o número de WhatsApp da sua empresa
            precisa estar <Link href={pages.integracao.path}>ligado aos seus sistemas</Link>. Fazemos essa ligação pela API oficial
            do WhatsApp, a WhatsApp Business Platform, oferecida pela Meta Platforms, Inc., a empresa dona do WhatsApp.
          </p>
          <p>
            Quem autoriza é a própria empresa. Uma pessoa responsável entra com a conta do Facebook num passo guiado pela Meta,
            escolhe o número e libera o acesso da Procemiza. Esse acesso pode ser retirado a qualquer momento.
          </p>
        </PageSection>
        <PageSection id="papeis" title="Quem responde">
          <ul>
            <li>
              <strong>Sua empresa</strong> decide para que as conversas são usadas. Pela LGPD, é a controladora.
            </li>
            <li>
              <strong>A Procemiza</strong> opera a integração seguindo as instruções da sua empresa. É a operadora: {company}.
            </li>
            <li>
              <strong>A Meta</strong> entrega as mensagens, conforme os termos do WhatsApp Business.
            </li>
          </ul>
        </PageSection>
        <PageSection id="dados" title="Dados tratados">
          <ul>
            <li>
              <strong>Da sua empresa:</strong> nome e e-mail de quem autorizou a conexão, identificador da conta do Facebook usada,
              portfólio empresarial e conta do WhatsApp Business na Meta, número de telefone e modelos de mensagem.
            </li>
            <li>
              <strong>De quem conversa com a sua empresa:</strong> número de telefone, nome do perfil no WhatsApp, conteúdo das
              mensagens (texto, áudio, imagem e documento) e data e hora de cada uma.
            </li>
          </ul>
        </PageSection>
        <PageSection id="finalidade" title="Para quê">
          <p>
            Só para fazer funcionar as automações que a sua empresa contratou, dar suporte, manter a integração segura e cumprir a
            lei. Os dados de cada empresa ficam separados dos das outras. Não vendemos esses dados nem os usamos para publicidade.
          </p>
        </PageSection>
        <PageSection id="compartilhamento" title="Com quem">
          <ul>
            <li>
              <strong>Meta</strong>, para enviar e receber as mensagens.
            </li>
            <li>
              <strong>Prestadores de hospedagem e infraestrutura</strong> da integração, que podem operar fora do Brasil.
            </li>
          </ul>
        </PageSection>
        <PageSection id="guarda" title="Guarda">
          <p>
            Enquanto o contrato durar. Depois do fim do contrato ou da desconexão do número, apagamos tudo em até{" "}
            {deletionAfterEndDays} dias, salvo o que a lei obrigar a guardar.
          </p>
        </PageSection>
        <PageSection id={deletionAnchor} title="Exclusão de dados" anchor>
          <p>O caminho depende de quem pede:</p>
          <ul>
            <li>
              <strong>Sua empresa:</strong> escreva para {deletionMail} com o assunto “{deletionSubject}”. Sem pedido nenhum, também
              apagamos tudo em até {deletionAfterEndDays} dias depois do fim do contrato ou da desconexão do número.
            </li>
            <li>
              <strong>Quem autorizou com o Facebook:</strong> pode retirar o acesso da Procemiza nas configurações do Facebook ou do
              portfólio empresarial da Meta, e pedir a exclusão pelo mesmo e-mail.
            </li>
            <li>
              <strong>Quem conversou com a sua empresa:</strong> o pedido vai para a sua empresa, que decide sobre esses dados. Se
              ele chegar até nós, avisamos a sua empresa e ajudamos a atender.
            </li>
          </ul>
          <p>
            Confirmamos o pedido por e-mail e concluímos a exclusão em até {deletionRequestDays} dias, salvo o que a lei obrigar a
            guardar.
          </p>
        </PageSection>
        <PageSection id="direitos" title="Seus direitos">
          <p>
            Pela LGPD (art. 18), dá para pedir confirmação do tratamento, acesso, correção, eliminação, portabilidade e revogação do
            consentimento. Fale com {mail}.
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
