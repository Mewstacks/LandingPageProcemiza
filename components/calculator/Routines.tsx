"use client";

import { useId, useState } from "react";
import { DEFAULT_ROUTINE, MINUTE_STOPS, VOLUME_STOPS, routineOf, snap, spokenMinutes, volumeText } from "@/lib/draft";
import { KINDS, evidenceOf } from "@/lib/evidence";
import { formatMinutes } from "@/lib/format";
import { LIMITS, type Routine } from "@/lib/plan";
import { Bar } from "./Bar";
import { Choice } from "./Choice";

const KIND_OPTIONS = KINDS.map((k) => ({ value: k.id, label: k.chip }));

const unitOf = (r: Routine) => evidenceOf(r.kind)?.unit ?? { one: "item", many: "itens" };

const summary = (r: Routine) => `${evidenceOf(r.kind)?.chip ?? ""} · ${volumeText(r.runs, unitOf(r))} · ${formatMinutes(r.minutes)} cada`;

type Props = { routines: Routine[]; onChange: (routines: Routine[]) => void };

/**
 * Até 5 rotinas. A aberta mostra a tarefa, quantos itens por mês e quanto tempo cada um leva; as outras viram uma linha (toque abre).
 * A primeira já vem preenchida, então quem tem uma rotina só nunca toca em "Somar rotina".
 */
export function Routines({ routines, onChange }: Props) {
  const uid = useId();
  const [open, setOpen] = useState(0);
  const active = Math.min(open, routines.length - 1);

  const patch = (index: number, p: Partial<Routine>) => onChange(routines.map((r, i) => (i === index ? { ...r, ...p } : r)));

  return (
    <div className="routines">
      {routines.map((r, index) => {
        if (index !== active) {
          return (
            <button key={index} type="button" className="routine-row" onClick={() => setOpen(index)}>
              <span className="routine-text">{summary(r)}</span>
              <span className="routine-edit">Editar</span>
            </button>
          );
        }
        const minuteIndex = Math.max(0, MINUTE_STOPS.indexOf(r.minutes as (typeof MINUTE_STOPS)[number]));
        const volumeIndex = Math.max(0, VOLUME_STOPS.indexOf((snap(VOLUME_STOPS, r.runs) ?? VOLUME_STOPS[0]) as (typeof VOLUME_STOPS)[number]));
        const unit = unitOf(r);
        const many = routines.length > 1;
        return (
          <div key={index} className="routine" role="group" aria-label={many ? `Rotina ${index + 1}` : undefined}>
            <div className="task">
              <Choice name={`${uid}-tipo-${index}`} legend={many ? `Tarefa ${index + 1}` : "Tarefa"} options={KIND_OPTIONS} value={r.kind} onChange={(kind) => patch(index, routineOf(kind))} />
            </div>
            <Bar
              id={`${uid}-vol-${index}`}
              label="Quantos por mês"
              steps={VOLUME_STOPS.length}
              index={volumeIndex}
              shown={volumeText(r.runs, unit)}
              spoken={`${volumeText(r.runs, unit)} por mês`}
              scale={[volumeText(VOLUME_STOPS[0], unit), volumeText(VOLUME_STOPS[VOLUME_STOPS.length - 1], unit)]}
              onIndex={(i) => patch(index, { runs: VOLUME_STOPS[i], period: "mes" })}
            />
            <Bar
              id={`${uid}-min-${index}`}
              label={`Tempo por ${unit.one}`}
              steps={MINUTE_STOPS.length}
              index={minuteIndex}
              shown={formatMinutes(r.minutes)}
              spoken={spokenMinutes(r.minutes)}
              scale={[formatMinutes(MINUTE_STOPS[0]), formatMinutes(MINUTE_STOPS[MINUTE_STOPS.length - 1])]}
              onIndex={(i) => patch(index, { minutes: MINUTE_STOPS[i] })}
            />
            {many ? (
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  onChange(routines.filter((_, i) => i !== index));
                  setOpen(0);
                }}
              >
                Tirar rotina {index + 1}
              </button>
            ) : null}
          </div>
        );
      })}
      {routines.length < LIMITS.MAX_ROUTINES ? (
        <button
          type="button"
          className="text-btn routine-add"
          onClick={() => {
            onChange([...routines, { ...DEFAULT_ROUTINE }]);
            setOpen(routines.length);
          }}
        >
          Somar outra rotina
        </button>
      ) : null}
    </div>
  );
}
