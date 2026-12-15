import type { CSSProperties, Ref } from "react";
import { formatBRL, formatBRL2, formatDays, formatFixed, formatHours, formatPercent } from "@/lib/format";
import type { Invalid, Outcome } from "@/lib/plan";
import type { Year } from "@/lib/year";
import { Odometer } from "./Odometer";
import { YearGrid } from "./YearGrid";

type Props = {
  outcome: Outcome | Invalid;
  year: Year;
  /** E-mail para onde o relatório foi, quando foi. */
  sentTo: string | null;
  spoken: string;
  whatsappUrl: string;
  onReport: () => void;
  figureRef?: Ref<HTMLDivElement>;
};

const SOURCES = "MIT SMR 2016 · LSE 2015 · MGI 2023";

/** O que só o relatório traz: a tela mostra que existe, o e-mail mostra o valor. */
const IN_REPORT = ["Conta de cada rotina", "Teto de investimento", "Premissas e fontes"];

/** "13 dias", "2,5 dias" ou, abaixo de um dia, "6 horas". */
export function daysText(year: Year, hoursYear: number): string {
  if (year.daysBack >= 1) return `${formatDays(year.daysBack >= 10 ? Math.round(year.daysBack) : year.daysBack)} ${year.daysBack < 2 ? "dia" : "dias"}`;
  const h = Math.max(1, Math.round(hoursYear));
  return `${h} ${h === 1 ? "hora" : "horas"}`;
}

/**
 * O painel de tinta: o teto por ano em dígitos que rolam, o ano útil em quadrados, a conta numa
 * linha e o que só o relatório completo traz. Os dígitos e o quadro são desenho (`aria-hidden`):
 * quem fala é `spoken`, numa região educada.
 */
export function Result({ outcome, year, sentTo, spoken, whatsappUrl, onReport, figureRef }: Props) {
  if (outcome.status !== "ok") return null;

  const text = formatBRL(outcome.ceiling.brlYear);
  const days = daysText(year, outcome.ceiling.hours * 12);
  return (
    <section className="out theme-dark" aria-label="Resultado" data-ui>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{spoken}</p>

      <div className="out-figure" ref={figureRef}>
        <p className="out-label">Ganho por ano, até</p>
        <div className="out-big-wrap" style={{ "--chars": text.length } as CSSProperties} aria-hidden="true">
          <p className="out-big"><Odometer text={text} /></p>
        </div>
        <p className="sr-only">{`${text} por ano`}</p>
      </div>

      <div className="out-year">
        <p className="out-days">
          <b>{days}</b>{" "}
          {year.full
            ? `de trabalho voltam por ano: ${formatFixed(year.people)} ${year.people < 2 ? "pessoa" : "pessoas"} em tempo integral`
            : "de trabalho voltam por ano"}
        </p>
        <YearGrid year={year} />
        {year.cellsKept > 0 ? (
          <p className="out-key" aria-hidden="true">
            <span>voltam</span>
            <span data-s="kept">ficam manuais</span>
          </p>
        ) : null}
      </div>

      <p className="out-math">
        {formatHours(outcome.hoursBefore)} h por mês × {formatBRL2(outcome.hourly)} a hora × {formatPercent(outcome.ceiling.share)} × 12 meses
      </p>

      <div className="out-report">
        {sentTo ? (
          <p className="out-sent" role="status">Relatório enviado para {sentTo}</p>
        ) : (
          <ul className="out-list" aria-label="No relatório completo">
            {IN_REPORT.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="out-actions">
          {sentTo ? null : (
            <button type="button" className="btn btn-primary out-action" onClick={onReport}>
              Receber relatório completo
            </button>
          )}
          <a className={`btn ${sentTo ? "btn-primary" : "btn-ghost"} out-action`} href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </div>

      <p className="out-sources">{SOURCES}</p>
    </section>
  );
}
