/**
 * Integração com WhatsApp (WhatsApp Business Platform, da Meta): dados das páginas
 * /whatsapp/privacidade e /whatsapp/termos, num lugar só.
 *
 * PENDENTE: os dois prazos ainda precisam de confirmação da assessoria jurídica.
 */
export const integrationDeadlines = {
  /** Exclusão dos dados depois do fim do contrato ou da desconexão do número. */
  deletionAfterEndDays: 30,
  /** Conclusão de um pedido de exclusão, contada do recebimento. */
  deletionRequestDays: 15,
} as const;

/** Assunto do e-mail de pedido de exclusão. */
export const deletionSubject = "Exclusão de dados";

/** Âncora da seção de exclusão: vai no campo "Instruções de exclusão de dados" do painel da Meta. */
export const deletionAnchor = "exclusao";
