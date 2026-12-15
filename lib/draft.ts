import { COST, type Pay, type Regime } from "./cost";
import { evidenceOf, type Kind } from "./evidence";
import { LIMITS, type Plan, type Routine } from "./plan";

/**
 * O que a pessoa está montando na tela: rotinas escolhidas em degraus (toque e slider, sem texto livre
 * além do salário) e quem as faz. Guardado no `sessionStorage`; tudo que volta de lá é validado.
 */

/** 1 min a 8 h. Degraus apertados no que a rotina costuma ser (minutos) e largos nas horas. */
export const MINUTE_STOPS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480] as const;
/** Benefícios por mês (VT, VR, plano), em reais. */
export const BENEFIT_STOPS = [0, 500, 1000, 1500] as const;
/**
 * Salário bruto por mês, em reais: degraus de 500 até 5 mil, depois mais largos. Começa em R$ 2.500,
 * o degrau mais perto da média de admissão de 2025 no Novo CAGED (R$ 2.294,62).
 */
export const SALARY_STOPS = [1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 10000, 12000, 15000, 20000, 25000, 30000] as const;
/** Custo total por mês (salário, encargos e benefícios), em reais. */
export const MONTHLY_STOPS = [2500, 3000, 4000, 5000, 6000, 7000, 8000, 10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000] as const;

/** Itens por mês, de 5 a 5.000, em degraus que crescem: a barra anda em escala de volume real. */
export const VOLUME_STOPS = [5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 5000] as const;

/** "300 notas", "1 nota". */
export function volumeText(volume: number, unit: { one: string; many: string }): string {
  return `${volume.toLocaleString("pt-BR")} ${volume === 1 ? unit.one : unit.many}`;
}

/** Rotina nova de um tipo: volume e minutos de partida do próprio tipo, contados por mês. */
export function routineOf(kind: Kind): Routine {
  const ev = evidenceOf(kind);
  const start = ev?.start ?? { volume: 300, minutes: 5 };
  return { kind, minutes: start.minutes, runs: start.volume, period: "mes" };
}

export type Draft = {
  routines: Routine[];
  mode: "bruto" | "custo";
  salary: number;
  regime: Regime;
  benefits: number;
  monthly: number;
};

export const DEFAULT_ROUTINE: Routine = routineOf("conferir");

/** Nasce preenchida: a pessoa tem uma conta pronta antes de tocar em qualquer coisa. */
export const DEFAULT_DRAFT: Draft = { routines: [DEFAULT_ROUTINE], mode: "bruto", salary: 2500, regime: "simples", benefits: 0, monthly: 7000 };

export function toPlan(d: Draft): Plan {
  const pay: Pay = d.mode === "bruto" ? { mode: "bruto", salary: d.salary, regime: d.regime, benefits: d.benefits } : { mode: "custo", monthly: d.monthly };
  return { routines: d.routines, pay };
}

/** O degrau mais próximo (empate fica com o menor). Número que não é finito não tem degrau. */
export function snap(stops: readonly number[], n: unknown): number | null {
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  let best = stops[0];
  for (const stop of stops) {
    if (Math.abs(stop - n) < Math.abs(best - n)) best = stop;
  }
  return best;
}

export type Stored = { v: 7; draft: Draft };

const money = (n: unknown, max: number, fallback: number) => (typeof n === "number" && Number.isFinite(n) && n > 0 && n <= max ? Math.round(n) : fallback);

export function sanitize(raw: unknown): Draft | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { v, draft } = raw as { v?: unknown; draft?: unknown };
  if (v !== 7 || typeof draft !== "object" || draft === null) return null;
  const d = draft as Record<string, unknown>;
  if (!Array.isArray(d.routines) || d.routines.length < 1 || d.routines.length > LIMITS.MAX_ROUTINES) return null;

  const routines: Routine[] = [];
  for (const item of d.routines) {
    const r = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const kind = evidenceOf(r.kind as Kind)?.id;
    const minutes = snap(MINUTE_STOPS, r.minutes);
    const volume = r.period === "mes" ? snap(VOLUME_STOPS, r.runs) : null;
    if (!kind || minutes === null || volume === null || volume <= 0) return null;
    routines.push({ kind, minutes, runs: volume, period: "mes" });
  }

  return {
    routines,
    mode: d.mode === "custo" ? "custo" : "bruto",
    salary: money(d.salary, COST.MAX_SALARY, DEFAULT_DRAFT.salary),
    regime: d.regime === "presumido" ? "presumido" : "simples",
    benefits: BENEFIT_STOPS.find((b) => b === d.benefits) ?? 0,
    monthly: money(d.monthly, COST.MAX_MONTHLY_COST, DEFAULT_DRAFT.monthly),
  };
}

/** "30 minutos", "1 hora", "1 hora e 30 minutos": o valor do slider como o leitor de tela lê. */
export function spokenMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = min - h * 60;
  const hours = h === 0 ? "" : h === 1 ? "1 hora" : `${h} horas`;
  const minutes = m === 0 ? "" : m === 1 ? "1 minuto" : `${m} minutos`;
  return [hours, minutes].filter(Boolean).join(" e ");
}
