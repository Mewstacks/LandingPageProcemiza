import { describe, expect, it } from "vitest";
import { HOURS_PER_DAY, WORKDAYS_YEAR, yearOf } from "./year";

describe("ano de trabalho", () => {
  it("dia tem 8,8 h (44 h em 5 dias) e o ano útil tem 230 dias", () => {
    expect(HOURS_PER_DAY).toBeCloseTo(8.8, 5);
    expect(WORKDAYS_YEAR).toBe(230);
  });

  it("horas por mês viram dias por ano", () => {
    // 8,8 h por mês = 105,6 h por ano = 12 dias
    const y = yearOf({ hoursBefore: 8.8, hoursBack: 4.4 });
    expect(y.daysBefore).toBeCloseTo(12, 5);
    expect(y.daysBack).toBeCloseTo(6, 5);
    expect(y.cellsBack).toBe(6);
    expect(y.cellsKept).toBe(6);
    expect(y.full).toBe(false);
  });

  it("acima de um ano de uma pessoa o quadro enche e conta pessoas", () => {
    const y = yearOf({ hoursBefore: 400, hoursBack: 300 });
    expect(y.full).toBe(true);
    expect(y.cellsBack + y.cellsKept).toBe(WORKDAYS_YEAR);
    expect(y.people).toBeCloseTo((300 * 12) / (HOURS_PER_DAY * WORKDAYS_YEAR), 5);
  });

  it("devolvido nunca passa do que a rotina consome", () => {
    const y = yearOf({ hoursBefore: 10, hoursBack: 10 });
    expect(y.cellsKept).toBe(0);
    expect(y.cellsBack).toBe(Math.round((10 * 12) / HOURS_PER_DAY));
  });
});
