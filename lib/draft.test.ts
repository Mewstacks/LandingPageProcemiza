import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT, MINUTE_STOPS, SALARY_STOPS, VOLUME_STOPS, routineOf, sanitize, snap, spokenMinutes, toPlan, volumeText } from "./draft";
import { evaluate } from "./plan";

describe("rascunho", () => {
  it("o padrão já dá resultado", () => {
    expect(evaluate(toPlan(DEFAULT_DRAFT)).status).toBe("ok");
  });
  it("modo custo vira pay de custo total", () => {
    expect(toPlan({ ...DEFAULT_DRAFT, mode: "custo", monthly: 9000 }).pay).toEqual({ mode: "custo", monthly: 9000 });
  });
});

describe("snap", () => {
  it("vai ao degrau mais próximo e recusa lixo", () => {
    expect(snap(MINUTE_STOPS, 31)).toBe(30);
    expect(snap(SALARY_STOPS, 4400)).toBe(4500);
    expect(snap(SALARY_STOPS, Number.NaN)).toBeNull();
    expect(snap(SALARY_STOPS, "5")).toBeNull();
  });
});

describe("sanitize do storage", () => {
  const good = { v: 7, draft: DEFAULT_DRAFT };
  it("aceita o que ele mesmo gravou", () => {
    expect(sanitize(JSON.parse(JSON.stringify(good)))).toEqual(DEFAULT_DRAFT);
  });
  it.each([
    [null],
    ["x"],
    [{ v: 6, draft: DEFAULT_DRAFT }],
    [{ v: 7 }],
    [{ v: 7, draft: { ...DEFAULT_DRAFT, routines: [] } }],
    [{ v: 7, draft: { ...DEFAULT_DRAFT, routines: Array.from({ length: 6 }, () => DEFAULT_DRAFT.routines[0]) } }],
    [{ v: 7, draft: { ...DEFAULT_DRAFT, routines: [{ kind: "x", minutes: 30, runs: 5, period: "dia" }] } }],
  ])("estado quebrado %j volta null", (raw) => {
    expect(sanitize(raw)).toBeNull();
  });
  it("valor fora do formato cai no padrão, nunca em NaN", () => {
    const back = sanitize({ v: 7, draft: { ...DEFAULT_DRAFT, salary: -3, monthly: "x", benefits: 777, regime: "?", mode: "?" } });
    expect(back).toMatchObject({ salary: 2500, monthly: 7000, benefits: 0, regime: "simples", mode: "bruto" });
  });
});

describe("fala do slider", () => {
  it.each([
    [30, "30 minutos"],
    [60, "1 hora"],
    [90, "1 hora e 30 minutos"],
    [120, "2 horas"],
  ])("%i min", (n, s) => expect(spokenMinutes(n)).toBe(s));
});

describe("volume por mês", () => {
  it("degraus de 5 a 5.000, sempre subindo", () => {
    expect(VOLUME_STOPS[0]).toBe(5);
    expect(VOLUME_STOPS.at(-1)).toBe(5000);
    VOLUME_STOPS.slice(1).forEach((n, i) => expect(n).toBeGreaterThan(VOLUME_STOPS[i]));
  });
  it("rotina nova nasce com o volume e o tempo do tipo, contada por mês", () => {
    expect(routineOf("conferir")).toEqual({ kind: "conferir", minutes: 5, runs: 500, period: "mes" });
    expect(routineOf("buscar")).toEqual({ kind: "buscar", minutes: 30, runs: 20, period: "mes" });
  });
  it("storage com volume fora da escala volta no degrau; período antigo é descartado", () => {
    const back = sanitize({ v: 7, draft: { ...DEFAULT_DRAFT, routines: [{ kind: "dados", minutes: 31, runs: 280, period: "mes" }] } });
    expect(back?.routines[0]).toEqual({ kind: "dados", minutes: 30, runs: 300, period: "mes" });
    expect(sanitize({ v: 7, draft: { ...DEFAULT_DRAFT, routines: [{ kind: "dados", minutes: 30, runs: 5, period: "dia" }] } })).toBeNull();
  });
  it.each([
    [1, "1 nota"],
    [300, "300 notas"],
    [1500, "1.500 notas"],
  ])("%i", (n, s) => expect(volumeText(n, { one: "nota", many: "notas" })).toBe(s));
});
