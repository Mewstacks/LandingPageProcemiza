import type { CSSProperties } from "react";
import { WORKDAYS_YEAR, type Year } from "@/lib/year";

const CELLS = Array.from({ length: WORKDAYS_YEAR }, (_, i) => i);

/**
 * O ano útil de uma pessoa, um quadrado por dia, lido como texto: da esquerda para a direita, de
 * cima para baixo (10 linhas de 23 dias).
 * Laranja: dia que volta. Contorno: dia que a rotina ainda come. Apagado: o resto do ano.
 * Só desenho: quem diz o número é a legenda ao lado.
 */
export function YearGrid({ year }: { year: Year }) {
  const back = year.cellsBack;
  const kept = back + year.cellsKept;
  return (
    <div className="year" aria-hidden="true">
      {CELLS.map((i) => (
        <span
          key={i}
          className="year-day"
          data-s={i < back ? "back" : i < kept ? "kept" : undefined}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </div>
  );
}
