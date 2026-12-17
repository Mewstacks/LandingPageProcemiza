/**
 * Os papéis e as telas da mesa, desenhados em canvas 2D (viram textura no three.js). Sem imagem
 * baixada: cada documento é desenhado com a fonte do site e os dados de exemplo de content/desk.ts.
 */

import { desk } from "@/content/desk";

const INK = "#16171a";
const MUTED = "#5b5e64";
const RULE = "#2b2d31";
const PAPER = "#f6f6f3";
const ORANGE = "#fc5f02";

export const SHEET_PX = { w: 640, h: 905 } as const;

type Ctx = CanvasRenderingContext2D;

/**
 * Densidade das texturas: o desenho é feito em "px de projeto" e o canvas tem `scale` vezes mais
 * pixels. No desktop 2× (texto dos papéis nítido mesmo inclinado); no celular menos, pela memória.
 */
let SCALE = 1;
export function setTextureScale(scale: number) {
  SCALE = scale;
}

function canvas(w: number, h: number, scale = SCALE): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas 2d indisponível");
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = "high";
  return [c, ctx];
}

function font(ctx: Ctx, family: string, size: number, weight = 400, stretch: CanvasFontStretch = "normal") {
  ctx.font = `${weight} ${size}px ${family}`;
  // fontStretch existe nos navegadores atuais; onde não existir, a largura normal serve
  if ("fontStretch" in ctx) ctx.fontStretch = stretch;
}

function text(ctx: Ctx, s: string, x: number, y: number, color = INK, align: CanvasTextAlign = "left") {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, width = 2) {
  ctx.lineWidth = width;
  ctx.strokeStyle = RULE;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
}

/** Barras de código determinísticas (a mesma nota desenha sempre o mesmo código). */
function barcode(ctx: Ctx, x: number, y: number, w: number, h: number, seed: number) {
  let s = seed;
  let cx = x;
  ctx.fillStyle = INK;
  while (cx < x + w) {
    s = (s * 9301 + 49297) % 233280;
    const bar = 1 + (s % 4);
    s = (s * 9301 + 49297) % 233280;
    const gap = 1 + (s % 3);
    ctx.fillRect(cx, y, Math.min(bar, x + w - cx), h);
    cx += bar + gap;
  }
}

/** Papel com um leve tom nas bordas (papel de verdade não é branco chapado). */
function paper(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(20, 22, 26, 0.035)";
  for (let i = 0; i < 900; i++) {
    const x = (i * 7919) % w;
    const y = (i * 104729) % h;
    ctx.fillRect(x, y, 1, 1);
  }
}

export function drawNota(index: number, family: string): HTMLCanvasElement {
  const n = desk.notas[index];
  const { w, h } = SHEET_PX;
  const [c, ctx] = canvas(w, h);
  paper(ctx, w, h);
  const m = 34;
  const inner = w - m * 2;

  // canhoto
  box(ctx, m, m, inner, 58);
  font(ctx, family, 15, 500);
  text(ctx, "RECEBEMOS DE " + n.emitente.toUpperCase() + " OS PRODUTOS CONSTANTES DA NOTA", m + 12, m + 25, MUTED);
  text(ctx, "Nº " + n.numero + "  ·  Série 1", m + 12, m + 46, INK);

  // cabeçalho: emitente | DANFE | código
  const top = m + 74;
  box(ctx, m, top, inner, 176);
  ctx.beginPath();
  ctx.moveTo(m + 250, top);
  ctx.lineTo(m + 250, top + 176);
  ctx.moveTo(m + 392, top);
  ctx.lineTo(m + 392, top + 176);
  ctx.stroke();
  font(ctx, family, 22, 800, "condensed");
  text(ctx, n.emitente, m + 14, top + 40);
  font(ctx, family, 14, 400);
  text(ctx, "Rua Sinimbu, 1820 — Centro", m + 14, top + 66, MUTED);
  text(ctx, "Caxias do Sul — RS", m + 14, top + 86, MUTED);
  text(ctx, "CNPJ 12.345.678/0001-90", m + 14, top + 106, MUTED);
  font(ctx, family, 40, 800, "condensed");
  text(ctx, "DANFE", m + 321, top + 52, INK, "center");
  font(ctx, family, 12, 500);
  text(ctx, "Documento Auxiliar da", m + 321, top + 76, MUTED, "center");
  text(ctx, "Nota Fiscal Eletrônica", m + 321, top + 92, MUTED, "center");
  font(ctx, family, 16, 700);
  text(ctx, "1 — Saída", m + 321, top + 124, INK, "center");
  text(ctx, "Nº " + n.numero.slice(-7), m + 321, top + 150, INK, "center");
  barcode(ctx, m + 406, top + 22, inner - 420, 70, 17 + index * 31);
  font(ctx, family, 12, 500);
  text(ctx, "CHAVE DE ACESSO", m + 406, top + 118, MUTED);
  font(ctx, family, 13, 600);
  text(ctx, "4326 1112 3456 7800", m + 406, top + 138);
  text(ctx, "0190 5500 1000 1843", m + 406, top + 156);

  // natureza e destinatário
  let y = top + 192;
  box(ctx, m, y, inner, 56);
  font(ctx, family, 12, 500);
  text(ctx, "NATUREZA DA OPERAÇÃO", m + 12, y + 20, MUTED);
  font(ctx, family, 17, 600);
  text(ctx, "Venda de mercadoria", m + 12, y + 44);
  y += 72;
  box(ctx, m, y, inner, 92);
  font(ctx, family, 12, 500);
  text(ctx, "DESTINATÁRIO / REMETENTE", m + 12, y + 20, MUTED);
  font(ctx, family, 17, 600);
  text(ctx, "Procura Comércio de Ferragens Ltda", m + 12, y + 46);
  font(ctx, family, 14, 400);
  text(ctx, "Av. Júlio de Castilhos, 2105 — Caxias do Sul — RS", m + 12, y + 72, MUTED);

  // itens
  y += 108;
  font(ctx, family, 12, 700);
  ctx.fillStyle = "#d8d8d4";
  ctx.fillRect(m, y, inner, 30);
  box(ctx, m, y, inner, 30);
  text(ctx, "DESCRIÇÃO DO PRODUTO", m + 12, y + 20);
  text(ctx, "QTD", m + inner - 170, y + 20, INK, "right");
  text(ctx, "V. UNIT", m + inner - 12, y + 20, INK, "right");
  font(ctx, family, 16, 400);
  y += 30;
  for (const [desc, qtd, unit] of n.itens) {
    box(ctx, m, y, inner, 40, 1);
    text(ctx, desc, m + 12, y + 26);
    text(ctx, qtd, m + inner - 170, y + 26, INK, "right");
    text(ctx, unit, m + inner - 12, y + 26, INK, "right");
    y += 40;
  }
  for (let i = n.itens.length; i < 4; i++) {
    box(ctx, m, y, inner, 40, 1);
    y += 40;
  }

  // total
  y += 18;
  box(ctx, m, y, inner, 70, 2);
  font(ctx, family, 12, 500);
  text(ctx, "VALOR TOTAL DA NOTA", m + inner - 14, y + 24, MUTED, "right");
  font(ctx, family, 30, 800, "condensed");
  text(ctx, "R$ " + n.valor, m + inner - 14, y + 58, INK, "right");
  return c;
}

export function drawPedido(index: number, family: string): HTMLCanvasElement {
  const pd = desk.pedidos[index];
  const { w, h } = SHEET_PX;
  const [c, ctx] = canvas(w, h);
  paper(ctx, w, h);
  const m = 40;

  // impresso de uma conversa: cabeçalho escuro, bolhas, hora
  ctx.fillStyle = "#1f2c27";
  ctx.fillRect(m, m, w - m * 2, 96);
  ctx.fillStyle = "#9aa5a0";
  ctx.beginPath();
  ctx.arc(m + 48, m + 48, 26, 0, Math.PI * 2);
  ctx.fill();
  font(ctx, family, 24, 700);
  text(ctx, pd.cliente, m + 92, m + 44, "#f2f4f3");
  font(ctx, family, 15, 400);
  text(ctx, "online", m + 92, m + 70, "#b9c4bf");

  ctx.fillStyle = "#e9e5dc";
  ctx.fillRect(m, m + 96, w - m * 2, h - m * 2 - 96);

  let y = m + 136;
  font(ctx, family, 14, 600);
  text(ctx, "HOJE", w / 2, y, MUTED, "center");
  y += 26;
  const bubble = (lines: string[], mine: boolean, time: string) => {
    font(ctx, family, 21, 400);
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 92;
    const bh = lines.length * 30 + 34;
    const x = mine ? w - m - 24 - width : m + 24;
    ctx.fillStyle = mine ? "#d6f5cf" : "#ffffff";
    ctx.fillRect(x, y, width, bh);
    lines.forEach((l, i) => text(ctx, l, x + 18, y + 34 + i * 30));
    font(ctx, family, 13, 400);
    text(ctx, time, x + width - 12, y + bh - 10, MUTED, "right");
    y += bh + 18;
  };
  bubble(["Bom dia! Pedido de hoje:"], false, pd.hora);
  bubble([...pd.linhas], false, pd.hora);
  bubble(["Anotado, já confirmo"], true, pd.hora);
  bubble(["Consegue mandar o valor?"], false, pd.hora);

  // anotação à mão, de quem copiou o pedido para o sistema
  ctx.save();
  ctx.translate(m + 40, h - m - 120);
  ctx.rotate(-0.06);
  ctx.strokeStyle = "#1d3fa8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(110, 0, 140, 46, 0, 0, Math.PI * 2);
  ctx.stroke();
  font(ctx, family, 26, 600, "condensed");
  text(ctx, "digitar no ERP", 30, 9, "#1d3fa8");
  ctx.restore();
  return c;
}

export function drawPlanilha(index: number, family: string): HTMLCanvasElement {
  const pl = desk.planilhas[index];
  const { w, h } = SHEET_PX;
  const [c, ctx] = canvas(w, h);
  paper(ctx, w, h);
  const m = 34;

  font(ctx, family, 30, 800, "condensed");
  text(ctx, pl.titulo, m, m + 38);
  font(ctx, family, 14, 400);
  text(ctx, "Planilha1  ·  impresso em 02/12", m, m + 64, MUTED);

  const cols = [46, 270, 130, w - m * 2 - 46 - 270 - 130];
  const top = m + 92;
  const rowH = 46;
  const rows = 14;
  // letras das colunas e números das linhas
  ctx.fillStyle = "#d5d6d3";
  ctx.fillRect(m, top, w - m * 2, 30);
  ctx.fillRect(m, top, cols[0], 30 + rows * rowH);
  font(ctx, family, 13, 600);
  let x = m + cols[0];
  ["A", "B", "C"].forEach((l, i) => {
    text(ctx, l, x + cols[i + 1] / 2, top + 21, MUTED, "center");
    x += cols[i + 1];
  });
  for (let r = 0; r < rows; r++) text(ctx, String(r + 1), m + cols[0] / 2, top + 30 + r * rowH + 29, MUTED, "center");

  // grade
  ctx.strokeStyle = "#9b9ea3";
  ctx.lineWidth = 1.5;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(m, top + 30 + r * rowH + 0.5);
    ctx.lineTo(w - m, top + 30 + r * rowH + 0.5);
    ctx.stroke();
  }
  x = m;
  for (const cw of cols) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, top);
    ctx.lineTo(x + 0.5, top + 30 + rows * rowH);
    ctx.stroke();
    x += cw;
  }
  ctx.beginPath();
  ctx.moveTo(w - m - 0.5, top);
  ctx.lineTo(w - m - 0.5, top + 30 + rows * rowH);
  ctx.stroke();

  const cell = (r: number, ci: number, s: string, weight = 400, color = INK) => {
    font(ctx, family, 18, weight);
    let cx = m + cols[0];
    for (let i = 1; i < ci; i++) cx += cols[i];
    const right = ci > 1;
    text(ctx, s, right ? cx + cols[ci] - 12 : cx + 12, top + 30 + r * rowH + 30, color, right ? "right" : "left");
  };
  pl.colunas.forEach((s, i) => cell(0, i + 1, s, 700));
  pl.linhas.forEach((row, r) => row.forEach((s, i) => cell(r + 1, i + 1, s)));

  // a célula que alguém marcou para conferir
  const hr = pl.linhas.length - 1;
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 4;
  ctx.strokeRect(m + cols[0] + cols[1] + cols[2] + 2, top + 30 + (hr + 1) * rowH + 2, cols[3] - 4, rowH - 4);
  font(ctx, family, 16, 600);
  text(ctx, "=SOMA(C2:C" + (pl.linhas.length + 1) + ")", m + cols[0] + 12, top + 30 + (pl.linhas.length + 2) * rowH + 30, MUTED);
  return c;
}

export function drawDoc(kind: "nota" | "pedido" | "planilha", index: number, family: string) {
  if (kind === "nota") return drawNota(index, family);
  if (kind === "pedido") return drawPedido(index, family);
  return drawPlanilha(index, family);
}

/** Nome da pilha, escrito na mesa (texto claro sobre transparente). */
export function drawLabel(label: string, family: string): HTMLCanvasElement {
  const [c, ctx] = canvas(512, 96);
  font(ctx, family, 52, 800, "condensed");
  text(ctx, label, 256, 66, "#f4f4f2", "center");
  return c;
}

export const SCREEN_PX = { w: 1100, h: 725 } as const;
/** px de projeto por unidade de mesa na tela do tablet (SCREEN_PX.w / PANEL.w). */
const SCREEN_UNIT = 125;
// canto da tela concêntrico com o do corpo do tablet (0,45 unidade da cena × SCREEN_UNIT)
const SCREEN_RADIUS = 56;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * A tela do tablet, sem as linhas (elas entram uma a uma, como malhas próprias): cantos arredondados,
 * cabeçalho escuro com o título e o "ao vivo", corpo claro. `header` em unidades de mesa (HEADER).
 */
export function drawScreen(family: string, header: number): HTMLCanvasElement {
  const { w, h } = SCREEN_PX;
  const [c, ctx] = canvas(w, h);
  roundRect(ctx, 0, 0, w, h, SCREEN_RADIUS);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#ececea";
  ctx.fillRect(0, 0, w, h);
  const hh = header * SCREEN_UNIT;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, hh);
  // barra de status do sistema (hora e data à esquerda, Wi-Fi e bateria à direita): é ela que faz a
  // tela ler como tablet ligado, e não como um quadro desenhado
  const sb = 30;
  font(ctx, family, 17, 600);
  text(ctx, "9:41", 40, sb - 6, "#f3f3f1");
  font(ctx, family, 17, 500);
  text(ctx, "Ter 17 dez", 86, sb - 6, "#c9cacd");
  const bx = w - 40 - 34;
  ctx.strokeStyle = "rgba(243, 243, 241, 0.55)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, sb - 19, 30, 14, 4);
  ctx.stroke();
  ctx.fillStyle = "#f3f3f1";
  roundRect(ctx, bx + 2.5, sb - 16.5, 25, 9, 2.5);
  ctx.fill();
  ctx.fillRect(bx + 31.5, sb - 14.5, 2, 5);
  font(ctx, family, 16, 600);
  text(ctx, "100%", bx - 8, sb - 7, "#f3f3f1", "right");
  // Wi-Fi: três arcos e o ponto
  const wx = bx - 66;
  const wy = sb - 6;
  ctx.strokeStyle = "#f3f3f1";
  ctx.lineCap = "round";
  ctx.lineWidth = 2.2;
  for (const r of [5.5, 10, 14.5]) {
    ctx.beginPath();
    ctx.arc(wx, wy, r, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(wx, wy, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // cabeçalho do app, abaixo da barra de status
  const ty = sb + (hh - sb) / 2;
  font(ctx, family, 38, 800, "condensed");
  text(ctx, desk.sistema.titulo, 40, ty + 13, "#f3f3f1");
  font(ctx, family, 20, 600);
  text(ctx, "ao vivo", w - 40, ty + 7, "#c9cacd", "right");
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(w - 40 - 86, ty, 7, 0, Math.PI * 2);
  ctx.fill();
  // barra de início do sistema, no pé da tela
  ctx.fillStyle = "rgba(22, 23, 26, 0.55)";
  roundRect(ctx, w / 2 - 90, h - 17, 180, 7, 3.5);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Medidas da linha em px de projeto: ROW.w × ROW.h unidades de mesa, a 128 px por unidade. */
export const ROW_UNIT = 128;

/**
 * Uma linha do sistema: cartão branco de canto arredondado, a miniatura da pilha à esquerda (a folha
 * de cima, desenhada com duas por baixo), nome e o que foi feito. As medidas vêm de ROW (unidades de
 * mesa) para a miniatura cair exatamente onde a pilha 3D desce.
 */
export function drawRow(
  nome: string,
  feito: string,
  family: string,
  thumb: HTMLCanvasElement,
  row: { w: number; h: number; thumbX: number; thumbW: number; thumbH: number },
): HTMLCanvasElement {
  const w = Math.round(row.w * ROW_UNIT);
  const h = Math.round(row.h * ROW_UNIT);
  const [c, ctx] = canvas(w, h);
  const pad = 6;
  roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 18);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  // miniatura: duas folhas por baixo, deslocadas em degrau (no esquadro), e a de cima com o conteúdo
  const tw = row.thumbW * ROW_UNIT;
  const th = row.thumbH * ROW_UNIT;
  const cx = (row.thumbX + row.w / 2) * ROW_UNIT;
  const cy = h / 2;
  const sheet = (dx: number, dy: number, angle: number, img?: HTMLCanvasElement) => {
    ctx.save();
    ctx.translate(cx + dx, cy + dy);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(22, 23, 26, 0.14)";
    ctx.fillRect(-tw / 2 + 2, -th / 2 + 3, tw, th);
    if (img) ctx.drawImage(img, -tw / 2, -th / 2, tw, th);
    else {
      ctx.fillStyle = PAPER;
      ctx.fillRect(-tw / 2, -th / 2, tw, th);
    }
    ctx.restore();
  };
  sheet(8, 8, 0);
  sheet(4, 4, 0);
  sheet(0, 0, 0, thumb);
  const x = cx + tw / 2 + 40;
  font(ctx, family, 46, 800, "condensed");
  text(ctx, nome, x, h / 2 - 2);
  font(ctx, family, 28, 500);
  text(ctx, feito, x, h / 2 + 38, MUTED);
  return c;
}

export const STATUS_PX = { w: 300, h: 84 } as const;

/** Etiqueta de status: pílula clara com o ponto de confirmação laranja. */
export function drawStatus(label: string, family: string): HTMLCanvasElement {
  const { w, h } = STATUS_PX;
  const [c, ctx] = canvas(w, h);
  roundRect(ctx, 2, 2, w - 4, h - 4, (h - 4) / 2);
  ctx.fillStyle = "#fff0e6";
  ctx.fill();
  const r = 17;
  const dx = 24 + r;
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(dx, h / 2, r, 0, Math.PI * 2);
  ctx.fill();
  // visto
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(dx - 8, h / 2 + 1);
  ctx.lineTo(dx - 2, h / 2 + 7);
  ctx.lineTo(dx + 9, h / 2 - 6);
  ctx.stroke();
  font(ctx, family, 30, 700);
  text(ctx, label, dx + r + 14, h / 2 + 10, "#9a3600");
  return c;
}
