import type { CSSProperties, Ref } from "react";
import { formatBRLRange, formatBRLShort, formatCountRange, formatHours } from "@/lib/format";
import type { Invalid, Outcome } from "@/lib/plan";
import { Odometer } from "./Odometer";

type Props = {
  outcome: Outcome | Invalid;
  /** "bruto": divide pelo salário; "custo": pelo custo mensal digitado. */
  mode: "bruto" | "custo";
  /** E-mail para onde o relatório foi, quando foi. */
  sentTo: string | null;
  spoken: string;
  whatsappUrl: string;
  onReport: () => void;
  figureRef?: Ref<HTMLDivElement>;
};

/** Mais que isso de salários não cabe em blocos legíveis: o número diz o resto. */
const MAX_BLOCKS = 12;

/**
 * Um bloco por salário de quem faz: laranja cheio até a faixa prudente, tom escuro até o teto.
 * É o próprio número desenhado (1,7 a 3 = um cheio, sete décimos do segundo, até o terceiro).
 */
function SalaryBlocks({ low, high }: { low: number; high: number }) {
  const count = Math.max(1, Math.min(MAX_BLOCKS, Math.ceil(high)));
  const part = (v: number, i: number) => Math.min(1, Math.max(0, v - i));
  return (
    <div className="out-blocks" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="out-block" style={{ "--low": part(low, i), "--high": part(high, i) } as CSSProperties}>
          <i className="out-block-high" />
          <i className="out-block-low" />
        </span>
      ))}
      {high > MAX_BLOCKS ? <span className="out-blocks-more">+</span> : null}
    </div>
  );
}

/** O que só o relatório traz: a tela mostra que existe, o e-mail mostra o valor. */
const IN_REPORT = ["Conta de cada rotina", "Teto de investimento", "Premissas e fontes"];

/** "R$ 21 mil a R$ 31 mil"; também usado pela faixa fixa do celular. */
export function rangeText(outcome: Outcome): string {
  return formatBRLRange(outcome.prudent.brlYear, outcome.ceiling.brlYear);
}

/** "7 a 10 salários dessa pessoa". */
export function salariesText(outcome: Outcome, mode: "bruto" | "custo"): string {
  const [one, many] = mode === "bruto" ? ["salário", "salários"] : ["mês de custo", "meses de custo"];
  return `${formatCountRange(outcome.salaries.low, outcome.salaries.high, one, many)} dessa pessoa`;
}

/**
 * O painel de tinta: a faixa por ano em dígitos que rolam, a mesma faixa em salários de quem faz, e
 * duas linhas de onde vem (tempo hoje, retrabalho por erro). Os dígitos são desenho (`aria-hidden`):
 * quem fala é `spoken`, numa região educada.
 */
export function Result({ outcome, mode, sentTo, spoken, whatsappUrl, onReport, figureRef }: Props) {
  if (outcome.status !== "ok") return null;

  const text = rangeText(outcome);
  const low = formatBRLShort(outcome.prudent.brlYear);
  const high = formatBRLShort(outcome.ceiling.brlYear);
  const same = low === high;
  const chars = Math.max(low.length, high.length + 2);
  return (
    <section className="out theme-dark" aria-label="Resultado" data-ui>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{spoken}</p>

      <div className="out-figure" ref={figureRef}>
        <p className="out-label">Ganho por ano</p>
        <div className="out-big-wrap" style={{ "--chars": chars } as CSSProperties} aria-hidden="true">
          <p className="out-big">
            {same ? null : (
              <span className="out-big-line">
                <Odometer text={low} />
              </span>
            )}
            <span className="out-big-line">
              {same ? null : <span className="out-big-a">a </span>}
              <Odometer text={high} />
            </span>
          </p>
        </div>
        <p className="sr-only">{`${text} por ano`}</p>
      </div>

      <div className="out-salaries">
        <p className="out-salaries-text">
          o mesmo que <b>{salariesText(outcome, mode)}</b>
        </p>
        <SalaryBlocks low={outcome.salaries.low} high={outcome.salaries.high} />
      </div>

      <dl className="out-facts">
        <div>
          <dt>Tempo hoje</dt>
          <dd>
            <b>{formatHours(outcome.hoursBefore)} h</b> por mês
          </dd>
        </div>
        <div>
          <dt>Retrabalho por erro</dt>
          <dd>
            <b>{formatBRLRange(outcome.prudent.errorBrlYear, outcome.ceiling.errorBrlYear)}</b> por ano
          </dd>
        </div>
      </dl>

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
    </section>
  );
}
