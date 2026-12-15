/**
 * Conteúdo público da Procemiza. Texto curto: quem visita varre, não lê.
 * Números só aparecem quando vêm do visitante (calculadora) ou de dado autorizado
 * (content/cases.ts). Nada de métrica inventada.
 */

export type Entity = {
  legalName: string;
  /** "Cidade, UF". Preencher quando confirmado; vazio não é renderizado. */
  cityState?: string;
  email?: string;
  /** Só dígitos ou formatado; é exibido como vem. */
  cnpj?: string;
  /** Endereço do escritório, igual ao do Perfil da Empresa no Google (NAP precisa bater em todo lugar). */
  address?: { street: string; neighborhood: string; locality: string; region: string; postalCode: string };
  /** Coordenadas do pin no Google Maps. */
  geo?: { lat: number; lng: number };
  /** Pin da empresa no Google Maps e rota até ele. */
  maps?: { place: string; directions: string };
  /** Dias em inglês do schema.org; horas HH:MM. Igual ao horário do Perfil da Empresa. */
  hours?: { days: readonly string[]; opens: string; closes: string; label: string };
  /** Cidades atendidas, da base para fora. */
  areaServed: readonly string[];
  social: readonly { label: string; url: string }[];
};

export const entity: Entity = {
  // Razão social e CNPJ conferidos no cadastro da Receita (CNPJ 68.567.123/0001-42, matriz em Caxias do Sul).
  // O e-mail do cadastro é o do contador; o de contato do site é o da própria Procemiza.
  legalName: "Procemiza Processos Automatizados Ltda",
  cityState: "Caxias do Sul, RS",
  email: "contato@procemiza.com.br",
  cnpj: "68.567.123/0001-42",
  address: {
    street: "Rua Conselheiro Dantas, 1145, sala 201",
    neighborhood: "Nossa Senhora de Lourdes",
    locality: "Caxias do Sul",
    region: "RS",
    postalCode: "95054-000",
  },
  geo: { lat: -29.1576908, lng: -51.1587098 },
  maps: {
    place: "https://maps.google.com/?cid=7895063600486345758",
    directions: "https://www.google.com/maps/dir/?api=1&destination=-29.1576908,-51.1587098",
  },
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "19:00",
    label: "Segunda a sexta, das 9h às 19h",
  },
  areaServed: ["Caxias do Sul", "Farroupilha", "Bento Gonçalves", "Garibaldi", "Flores da Cunha", "Carlos Barbosa", "Porto Alegre", "Canoas", "Novo Hamburgo", "São Leopoldo"],
  social: [
    { label: "Instagram", url: "https://www.instagram.com/procemiza/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/procemiza/" },
  ],
};

export const site = {
  name: "Procemiza",
  /** Host canônico. A produção redireciona o apex para www. */
  domain: "https://www.procemiza.com.br",
  tagline: "Inteligência para a operação. Margem para o negócio.",
  description:
    "Empresa de software em Caxias do Sul: automatizamos rotinas, integramos sistemas e criamos sistemas sob medida. Calcule quanto tempo sua rotina devolve.",
  contactUrl: "https://wa.me/555494898181",
} as const;

/** Mesma ordem da página. */
export const nav = [
  { label: "Calculadora", href: "/#calculadora" },
  { label: "Soluções", href: "/#solucoes" },
  { label: "ChatNota", href: "/#chatnota" },
  { label: "Clientes", href: "/#clientes" },
] as const;

export const cta = {
  primary: "Calcular ganho",
  whatsapp: "Falar no WhatsApp",
  final: "Falar no WhatsApp",
  diagnostic: "Pedir diagnóstico",
} as const;

export const hero = {
  title: "Automatizamos o trabalho repetido da sua empresa.",
  support: "Transforme processo em margem.",
} as const;

export const calculator = {
  title: "Qual meu ganho automatizando?",
} as const;

/** O fecho da página: a ideia do hero volta como cartaz e um convite. */
export const pilot = {
  title: "Menos repetição. Mais margem.",
  lead: "Comece pela rotina que mais custa.",
} as const;

/**
 * ChatNota: produto da Procemiza (chatnota.com.br). Textos e preços tirados do site do produto em
 * 15/12/2026; mudou lá, muda aqui. A conversa é o exemplo do próprio site, com dados fictícios.
 */
export const chatnota = {
  name: "ChatNota",
  url: "https://chatnota.com.br",
  /** Frases do próprio site do produto. */
  title: "Mande uma mensagem. A nota fiscal sai.",
  line: "NFS-e Nacional pelo WhatsApp, sem instalar nada.",
  endorsement: "Um produto Procemiza",
  plans: [
    { name: "Escritório contábil", detail: "Empresas sem limite num só WhatsApp", price: 200 },
    { name: "MEI ou Simples", detail: "Sua própria nota, 1 CNPJ", price: 40 },
  ],
  facts: ["Padrão NFS-e Nacional", "Preço fixo, sem cobrar por nota", "7 dias de garantia"],
  cta: "Conhecer o ChatNota",
  chat: [
    { from: "you", time: "09:41", text: "nota R$\u00a01.500 para 41.205.013/0001-84 consultoria" },
    { from: "bot", time: "09:42", title: "Confira os dados da nota", lines: ["Padaria Pão Quente Ltda", "17.01.01 Consultoria", "ISS não retido", "R$\u00a01.500,00"], text: "Responda SIM para emitir." },
    { from: "you", time: "09:42", text: "SIM" },
    { from: "bot", time: "09:43", file: "NFSe-1.pdf", text: "Nota emitida" },
  ],
  example: "Exemplo com dados fictícios",
  promo: { tag: "Novo", text: "nota fiscal pelo WhatsApp" },
} as const;
