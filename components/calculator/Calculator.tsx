"use client";

import "./calculator.css";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";
import { hoursBucket, track } from "@/lib/analytics";
import { BENEFIT_STOPS, MONTHLY_STOPS, SALARY_STOPS, snap } from "@/lib/draft";
import { formatBRL } from "@/lib/format";
import { yearOf } from "@/lib/year";
import { Bar } from "./Bar";
import { Choice } from "./Choice";
import { Result, daysText } from "./Result";
import { ResultDialog } from "./ResultDialog";
import { Routines } from "./Routines";
import { useDraft } from "./useDraft";
import { useInView } from "./useSeen";

const MODE_OPTIONS = [
  { value: "bruto" as const, label: "Salário" },
  { value: "custo" as const, label: "Custo total" },
];
const REGIME_OPTIONS = [
  { value: "simples" as const, label: "Simples" },
  { value: "presumido" as const, label: "Presumido ou real" },
];
const BENEFIT_OPTIONS = BENEFIT_STOPS.map((b) => ({ value: b as number, label: b === 0 ? "Sem" : formatBRL(b) }));

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/**
 * Uma tela só: tarefa, tempo, frequência e salário à esquerda (papel), o ganho vivo à direita
 * (tinta). Nasce preenchida, então o número já está lá antes do primeiro toque. No celular os dois
 * empilham e uma faixa fixa no rodapé mostra o número enquanto os controles estão na tela.
 * A conta vive em lib/plan.ts; o servidor recalcula tudo antes de mandar o relatório.
 */
export function Calculator() {
  const uid = useId();
  const { draft, plan, outcome, moved, update } = useDraft();
  const [dialog, setDialog] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const change: typeof update = (patch) => {
    setSentTo(null);
    update(patch);
  };

  const ok = outcome.status === "ok";
  const year = useMemo(
    () => yearOf(ok ? { hoursBefore: outcome.hoursBefore, hoursBack: outcome.ceiling.hours } : { hoursBefore: 0, hoursBack: 0 }),
    [ok, outcome],
  );
  const money = ok ? formatBRL(outcome.ceiling.brlYear) : "";
  const days = ok ? daysText(year, outcome.ceiling.hours * 12) : "";
  const spoken = useDebounced(moved && ok ? `Ganho até ${money} por ano, ${days} de trabalho.` : "", 700);

  // medição: uma vez, no primeiro ajuste; só faixa de horas e quantidade de rotinas
  const counted = useRef(false);
  useEffect(() => {
    if (!moved || !ok || counted.current) return;
    counted.current = true;
    track("number_revealed", { hours_bucket: hoursBucket(outcome.prudent.hours), routines: plan.routines.length });
  }, [moved, ok, outcome, plan.routines.length]);

  const inputs = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const inputsSeen = useInView(inputs, 0);
  const figureSeen = useInView(figure, 0.6);
  const dock = ok && inputsSeen && !figureSeen;

  const salary = draft.mode === "bruto";
  const stops = salary ? SALARY_STOPS : MONTHLY_STOPS;
  const amount = salary ? draft.salary : draft.monthly;
  const amountIndex = Math.max(0, (stops as readonly number[]).indexOf(snap(stops, amount) ?? stops[0]));

  return (
    <div className="calc">
      <div className="calc-in" ref={inputs}>
        <Routines routines={draft.routines} onChange={(routines) => change({ routines })} />

        <div className="who">
          <Bar
            id={`${uid}-salario`}
            label={salary ? "Salário de quem faz" : "Custo por mês de quem faz"}
            steps={stops.length}
            index={amountIndex}
            shown={formatBRL(amount)}
            spoken={`${formatBRL(amount)} por mês`}
            onIndex={(i) => change(salary ? { salary: stops[i] } : { monthly: stops[i] })}
          />
          <details className="more">
            <summary>Detalhes do salário</summary>
            <div className="more-body">
              <Choice name={`${uid}-modo`} legend="Valor" options={MODE_OPTIONS} value={draft.mode} onChange={(mode) => change({ mode })} />
              {salary ? (
                <>
                  <Choice name={`${uid}-regime`} legend="Regime" options={REGIME_OPTIONS} value={draft.regime} onChange={(regime) => change({ regime })} />
                  <Choice name={`${uid}-benef`} legend="Benefícios por mês" options={BENEFIT_OPTIONS} value={draft.benefits} onChange={(benefits) => change({ benefits })} />
                </>
              ) : null}
            </div>
          </details>
        </div>
      </div>

      <Result
        outcome={outcome}
        year={year}
        sentTo={sentTo}
        spoken={spoken}
        whatsappUrl={site.contactUrl}
        onReport={() => setDialog(true)}
        figureRef={figure}
      />

      <button
        type="button"
        className="dock theme-dark"
        data-on={dock || undefined}
        tabIndex={dock ? 0 : -1}
        aria-hidden={!dock}
        onClick={() => figure.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
      >
        <span className="dock-money">{money}</span>
        <span className="dock-sub">por ano · {days}</span>
        <span className="dock-go">Ver</span>
      </button>

      <ResultDialog
        open={dialog}
        plan={plan}
        onClose={() => setDialog(false)}
        onSent={(email) => {
          setDialog(false);
          setSentTo(email);
        }}
      />
    </div>
  );
}
