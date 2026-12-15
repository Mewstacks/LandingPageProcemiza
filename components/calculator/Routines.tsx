"use client";

import { useId, useState } from "react";
import { DEFAULT_ROUTINE, FREQUENCIES, MINUTE_STOPS, frequencyIndex, frequencyText, spokenMinutes } from "@/lib/draft";
import { KINDS, evidenceOf } from "@/lib/evidence";
import { formatMinutes } from "@/lib/format";
import { LIMITS, type Routine } from "@/lib/plan";
import { Bar } from "./Bar";
import { Choice } from "./Choice";

const KIND_OPTIONS = KINDS.map((k) => ({ value: k.id, label: k.chip }));

const summary = (r: Routine) => `${evidenceOf(r.kind)?.chip ?? ""} · ${formatMinutes(r.minutes)} · ${frequencyText(r)}`;

type Props = { routines: Routine[]; onChange: (routines: Routine[]) => void };

/**
 * Até 5 rotinas. A aberta mostra a tarefa e as duas barras; as outras viram uma linha (toque abre).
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
        const freqIndex = frequencyIndex(r);
        const many = routines.length > 1;
        return (
          <div key={index} className="routine" role="group" aria-label={many ? `Rotina ${index + 1}` : undefined}>
            <div className="task">
              <Choice name={`${uid}-tipo-${index}`} legend={many ? `Tarefa ${index + 1}` : "Tarefa"} options={KIND_OPTIONS} value={r.kind} onChange={(kind) => patch(index, { kind })} />
            </div>
            <Bar
              id={`${uid}-min-${index}`}
              label="Tempo de cada vez"
              steps={MINUTE_STOPS.length}
              index={minuteIndex}
              shown={formatMinutes(r.minutes)}
              spoken={spokenMinutes(r.minutes)}
              onIndex={(i) => patch(index, { minutes: MINUTE_STOPS[i] })}
            />
            <Bar
              id={`${uid}-freq-${index}`}
              label="Frequência"
              steps={FREQUENCIES.length}
              index={freqIndex}
              shown={frequencyText(r)}
              spoken={frequencyText(r)}
              onIndex={(i) => patch(index, { ...FREQUENCIES[i] })}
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
