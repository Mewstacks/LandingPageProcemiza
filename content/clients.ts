type Logo = {
  image: string;
  /** Tamanho intrínseco do arquivo. */
  width: number;
  height: number;
  /** Altura de exibição (px): marcas largas ficam mais baixas, marcas compactas mais altas. */
  markHeight: number;
  markHeightMobile: number;
  /**
   * Arte que a silhueta apaga. gray: cores médias viram cinza escuro (fitas da Flores Tintas).
   * light: preenchimento claro com contorno preto (letras amarelas da Cia do Letreiro) fica em cinza
   * claro, para o contorno desenhar as letras.
   */
  tone?: "gray" | "light";
  /** Arte oficial toda branca: na placa clara (ponteiro em cima) vira silhueta escura. */
  white?: true;
};

export type Client = {
  id: string;
  name: string;
  source: string;
  /** Sem arte oficial limpa: o nome entra composto em texto, no mesmo tom. */
  logo?: Logo;
};

/** Arte oficial dos clientes, na ordem da faixa (ramos alternados). Fonte e tratamento de cada arquivo em
 * public/media/procemiza/clients/provenance.json. */
export const clients: readonly Client[] = [
  {
    id: "miolo",
    name: "Miolo Wine Group",
    source: "https://institucional.miolo.com.br/",
    logo: { image: "/media/procemiza/clients/miolo.webp", width: 600, height: 195, markHeight: 40, markHeightMobile: 34 },
  },
  {
    id: "fedrizzi",
    name: "Fedrizzi Contabilidade & Consultoria",
    source: "https://fedrizzicontabilidade.com.br/",
    logo: { image: "/media/procemiza/clients/fedrizzi.webp", width: 600, height: 417, markHeight: 52, markHeightMobile: 44 },
  },
  {
    id: "cia-do-letreiro",
    name: "Cia do Letreiro",
    source: "https://www.ciadoletreiro.com.br",
    logo: { image: "/media/procemiza/clients/cia-do-letreiro.webp", width: 286, height: 169, markHeight: 60, markHeightMobile: 50, tone: "light" },
  },
  {
    id: "rafael-pandolfo",
    name: "Rafael Pandolfo Advogados Associados",
    source: "https://www.rafaelpandolfo.com.br/",
    logo: { image: "/media/procemiza/clients/rafael-pandolfo.webp", width: 800, height: 281, markHeight: 62, markHeightMobile: 50 },
  },
  {
    id: "estacao-da-racao",
    name: "Estação da Ração",
    source: "https://www.estacaodaracao.com.br",
    logo: { image: "/media/procemiza/clients/estacao-da-racao.webp", width: 458, height: 436, markHeight: 60, markHeightMobile: 50 },
  },
  {
    id: "conasser",
    name: "Conasser Contabilidade e Assessoria",
    source: "https://conassercontabilidade.com.br",
    logo: { image: "/media/procemiza/clients/conasser.webp", width: 492, height: 177, markHeight: 44, markHeightMobile: 38 },
  },
  {
    id: "flores-tintas",
    name: "Flores Tintas",
    source: "https://www.florestintas.com.br/",
    logo: { image: "/media/procemiza/clients/flores-tintas.webp", width: 800, height: 201, markHeight: 42, markHeightMobile: 36, tone: "gray" },
  },
  {
    id: "crescer-rh",
    name: "Crescer Consultoria em RH",
    source: "https://www.crescerconsultoriarh.com.br/",
    logo: { image: "/media/procemiza/clients/crescer-rh.webp", width: 249, height: 45, markHeight: 30, markHeightMobile: 26 },
  },
  {
    id: "spadetto",
    name: "Spadetto Contabilidade",
    source: "https://www.spadetto.com.br",
    logo: { image: "/media/procemiza/clients/spadetto.webp", width: 800, height: 518, markHeight: 66, markHeightMobile: 54 },
  },
  {
    id: "roselar",
    name: "Roselar Móveis",
    source: "https://roselar.com.br/",
    logo: { image: "/media/procemiza/clients/roselar.webp", width: 600, height: 187, markHeight: 38, markHeightMobile: 32 },
  },
  {
    id: "cobalchini",
    name: "Cobalchini Contabilidade",
    source: "https://www.cobalchini.com.br",
    logo: { image: "/media/procemiza/clients/cobalchini.webp", width: 280, height: 75, markHeight: 36, markHeightMobile: 30, white: true },
  },
  {
    id: "eletrovoltz",
    name: "EletroVoltz Sistemas de PPCI",
    source: "https://eletrovoltz.com/",
    logo: { image: "/media/procemiza/clients/eletrovoltz.webp", width: 235, height: 44, markHeight: 32, markHeightMobile: 28 },
  },
  {
    id: "contad",
    name: "Contad Contabilidade",
    source: "https://escritoriocontad.com.br",
    logo: { image: "/media/procemiza/clients/contad.svg", width: 184, height: 120, markHeight: 50, markHeightMobile: 42 },
  },
  { id: "bianchi-rizzotto", name: "Bianchi e Rizzotto", source: "https://www.brcontabil.net.br" },
  { id: "e-oliboni", name: "E. Oliboni", source: "" },
  { id: "connecta", name: "Connecta Assessoria em Gestão", source: "" },
];
