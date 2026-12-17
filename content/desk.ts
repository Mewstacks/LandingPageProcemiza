/**
 * Cena do hero: a mesa do escritório que se arruma ao rolar e vira um sistema. Os papéis são os
 * mesmos trabalhos dos atalhos da calculadora (notas, pedidos, planilhas), com dados de exemplo.
 * Nenhum número aqui é resultado de cliente: são documentos fictícios desenhados na cena.
 */

export type DeskDocKind = "nota" | "pedido" | "planilha";

export const desk = {
  /** Três folhas de cada tipo; cada uma com seus próprios dados de exemplo. */
  notas: [
    { numero: "000.184.392", emitente: "Metalúrgica Serra Ltda", valor: "4.812,60", itens: [["Parafuso sextavado M8", "1.200", "0,42"], ["Arruela lisa 8 mm", "1.200", "0,08"], ["Porca M8 zincada", "1.200", "0,11"]] },
    { numero: "000.184.415", emitente: "Distribuidora Vale Ltda", valor: "12.090,00", itens: [["Chapa aço 2 mm", "40", "189,00"], ["Cantoneira 1\"", "120", "31,75"]] },
    { numero: "000.184.433", emitente: "Embalagens Caxias S.A.", valor: "2.315,40", itens: [["Caixa papelão 40x30", "500", "3,90"], ["Fita adesiva 48 mm", "60", "6,09"]] },
  ],
  pedidos: [
    { cliente: "Mercado Bom Preço", hora: "08:12", linhas: ["2 cx parafuso M8", "1 cx arruela 8 mm", "entrega quinta"] },
    { cliente: "Oficina São José", hora: "09:47", linhas: ["30 un cantoneira 1\"", "nota no CNPJ novo", "pode ser à tarde?"] },
    { cliente: "Padaria Pão Quente", hora: "10:05", linhas: ["500 caixas 40x30", "mesmo preço do mês", "boleto 28 dias"] },
  ],
  planilhas: [
    { titulo: "Vendas — novembro", colunas: ["Cliente", "Pedidos", "Total"], linhas: [["Bom Preço", "14", "8.420"], ["São José", "9", "5.130"], ["Pão Quente", "6", "2.315"], ["Vale", "11", "12.090"], ["Serra", "7", "4.812"]] },
    { titulo: "Contas a receber", colunas: ["Cliente", "Venc.", "Valor"], linhas: [["Bom Preço", "05/12", "2.105"], ["Vale", "08/12", "6.045"], ["Serra", "12/12", "4.812"], ["São José", "15/12", "1.710"]] },
    { titulo: "Estoque — saída", colunas: ["Item", "Saiu", "Resta"], linhas: [["Parafuso M8", "2.400", "3.100"], ["Arruela 8", "1.200", "5.800"], ["Caixa 40x30", "500", "740"], ["Fita 48", "60", "212"]] },
  ],
  /** O sistema no fim: uma linha por pilha. */
  sistema: {
    titulo: "Rotinas",
    linhas: [
      { kind: "nota" as DeskDocKind, nome: "Notas fiscais", feito: "3 conferidas" },
      { kind: "pedido" as DeskDocKind, nome: "Pedidos do WhatsApp", feito: "3 confirmados" },
      { kind: "planilha" as DeskDocKind, nome: "Planilhas", feito: "Relatório pronto" },
    ],
    status: "Automático",
  },
  pilhas: { nota: "Notas fiscais", pedido: "Pedidos", planilha: "Planilhas" } satisfies Record<DeskDocKind, string>,
  /** Leitor de tela: a cena é decorativa, a frase diz o que ela mostra. */
  alt: "Uma mesa de escritório com notas fiscais, pedidos e planilhas espalhados; ao rolar a página, os papéis se organizam em pilhas e viram linhas automáticas de um sistema.",
} as const;
