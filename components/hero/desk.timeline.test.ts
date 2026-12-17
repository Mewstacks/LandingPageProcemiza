import { describe, expect, it } from "vitest";
import { HEADER, KINDS, LOOP, LOOP_LENGTH, MESSY, PANEL, PANEL_TOP, ROW, SHEET, STACK, deskState, loopProgress, onceProgress, scrollProgress } from "./desk.timeline";

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

describe("deskState", () => {
  it("começa com cada folha onde caiu, deitada na mesa", () => {
    const s = deskState(0, 1);
    s.sheets.forEach((pose, i) => {
      expect(close(pose.x, MESSY[i].x)).toBe(true);
      expect(close(pose.z, MESSY[i].z)).toBe(true);
      expect(pose.y).toBeLessThan(0.1);
      expect(pose.opacity).toBe(1);
    });
    expect(s.panel.alpha).toBe(0);
    s.rows.forEach((r) => expect(r.alpha).toBe(0));
  });

  it("antes da queda terminar, as folhas estão no alto e transparentes", () => {
    const s = deskState(0, 0);
    s.sheets.forEach((pose) => {
      expect(pose.y).toBeGreaterThan(3);
      expect(pose.opacity).toBe(0);
    });
  });

  it("no meio do caminho as folhas estão empilhadas por tipo", () => {
    const s = deskState(0.47, 1);
    s.sheets.forEach((pose, i) => {
      const stack = STACK[MESSY[i].kind];
      expect(Math.abs(pose.x - stack.x)).toBeLessThan(0.1);
      expect(Math.abs(pose.z - stack.z)).toBeLessThan(0.1);
      expect(pose.y).toBeLessThan(0.1);
    });
    expect(s.labels.nota).toBeGreaterThan(0.9);
  });

  it("no fim cada pilha é a miniatura da sua linha, em cima do tablet", () => {
    const s = deskState(1, 1);
    s.sheets.forEach((pose, i) => {
      const k = KINDS.indexOf(MESSY[i].kind);
      expect(Math.abs(pose.x - ROW.thumbX)).toBeLessThan(0.05);
      expect(Math.abs(pose.z - (PANEL.z + ROW.z[k]))).toBeLessThan(0.05);
      expect(pose.y).toBeGreaterThanOrEqual(PANEL_TOP);
      expect(close(pose.scale, ROW.thumbScale)).toBe(true);
    });
    expect(close(s.panel.z, PANEL.z)).toBe(true);
    s.rows.forEach((r) => {
      expect(r.alpha).toBe(1);
      expect(r.status).toBe(1);
      expect(r.slide).toBe(0);
    });
    expect(s.labels.planilha).toBe(0);
  });

  it("no fim a pilha some dentro da miniatura da linha (a linha desenha a miniatura)", () => {
    const s = deskState(1, 1);
    s.sheets.forEach((pose) => expect(pose.opacity).toBe(0));
    // enquanto a linha aparece, a folha ainda está lá: sem buraco na troca
    const k = 0;
    for (let p = 0.7; p <= 1; p += 0.005) {
      const st = deskState(p, 1);
      const sheet = st.sheets.find((_, i) => MESSY[i].kind === KINDS[k])!;
      expect(sheet.opacity + st.rows[k].alpha).toBeGreaterThanOrEqual(0.99);
    }
  });

  it("a tela do tablet entra apagada e só acende quando as pilhas começam a descer", () => {
    expect(deskState(0.6, 1).panel.on).toBe(0);
    expect(deskState(1, 1).panel.on).toBe(1);
    // acende antes da primeira linha aparecer
    const firstRow = [...Array(400).keys()].map((i) => 0.6 + i * 0.001).find((p) => deskState(p, 1).rows[0].alpha > 0)!;
    expect(deskState(firstRow, 1).panel.on).toBeGreaterThan(0.9);
  });

  it("no fim a câmera olha reto para baixo (tablet no esquadro) e o ponteiro quase não gira a vista", () => {
    const end = deskState(1, 1).camera;
    expect(end.z).toBeCloseTo(end.lookZ, 6);
    expect(end.sway).toBeLessThanOrEqual(0.15);
    expect(deskState(0, 1).camera.sway).toBe(1);
  });

  it("as linhas cabem na tela, abaixo do cabeçalho, sem se encostar", () => {
    const top = -PANEL.d / 2 + HEADER;
    const bottom = PANEL.d / 2;
    ROW.z.forEach((z, i) => {
      expect(z - ROW.h / 2).toBeGreaterThan(top);
      expect(z + ROW.h / 2).toBeLessThan(bottom);
      if (i > 0) expect(z - ROW.h / 2).toBeGreaterThan(ROW.z[i - 1] + ROW.h / 2);
    });
    expect(ROW.w).toBeLessThan(PANEL.w);
    // a miniatura cabe dentro da linha, com folga
    const thumbW = SHEET.w * ROW.thumbScale;
    const thumbH = SHEET.h * ROW.thumbScale;
    expect(ROW.thumbX - thumbW / 2).toBeGreaterThan(-ROW.w / 2);
    expect(thumbH).toBeLessThan(ROW.h);
  });

  it("é contínuo: nenhum salto entre quadros vizinhos", () => {
    let prev = deskState(0, 1);
    for (let i = 1; i <= 1000; i++) {
      const s = deskState(i / 1000, 1);
      s.sheets.forEach((pose, j) => {
        const was = prev.sheets[j];
        expect(Math.hypot(pose.x - was.x, pose.y - was.y, pose.z - was.z)).toBeLessThan(0.2);
      });
      prev = s;
    }
  });
});

describe("scrollProgress", () => {
  it("vai de 0 a 1 ao longo do trilho e trava nas pontas", () => {
    expect(scrollProgress(0, 2500, 1000)).toBe(0);
    expect(scrollProgress(-750, 2500, 1000)).toBe(0.5);
    expect(scrollProgress(-1500, 2500, 1000)).toBe(1);
    expect(scrollProgress(-4000, 2500, 1000)).toBe(1);
    expect(scrollProgress(200, 2500, 1000)).toBe(0);
    expect(scrollProgress(0, 800, 1000)).toBe(0);
  });
});

describe("laço do desktop", () => {
  it("começa na bagunça, arruma, segura pronto e volta", () => {
    expect(loopProgress(0)).toBe(0);
    expect(loopProgress(LOOP.messy + LOOP.organize / 2)).toBeCloseTo(0.5, 5);
    expect(loopProgress(LOOP.messy + LOOP.organize + LOOP.ready / 2)).toBe(1);
    expect(loopProgress(LOOP_LENGTH - 0.0001)).toBeLessThan(0.01);
    expect(loopProgress(LOOP_LENGTH + 0.5)).toBe(loopProgress(0.5));
  });
  it("é contínuo (sem salto entre quadros de 1/60 s)", () => {
    for (let s = 0; s < LOOP_LENGTH * 2; s += 1 / 60) {
      expect(Math.abs(loopProgress(s + 1 / 60) - loopProgress(s))).toBeLessThan(0.03);
    }
  });
  it("com movimento reduzido arruma uma vez e para pronto", () => {
    expect(onceProgress(0)).toBe(0);
    expect(onceProgress(LOOP.messy + LOOP.organize)).toBe(1);
    expect(onceProgress(1000)).toBe(1);
  });
});
