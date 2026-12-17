/**
 * Registro único de rotas indexáveis: alimenta sitemap, metadata, breadcrumb e links.
 * `modified` é a data do conteúdo (ISO), não a do build: só muda quando o texto muda.
 */
export type PageMeta = {
  path: string;
  /** Rótulo curto para breadcrumb e links. */
  name: string;
  title: string;
  description: string;
  modified: string;
  priority: number;
  /** Só abre pelo link direto: fora do sitemap, sem índice no Google e sem link no site. */
  unlisted?: boolean;
};

export const pages = {
  home: {
    path: "/",
    name: "Início",
    title: "Empresa de Tecnologia em Caxias do Sul | Procemiza",
    description:
      "Empresa de tecnologia em Caxias do Sul: automação de processos, desenvolvimento de software, criação de sites, SEO e marketing digital num time só.",
    modified: "2026-12-16",
    priority: 1,
  },
  calculadora: {
    path: "/calculadora",
    name: "Calculadora",
    title: "Calculadora de ganho com automação",
    description:
      "Informe rotinas, tempo e salário e veja o ganho por ano em faixa, com fontes. Relatório completo por e-mail.",
    modified: "2026-11-05",
    priority: 0.9,
  },
  automacao: {
    path: "/automacao-de-processos",
    name: "Automação de processos",
    title: "Automação de processos e WhatsApp para empresas",
    description:
      "Transforme tarefas que se repetem em fluxos com critérios claros, do recebimento da informação ao encaminhamento certo. Para empresas de Caxias do Sul e da Serra Gaúcha.",
    modified: "2026-12-10",
    priority: 0.8,
  },
  integracao: {
    path: "/integracao-de-sistemas",
    name: "Integração de sistemas",
    title: "Integração de sistemas e ERP em Caxias do Sul",
    description:
      "Conecte atendimento, operação e gestão para que a informação circule com contexto, sem copiar e colar entre telas. Para empresas de Caxias do Sul e região.",
    modified: "2026-12-10",
    priority: 0.8,
  },
  sobMedida: {
    path: "/sistemas-sob-medida",
    name: "Desenvolvimento de software",
    title: "Desenvolvimento de software sob medida em Caxias do Sul",
    description:
      "Uma ferramenta construída em torno do seu jeito de trabalhar, com as regras, as permissões e as etapas que a operação precisa. Empresa de software em Caxias do Sul.",
    modified: "2026-12-10",
    priority: 0.8,
  },
  sitesSeo: {
    path: "/criacao-de-sites-e-seo",
    name: "Sites e SEO",
    title: "Criação de sites e SEO em Caxias do Sul",
    description:
      "Site da empresa feito para aparecer no Google: criação de sites, SEO local e Perfil da Empresa no Google e no Maps, em Caxias do Sul e na Serra Gaúcha.",
    modified: "2026-12-16",
    priority: 0.8,
  },
  marketing: {
    path: "/marketing-digital",
    name: "Marketing digital",
    title: "Marketing digital e tráfego pago em Caxias do Sul",
    description:
      "Campanhas no WhatsApp, e-mail e redes, tráfego pago e CRM para atrair cliente novo e trazer de volta quem já comprou. Caxias do Sul e Serra Gaúcha.",
    modified: "2026-12-16",
    priority: 0.8,
  },
  caxias: {
    path: "/caxias-do-sul",
    name: "Caxias do Sul",
    title: "Empresa de tecnologia e software em Caxias do Sul",
    description:
      "Empresa de tecnologia na Rua Conselheiro Dantas, em Caxias do Sul. Automação, desenvolvimento de software, sites, SEO e marketing digital para a Serra Gaúcha.",
    modified: "2026-12-16",
    priority: 0.9,
  },
  portoAlegre: {
    path: "/porto-alegre-e-regiao",
    name: "Porto Alegre e região",
    title: "Empresa de tecnologia em Porto Alegre e região",
    description:
      "Atendemos empresas de Porto Alegre, Canoas, Novo Hamburgo e São Leopoldo, online e com visita. Automação, desenvolvimento de software, sites, SEO e marketing digital.",
    modified: "2026-12-16",
    priority: 0.8,
  },
  distribuidoras: {
    path: "/automacao-para-distribuidoras",
    name: "Distribuidoras e atacado",
    title: "Automação para distribuidoras e atacado",
    description:
      "Pedido por WhatsApp que vira pedido no sistema, nota de entrada sem digitar e cadastro fiscal conferido. Calcule quanto tempo a rotina devolve.",
    modified: "2026-11-17",
    priority: 0.7,
  },
  transportadoras: {
    path: "/automacao-para-transportadoras",
    name: "Transportadoras",
    title: "Automação para transportadoras e logística",
    description:
      "CT-e, canhoto e fatura de frete conferidos sem digitar de novo. Calcule quanto tempo a rotina da sua transportadora devolve.",
    modified: "2026-11-17",
    priority: 0.7,
  },
  industrias: {
    path: "/automacao-para-industrias",
    name: "Indústrias",
    title: "Automação para indústrias",
    description:
      "Pedido de cliente, nota de entrada e compras sem lançamento manual entre sistemas. Calcule quanto tempo a rotina da fábrica devolve.",
    modified: "2026-11-17",
    priority: 0.7,
  },
  clinicas: {
    path: "/automacao-para-clinicas",
    name: "Clínicas e laboratórios",
    title: "Automação para clínicas e laboratórios",
    description:
      "Faturamento de convênio, glosa e repasse conferidos sem planilha. Calcule quanto tempo a rotina da clínica devolve.",
    modified: "2026-11-17",
    priority: 0.7,
  },
  contabeis: {
    path: "/automacao-para-escritorios-contabeis",
    name: "Escritórios contábeis",
    title: "Automação para escritórios contábeis",
    description:
      "Nota baixada, conferida e lançada sem digitar; pedido de documento respondido no WhatsApp. Calcule quanto tempo o fechamento devolve.",
    modified: "2026-11-17",
    priority: 0.7,
  },
  privacidade: {
    path: "/privacidade",
    name: "Privacidade",
    title: "Política de privacidade",
    description: "Que dados o site trata, para quê e como exercer seus direitos pela LGPD.",
    modified: "2026-11-05",
    priority: 0.2,
  },
  // Integração com WhatsApp (WhatsApp Business Platform), pedidas no cadastro de Tech Provider da Meta.
  // Só pelo link direto (o que vai no painel do app na Meta). Precisam ficar no ar enquanto o app existir.
  whatsappPrivacidade: {
    path: "/whatsapp/privacidade",
    name: "Privacidade na integração com WhatsApp",
    title: "Privacidade na integração com WhatsApp",
    description:
      "Quais dados passam pela integração da Procemiza com o WhatsApp da sua empresa, para quê, com quem e como pedir a exclusão.",
    modified: "2026-12-10",
    priority: 0.2,
    unlisted: true,
  },
  whatsappTermos: {
    path: "/whatsapp/termos",
    name: "Termos de uso da integração com WhatsApp",
    title: "Termos de uso da integração com WhatsApp",
    description:
      "As regras para usar a integração da Procemiza com o WhatsApp da sua empresa: o que cabe a cada lado, custos e como encerrar.",
    modified: "2026-12-10",
    priority: 0.2,
    unlisted: true,
  },
} as const satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof pages;
export const pageList: readonly PageMeta[] = Object.values(pages);

/** Páginas por setor: uma por tipo de empresa com rotina repetida; alimentam o rodapé e o sitemap. */
/** As páginas de serviço, na ordem das frentes da home. */
export const serviceKeys = ["automacao", "integracao", "sobMedida", "sitesSeo", "marketing"] as const satisfies readonly PageKey[];

export const sectorKeys = ["distribuidoras", "transportadoras", "industrias", "clinicas", "contabeis"] as const satisfies readonly PageKey[];
