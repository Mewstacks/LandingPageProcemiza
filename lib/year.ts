import { COST, productiveHoursYear } from "./cost";

/**
 * O ano de trabalho de uma pessoa em dias, para o quadro da calculadora: um quadrado por dia útil.
 * Dia = jornada semanal ÷ dias da semana (44 h ÷ 5 = 8,8 h). Ano útil = horas produtivas do ano
 * (semanas menos férias e feriados, `lib/cost.ts`) ÷ 8,8 h = 230 dias.
 */
export const HOURS_PER_DAY = COST.HORAS_SEMANA / COST.DIAS_SEMANA;
export const WORKDAYS_YEAR = Math.round(productiveHoursYear() / HOURS_PER_DAY);

export type Year = {
  /** Dias por ano que a rotina consome hoje. */
  daysBefore: number;
  /** Dias por ano que voltam. */
  daysBack: number;
  /** Quadrados pintados como devolvidos e como ainda manuais (somam no máximo o ano). */
  cellsBack: number;
  cellsKept: number;
  /** A rotina passa de um ano de uma pessoa. */
  full: boolean;
  /** Pessoas em tempo integral que o devolvido equivale. */
  people: number;
};

export function yearOf({ hoursBefore, hoursBack }: { hoursBefore: number; hoursBack: number }): Year {
  const daysBefore = (hoursBefore * 12) / HOURS_PER_DAY;
  const daysBack = (Math.min(hoursBack, hoursBefore) * 12) / HOURS_PER_DAY;
  const cellsBefore = Math.min(WORKDAYS_YEAR, Math.round(daysBefore));
  const cellsBack = Math.min(cellsBefore, Math.round(daysBack));
  return {
    daysBefore,
    daysBack,
    cellsBack,
    cellsKept: cellsBefore - cellsBack,
    full: daysBefore > WORKDAYS_YEAR,
    people: daysBack / WORKDAYS_YEAR,
  };
}
