import { describe, expect, it } from "vitest";
import { DEFAULT_DRAFT, FREQUENCIES, MINUTE_STOPS, SALARY_STOPS, frequencyIndex, frequencyText, sanitize, snap, spokenMinutes, toPlan } from "./draft";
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
  const good = { v: 6, draft: DEFAULT_DRAFT };
  it("aceita o que ele mesmo gravou", () => {
    expect(sanitize(JSON.parse(JSON.stringify(good)))).toEqual(DEFAULT_DRAFT);
  });
  it.each([
    [null],
    ["x"],
    [{ v: 5, draft: DEFAULT_DRAFT }],
    [{ v: 6 }],
    [{ v: 6, draft: { ...DEFAULT_DRAFT, routines: [] } }],
    [{ v: 6, draft: { ...DEFAULT_DRAFT, routines: Array.from({ length: 6 }, () => DEFAULT_DRAFT.routines[0]) } }],
    [{ v: 6, draft: { ...DEFAULT_DRAFT, routines: [{ kind: "x", minutes: 30, runs: 5, period: "dia" }] } }],
  ])("estado quebrado %j volta null", (raw) => {
    expect(sanitize(raw)).toBeNull();
  });
  it("valor fora do formato cai no padrão, nunca em NaN", () => {
    const back = sanitize({ v: 6, draft: { ...DEFAULT_DRAFT, salary: -3, monthly: "x", benefits: 777, regime: "?", mode: "?" } });
    expect(back).toMatchObject({ salary: 4500, monthly: 7000, benefits: 0, regime: "simples", mode: "bruto" });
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

describe("frequência numa barra só", () => {
  it("vai de 1 vez por mês a 100 vezes por dia, sempre subindo", () => {
    expect(FREQUENCIES[0]).toEqual({ runs: 1, period: "mes" });
    expect(FREQUENCIES.at(-1)).toEqual({ runs: 100, period: "dia" });
    const perMonth = FREQUENCIES.map((f) => f.runs * (f.period === "dia" ? 21 : f.period === "semana" ? 52 / 12 : 1));
    perMonth.slice(1).forEach((n, i) => expect(n).toBeGreaterThan(perMonth[i]));
  });
  it("combinação fora da escala cai no degrau mais perto", () => {
    expect(FREQUENCIES[frequencyIndex({ runs: 5, period: "semana" })]).toEqual({ runs: 1, period: "dia" });
    expect(FREQUENCIES[frequencyIndex({ runs: 40, period: "mes" })]).toEqual({ runs: 2, period: "dia" });
  });
  it("storage com combinação fora da escala volta no degrau", () => {
    const back = sanitize({ v: 6, draft: { ...DEFAULT_DRAFT, routines: [{ kind: "dados", minutes: 31, runs: 7, period: "dia" }] } });
    expect(back?.routines[0]).toEqual({ kind: "dados", minutes: 30, runs: 8, period: "dia" });
  });
  it.each([
    [{ runs: 1, period: "dia" as const }, "1 vez por dia"],
    [{ runs: 20, period: "dia" as const }, "20 vezes por dia"],
    [{ runs: 2, period: "semana" as const }, "2 vezes por semana"],
  ])("%j", (f, s) => expect(frequencyText(f)).toBe(s));
});
