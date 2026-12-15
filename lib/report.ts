import { COST, multiplier, productiveHoursYear } from "./cost";
import { evidenceOf, SOURCES, type Source } from "./evidence";
import { formatBRL, formatBRL2, formatCountRange, formatFixed, formatHours, formatMinutes, formatPercent } from "./format";
import { ERROR_RATE, RISK } from "./plan";
import { evaluate, type Outcome, type Plan } from "./plan";
import { encodePlan } from "./share";

/**
 * O relatório como dados já formatados. Uma função pura alimenta o e-mail, o PDF e a página:
 * os três mostram sempre os mesmos números. Texto honesto: faixa, não promessa.
 */
export type Lead = { email: string; company: string; wantsContact: boolean; whatsapp?: string };

export type ReportRow = { label: string; time: string; freq: string; hoursNow: string; hoursBack: string; brlYear: string };

export type ReportModel = {
  id: string;
  dateLabel: string;
  subject: string;
  preheader: string;
  /** Toda faixa vai da ponta baixa (caso medido, −20%) à alta (potencial técnico, −10%). */
  headline: { ceiling: string; salaries: string; hoursBack: string; people: string; share: string; threeYears: string; error: string };
  /** Só para a equipe e o CRMew: nunca vai ao relatório do lead. */
  internal: { prudent: string };
  rows: ReportRow[];
  totals: { hoursNow: string; hoursBack: string; brlYear: string };
  how: string[];
  invest: { m12: string; m24: string };
  sensitivity: string;
  outside: string[];
  sources: readonly Source[];
  limits: string;
  reportUrl: string;
  whatsappText: string;
  vigencia: string;
};

const PERIOD = { dia: "por dia", semana: "por semana", mes: "por mês" } as const;

/** "R$ 21.400 a R$ 31.200": no relatório o número vai inteiro, a tela é que arredonda. */
const brlRange = (a: number, b: number) => (Math.round(a) === Math.round(b) ? formatBRL(b) : `${formatBRL(a)} a ${formatBRL(b)}`);
const hoursRange = (a: number, b: number) => `${formatHours(a)} a ${formatHours(b)} h`;

const OUTSIDE = [
  "Erro que passa adiante sem ser visto (multa, nota recusada, cliente cobrado errado)",
  "Prazo: fechamento, resposta ao cliente, conferência",
  "Crescer o volume sem contratar na mesma proporção",
  "Custo de implantar e de manter a automação (entra na conversa, não nesta conta)",
];

const LIMITS_TEXT =
  "Faixa, não promessa: a ponta baixa usa o que já foi medido em empresas, a alta o potencial técnico que a pesquisa descreve como máximo. Não há estudo com PMEs brasileiras. As horas devolvidas só viram dinheiro se forem reaproveitadas.";

function fnv(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function reportId(plan: Plan, email: string, now: Date): string {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const tag = fnv(`${encodePlan(plan)}|${email.toLowerCase()}|${day}`).toString(36).toUpperCase().padStart(4, "0").slice(-4);
  return `PRC-${day}-${tag}`;
}

export function buildReport(plan: Plan, lead: Lead, now: Date, origin: string, whatsappBase: string): ReportModel | null {
  const out = evaluate(plan);
  if (out.status !== "ok") return null;
  return model(plan, out, lead, now, origin, whatsappBase);
}

function model(plan: Plan, o: Outcome, lead: Lead, now: Date, origin: string, whatsappBase: string): ReportModel {
  const id = reportId(plan, lead.email, now);
  const ceiling = brlRange(o.prudent.brlYear, o.ceiling.brlYear);
  const prudent = formatBRL(o.prudent.brlYear);
  const salaryWord = plan.pay.mode === "bruto" ? (["salário", "salários"] as const) : (["mês de custo", "meses de custo"] as const);

  const rows: ReportRow[] = o.lines.map((l) => ({
    label: evidenceOf(l.routine.kind)?.label ?? "",
    time: formatMinutes(l.routine.minutes),
    freq: `${l.routine.runs} ${PERIOD[l.routine.period]}`,
    hoursNow: `${formatHours(l.hoursBefore)} h`,
    hoursBack: hoursRange(l.prudent.hours, l.ceiling.hours),
    brlYear: brlRange(l.prudent.brlYear, l.ceiling.brlYear),
  }));

  const how: string[] = [];
  if (plan.pay.mode === "bruto") {
    const regime = plan.pay.regime === "simples" ? "Simples Nacional" : "Lucro presumido ou real";
    how.push(
      `Salário bruto de ${formatBRL(plan.pay.salary)} em ${regime}: a empresa paga ${formatFixed(multiplier(plan.pay.regime), 2)}× o bruto por mês (13º, férias com 1/3, FGTS de 8%, encargos patronais do regime e multa do FGTS provisionada)${plan.pay.benefits > 0 ? `, mais ${formatBRL(plan.pay.benefits)} por mês de benefícios informados` : ""}.`,
    );
  } else {
    how.push(`Custo total informado de ${formatBRL(plan.pay.monthly)} por mês, usado como está.`);
  }
  how.push(
    `Custo anual ÷ ${formatHours(productiveHoursYear())} horas realmente trabalhadas por ano (jornada de ${COST.HORAS_SEMANA} h, 30 dias de férias, ${COST.FERIADOS_UTEIS} feriados úteis) = ${formatBRL2(o.hourly)} por hora.`,
  );
  const kinds = [...new Set(plan.routines.map((r) => r.kind))].map(evidenceOf).filter((e) => e !== undefined);
  how.push(
    `Parte do tempo que volta, por tipo de trabalho (medido a potencial técnico): ${kinds.map((k) => `${k.short} ${formatPercent(k.prudent)} a ${formatPercent(k.ceiling)}`).join(", ")}. Corte de risco de ${formatPercent(1 - RISK.low)} na ponta baixa e ${formatPercent(1 - RISK.high)} na alta, como no método Forrester TEI.`,
    `Retrabalho: ${formatPercent(ERROR_RATE.low)} a ${formatPercent(ERROR_RATE.high)} dos itens refeitos por erro de digitação (Panko, 14 estudos, 1% a 5%), contado como fazer o item de novo.`,
  );

  const text = `Olá! Pedi o relatório ${id} no site: ${ceiling} por ano devolvidos. Quero conversar sobre automatizar essas rotinas.`;

  return {
    id,
    dateLabel: new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" }).format(now),
    subject: `Seu relatório: ${ceiling} por ano devolvidos`,
    preheader: "Conta por rotina, premissas e fontes. PDF em anexo.",
    headline: {
      ceiling,
      salaries: `o mesmo que ${formatCountRange(o.salaries.low, o.salaries.high, salaryWord[0], salaryWord[1])} de quem faz`,
      hoursBack: `${hoursRange(o.prudent.hours, o.ceiling.hours)} por mês`,
      people: `${formatFixed(o.prudent.fte, 1)} a ${formatFixed(o.ceiling.fte, 1)} pessoa${o.ceiling.fte >= 1.05 ? "s" : ""} em tempo integral`,
      share: `${formatPercent(o.prudent.share)} a ${formatPercent(o.ceiling.share)} do tempo de hoje`,
      threeYears: brlRange(o.threeYears.prudent, o.threeYears.ceiling),
      error: `${brlRange(o.prudent.errorBrlYear, o.ceiling.errorBrlYear)} por ano em retrabalho por erro`,
    },
    internal: { prudent },
    rows,
    totals: {
      hoursNow: `${formatHours(o.hoursBefore)} h`,
      hoursBack: hoursRange(o.prudent.hours, o.ceiling.hours),
      brlYear: brlRange(o.prudent.brlYear, o.ceiling.brlYear),
    },
    how,
    invest: { m12: formatBRL(o.invest.m12), m24: formatBRL(o.invest.m24) },
    sensitivity: `Se o tempo informado estiver 25% alto, a faixa cai para ${brlRange(o.prudent.brlYear * 0.75, o.ceiling.brlYear * 0.75)} por ano.`,
    outside: OUTSIDE,
    sources: SOURCES,
    limits: LIMITS_TEXT,
    reportUrl: `${origin}/relatorio#${encodePlan(plan)}`,
    whatsappText: `${whatsappBase}?text=${encodeURIComponent(text)}`,
    vigencia: COST.VIGENCIA,
  };
}
