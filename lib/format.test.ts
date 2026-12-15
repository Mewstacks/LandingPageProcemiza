import { describe, expect, it } from "vitest";
import { formatBRL, formatDays, formatHours, formatMinutes, formatPercent, formatPercentRange, formatRuns, parseDecimalPtBR } from "./format";

describe("formatPercentRange e formatRuns", () => {
  it.each([
    [0.69, 0.93, "69 a 93%"],
    [0.69, 0.69, "69%"],
    [0, 0.18, "0 a 18%"],
    [0.694, 0.696, "69 a 70%"],
  ])("faixa %d a %d → %s", (lo, hi, out) => expect(formatPercentRange(lo, hi)).toBe(out));

  it.each([
    [1, "1"],
    [21.6667, "21,7"],
    [9.96, "10"],
    [2100, "2.100"],
  ])("execuções %d → %s", (n, out) => expect(formatRuns(n)).toBe(out));
});

describe("parseDecimalPtBR", () => {
  it.each([
    ["1.234,56", 1234.56],
    ["1234,56", 1234.56],
    ["12,5", 12.5],
    ["1.234", 1234],
    ["12.5", 12.5],
    ["40", 40],
    ["R$ 3.500", 3500],
    ["  7 ", 7],
  ])("%s → %d", (input, out) => expect(parseDecimalPtBR(input)).toBe(out));

  it.each(["", "   ", "abc", "1,2,3", "1..2", "12,", ",5", "1e9", "--3", "R$"])("rejeita %j", (input) =>
    expect(parseDecimalPtBR(input)).toBeNull(),
  );
});

describe("formatação", () => {
  it("BRL sem casas e sem NBSP", () => {
    expect(formatBRL(1008)).toBe("R$ 1.008");
    expect(formatBRL(12096.4)).toBe("R$ 12.096");
  });
  it("horas: 1 casa abaixo de 10, inteiro acima", () => {
    expect(formatHours(8.65)).toMatch(/^8,[67]$/);
    expect(formatHours(25.2)).toBe("25");
  });
  it("dias", () => {
    expect(formatDays(3.15)).toMatch(/^3,[12]$/);
    expect(formatDays(12.4)).toBe("12");
  });
  it("minutos: até uma casa abaixo de uma hora, horas e minutos acima", () => {
    expect(formatMinutes(8)).toBe("8 min");
    expect(formatMinutes(1.5)).toBe("1,5 min");
    expect(formatMinutes(1.99)).toBe("2 min");
    expect(formatMinutes(0.04)).toBe("0 min");
    expect(formatMinutes(59.7)).toBe("59,7 min");
    expect(formatMinutes(60)).toBe("1 h");
    expect(formatMinutes(90)).toBe("1 h 30 min");
    expect(formatMinutes(119.6)).toBe("2 h");
    expect(formatMinutes(Number.NaN)).toBe("");
  });
  it("percentual inteiro, sem NBSP", () => {
    expect(formatPercent(0.801)).toBe("80%");
    expect(formatPercent(1)).toBe("100%");
    expect(formatPercent(0)).toBe("0%");
  });
});

import { formatBRLRange, formatBRLShort, formatCountRange } from "./format";

describe("números de manchete", () => {
  it.each([
    [847, "R$ 850"],
    [8_460, "R$ 8,5 mil"],
    [21_400, "R$ 21 mil"],
    [1_240_000, "R$ 1,2 milhão"],
    [3_000_000, "R$ 3 milhões"],
    [-5, "R$ 0"],
  ])("%d → %s", (n, s) => expect(formatBRLShort(n)).toBe(s));
  it("faixa e ponta repetida", () => {
    expect(formatBRLRange(21_000, 31_000)).toBe("R$ 21 mil a R$ 31 mil");
    expect(formatBRLRange(21_100, 20_900)).toBe("R$ 21 mil");
  });
  it("salários: arredonda para baixo, singular abaixo de 2", () => {
    expect(formatCountRange(7.8, 10.2, "salário", "salários")).toBe("7 a 10 salários");
    expect(formatCountRange(0.46, 0.89, "salário", "salários")).toBe("0,4 a 0,8 salário");
    expect(formatCountRange(1.5, 2.4, "salário", "salários")).toBe("1,5 a 2 salários");
  });
});
