/**
 * A coreografia da mesa, em matemática pura (sem three.js, sem DOM), para poder ser testada.
 *
 * Unidades: 1 = ~10 cm de mesa. A mesa é o plano y = 0; x vai para a direita e z para perto da câmera.
 * `progress` (0 a 1) é a rolagem do hero; `intro` (0 a 1) é a queda dos papéis quando a cena abre.
 *
 *   0.00–0.04  bagunça parada
 *   0.04–0.46  cada folha levanta, endireita e voa para a pilha do seu tipo
 *   0.36–0.62  nome da pilha aparece na mesa
 *   0.48–0.62  as pilhas sobem
 *   0.52–0.70  o tablet desliza por baixo delas
 *   0.68–0.76  a tela do tablet acende
 *   0.70–0.98  cada pilha desce, encolhe e vira a miniatura da sua linha no sistema
 */

import type { DeskDocKind } from "@/content/desk";

export const SHEET = { w: 2.1, h: 2.97 } as const;
export const PANEL = { w: 8.8, d: 5.8, t: 0.14, z: 0.25 } as const;
export const KINDS: readonly DeskDocKind[] = ["nota", "pedido", "planilha"];

/** Onde cada folha caiu: ordem de recolhimento = ordem da lista. */
export type Messy = { kind: DeskDocKind; doc: number; x: number; z: number; yaw: number; curl: number };
export const MESSY: readonly Messy[] = [
  { kind: "nota", doc: 0, x: -3.4, z: -1.5, yaw: -0.38, curl: 0.16 },
  { kind: "planilha", doc: 0, x: -0.5, z: -2.1, yaw: 0.24, curl: 0.1 },
  { kind: "pedido", doc: 0, x: 2.7, z: -1.3, yaw: -0.14, curl: 0.2 },
  { kind: "pedido", doc: 1, x: -2.0, z: 1.4, yaw: 0.5, curl: 0.12 },
  { kind: "nota", doc: 1, x: 0.6, z: 0.3, yaw: -0.62, curl: 0.18 },
  { kind: "planilha", doc: 1, x: 3.6, z: 1.3, yaw: 0.32, curl: 0.14 },
  { kind: "planilha", doc: 2, x: -4.3, z: 0.7, yaw: 0.12, curl: 0.2 },
  { kind: "nota", doc: 2, x: 1.7, z: 2.3, yaw: 0.92, curl: 0.1 },
  { kind: "pedido", doc: 2, x: -0.9, z: 2.9, yaw: -0.26, curl: 0.16 },
];

/** Centro de cada pilha sobre a mesa. */
export const STACK: Record<DeskDocKind, { x: number; z: number }> = {
  nota: { x: -2.75, z: -0.2 },
  pedido: { x: 0, z: -0.2 },
  planilha: { x: 2.75, z: -0.2 },
};

/** Cabeçalho da tela do tablet (faixa escura com o título), em unidades de mesa. */
export const HEADER = 0.78;
/**
 * Linhas do sistema na tela (z do centro de cada linha, relativo ao centro da tela) e a miniatura da
 * pilha à esquerda de cada linha. A linha desenha a própria miniatura; a pilha 3D desce até ela, do
 * mesmo tamanho, e some por cima (troca sem salto). Mesmas medidas na textura da linha (desk.docs).
 */
export const ROW = { z: [-1.17, 0.35, 1.87], h: 1.32, w: 8.2, thumbX: -3.48, thumbScale: 0.33 } as const;
/** Altura do tampo do tablet (onde ficam as linhas e as miniaturas). */
export const PANEL_TOP = PANEL.t + 0.004;
const LAYER = 0.014;
const HOVER = 1.15;

export const clamp01 = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 antes de `a`, 1 depois de `b`, suave no meio. */
export function smooth(v: number, a: number, b: number): number {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Diferença de ângulo pelo caminho curto. */
function turn(from: number, to: number, t: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return from + d * t;
}

/** Posição de cada folha dentro da sua pilha (camada e um desalinhamento pequeno, de papel de verdade). */
function stackSlot(index: number) {
  const sheet = MESSY[index];
  const layer = MESSY.slice(0, index).filter((m) => m.kind === sheet.kind).length;
  const jitter = [
    { dx: -0.05, dz: 0.04, yaw: -0.035 },
    { dx: 0.06, dz: -0.03, yaw: 0.03 },
    { dx: -0.02, dz: -0.05, yaw: -0.012 },
  ][layer % 3];
  return { layer, ...jitter };
}

export type SheetPose = { x: number; y: number; z: number; yaw: number; pitch: number; curl: number; scale: number; opacity: number };
export type RowState = { alpha: number; slide: number; status: number };
export type DeskState = {
  sheets: SheetPose[];
  labels: Record<DeskDocKind, number>;
  /** z do tablet, presença e tela ligada (0 apagada, 1 acesa). */
  panel: { z: number; alpha: number; on: number };
  rows: RowState[];
  /** sway: quanto o ponteiro ainda gira a vista (1 na bagunça, quase nada com o tablet no esquadro). */
  camera: { y: number; z: number; lookZ: number; sway: number };
};

export function deskState(progress: number, intro = 1): DeskState {
  const p = clamp01(progress);
  const kindIndex = (k: DeskDocKind) => KINDS.indexOf(k);

  const sheets = MESSY.map((m, i): SheetPose => {
    const slot = stackSlot(i);
    const stack = STACK[m.kind];
    const k = kindIndex(m.kind);

    // queda inicial: cada folha cai de cima, uma depois da outra
    const drop = easeOut(clamp01((intro - i * 0.06) / 0.5));
    const messyY = 0.004 + i * 0.006;

    // 1. recolher
    const g = easeInOut(clamp01((p - 0.04 - i * 0.03) / 0.18));
    const sx = stack.x + slot.dx;
    const sz = stack.z + slot.dz;
    const sy = 0.006 + slot.layer * LAYER;
    let x = lerp(m.x, sx, g);
    let z = lerp(m.z, sz, g);
    let y = lerp(messyY, sy, g) + Math.sin(Math.PI * g) * 1.5 + (1 - drop) * 4;
    let yaw = turn(m.yaw + (1 - drop) * 0.5, slot.yaw, g);
    const pitch = Math.sin(Math.PI * g) * 0.32 + (1 - drop) * 0.6;
    let curl = lerp(m.curl, 0.015, g) + Math.sin(Math.PI * g) * 0.28;

    // 2. a pilha sobe
    const hover = smooth(p, 0.48 + k * 0.02, 0.6 + k * 0.02);
    // 3. a pilha desce no tablet e vira miniatura da linha
    const a = easeInOut(clamp01((p - (0.7 + k * 0.05)) / 0.16));
    const scale = lerp(1, ROW.thumbScale, a);
    const cx = lerp(stack.x, ROW.thumbX, a);
    const cz = lerp(stack.z, PANEL.z + ROW.z[k], a);
    // dentro da pilha, o desalinhamento encolhe junto com a folha
    x = g < 1 ? x : cx + slot.dx * scale;
    z = g < 1 ? z : cz + slot.dz * scale;
    if (g >= 1) {
      const rest = lerp(0.006, PANEL_TOP + 0.004, a) + slot.layer * LAYER * scale;
      y = rest + HOVER * hover * (1 - a) + Math.sin(Math.PI * a) * 0.35;
      yaw = slot.yaw * (1 - a * 0.5);
      curl = lerp(0.015, 0.0, a) + Math.sin(Math.PI * a) * 0.08;
    }
    // a folha some quando a linha (que já desenha a miniatura) termina de aparecer
    const handoff = smooth(a, 0.85, 1);
    return { x, y, z, yaw, pitch: g >= 1 ? Math.sin(Math.PI * a) * 0.12 : pitch, curl, scale, opacity: drop * (1 - handoff) };
  });

  const labelIn = smooth(p, 0.36, 0.46) * (1 - smooth(p, 0.56, 0.62));
  const labels = { nota: labelIn, pedido: labelIn, planilha: labelIn };

  const slide = easeOut(smooth(p, 0.52, 0.7));
  // a tela entra apagada (um vidro escuro) e acende quando as pilhas começam a descer
  const panel = { z: lerp(10, PANEL.z, slide), alpha: smooth(p, 0.52, 0.56), on: smooth(p, 0.68, 0.76) };

  const rows = KINDS.map((_, k): RowState => {
    const a = clamp01((p - (0.7 + k * 0.05)) / 0.16);
    return { alpha: smooth(a, 0.55, 0.85), slide: 1 - easeOut(smooth(a, 0.55, 1)), status: smooth(a, 0.8, 1) };
  });

  // a câmera começa inclinada sobre a bagunça e termina exatamente em cima do tablet: a tela fica
  // paralela ao monitor, então o retângulo sai no esquadro (sem trapézio) mesmo com a vista deslocada
  const c = easeInOut(smooth(p, 0.45, 0.95));
  const camera = { y: lerp(12.6, 15.6, c), z: lerp(8.4, 0.3, c), lookZ: lerp(0.25, 0.3, c), sway: lerp(1, 0.12, c) };

  return { sheets, labels, panel, rows, camera };
}

/** A rolagem do hero vira progresso: 0 quando o topo encosta no topo da tela, 1 no fim do trilho. */
/**
 * Laço do desktop, em segundos: bagunça parada, arrumação, sistema pronto parado, volta à bagunça.
 * A volta é mais rápida que a ida: o que importa ver é a mesa se arrumando.
 */
export const LOOP = { messy: 0.8, organize: 6, ready: 4, back: 2 } as const;
export const LOOP_LENGTH = LOOP.messy + LOOP.organize + LOOP.ready + LOOP.back;


/** Progresso da cena (0 a 1) no instante `seconds` do laço; repete a cada LOOP_LENGTH. */
export function loopProgress(seconds: number): number {
  let t = ((seconds % LOOP_LENGTH) + LOOP_LENGTH) % LOOP_LENGTH;
  if (t < LOOP.messy) return 0;
  t -= LOOP.messy;
  if (t < LOOP.organize) return easeInOut(t / LOOP.organize);
  t -= LOOP.organize;
  if (t < LOOP.ready) return 1;
  t -= LOOP.ready;
  return 1 - easeInOut(t / LOOP.back);
}

/** Com movimento reduzido: uma arrumação só, e a cena fica no sistema pronto. */
export function onceProgress(seconds: number): number {
  if (seconds < LOOP.messy) return 0;
  return easeInOut(Math.min(1, (seconds - LOOP.messy) / LOOP.organize));
}

export function scrollProgress(top: number, height: number, viewport: number): number {
  const track = height - viewport;
  if (track <= 0) return 0;
  return clamp01(-top / track);
}
