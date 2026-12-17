import { pages, type PageKey } from "./pages";

/**
 * As quatro frentes da home, com os nomes que as pessoas buscam (pesquisa de 16/12/2026 em
 * docs/plano-redesign.md). Cada uma diz o que entrega e leva às páginas de serviço.
 * As entregas são as confirmadas pelo dono em 16/12/2026: nada aqui é capacidade suposta.
 */
export type Front = {
  id: "automacao" | "software" | "sites" | "marketing";
  title: string;
  /** Uma linha: o que muda para quem contrata. */
  line: string;
  /** Três entregas concretas, sempre três (as colunas ficam do mesmo tamanho). */
  items: readonly [string, string, string];
  links: readonly PageKey[];
};

export const fronts: readonly Front[] = [
  {
    id: "automacao",
    title: "Automação e integração",
    line: "O trabalho repetido anda sozinho e os sistemas conversam.",
    items: ["Processos que andam sozinhos", "Pedidos e avisos pelo WhatsApp", "ERP, planilhas e sistemas integrados"],
    links: ["automacao", "integracao"],
  },
  {
    id: "software",
    title: "Desenvolvimento de software",
    line: "O sistema feito para o jeito que sua empresa trabalha.",
    items: ["Sistemas internos", "Painéis e relatórios", "Aplicativos"],
    links: ["sobMedida"],
  },
  {
    id: "sites",
    title: "Sites e SEO",
    line: "Sua empresa encontrada por quem procura no Google.",
    items: ["Site da empresa", "SEO local", "Perfil da Empresa no Google e no Maps"],
    links: ["sitesSeo"],
  },
  {
    id: "marketing",
    title: "Marketing digital",
    line: "Cliente novo chegando e quem já comprou voltando.",
    items: ["Campanhas no WhatsApp, e-mail e redes", "Tráfego pago", "CRM e conteúdo"],
    links: ["marketing"],
  },
];

/** Exemplos usados nas páginas de serviço. */
export const examples = {
  automacao: "Um pedido chega, é conferido e vira tarefa para o responsável.",
  integracao: "Atendimento, operação e gestão enxergam o mesmo pedido, sempre atualizado.",
  sobMedida: "Uma central reúne pedidos, responsáveis e aprovações que viviam em mensagens e planilhas.",
} as const;

/** Nome do link para cada página de serviço dentro da frente. */
export const linkLabel = (key: PageKey) => pages[key].name;
