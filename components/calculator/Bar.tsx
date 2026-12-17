"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";

type Props = {
  id: string;
  label: string;
  /** Quantos degraus a barra tem; o valor é o índice do degrau. */
  steps: number;
  index: number;
  /** O valor como aparece na tela ("30 min"). */
  shown: string;
  /** O valor como o leitor de tela lê ("30 minutos"). */
  spoken: string;
  /** Menor e maior valor da régua, escritos embaixo da barra. */
  scale?: readonly [string, string];
  onIndex: (index: number) => void;
};

/** Quanto o dedo anda antes de decidir se é arrasto de lado (barra) ou de cima a baixo (página). */
const SLOP = 6;

/**
 * Barra grossa de arrastar por degraus. Tocar em qualquer ponto leva o valor até ali; arrastar de lado
 * acompanha o dedo; arrastar de cima a baixo rola a página (`touch-action: pan-y`) e não muda nada.
 * O range nativo do iPhone só anda pela bolinha (WebKit bug 266283), por isso o ponteiro é tratado
 * aqui. O `<input type="range">` nativo continua por baixo: Tab, setas, Home, End e leitor de tela.
 */
export function Bar({ id, label, steps, index, shown, spoken, scale, onIndex }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  const last = useRef(index);
  last.current = index;

  const max = Math.max(1, steps - 1);
  const share = index / max;

  const at = (clientX: number) => {
    const el = track.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (document.activeElement !== input.current) input.current?.focus({ preventScroll: true });
    const next = Math.round(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * max);
    if (next === last.current) return;
    last.current = next;
    onIndex(next);
    if (gesture.current?.dragging && typeof navigator.vibrate === "function") navigator.vibrate(3);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (e.pointerType === "mouse") {
      gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: true };
      e.currentTarget.setPointerCapture(e.pointerId);
      at(e.clientX);
      return;
    }
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (!g.dragging) {
      const dx = Math.abs(e.clientX - g.x);
      const dy = Math.abs(e.clientY - g.y);
      if (dx < SLOP || dx < dy) return;
      g.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    at(e.clientX);
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    // toque sem arrastar: o valor vai até onde tocou
    if (!g.dragging && Math.hypot(e.clientX - g.x, e.clientY - g.y) < SLOP * 2) at(e.clientX);
    gesture.current = null;
  };

  return (
    <div className="bar-field">
      <div className="field-head">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        <span className="field-value" aria-hidden="true">
          {shown}
        </span>
      </div>
      <div
        ref={track}
        className="bar"
        style={{ "--p": share, "--steps": max } as CSSProperties}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => (gesture.current = null)}
      >
        <input
          ref={input}
          id={id}
          className="bar-input"
          type="range"
          min={0}
          max={max}
          step={1}
          value={index}
          aria-valuetext={spoken}
          onChange={(e) => onIndex(Number(e.target.value))}
        />
        <span className="bar-ticks" aria-hidden="true" />
        <span className="bar-fill" aria-hidden="true" />
      </div>
      {scale ? (
        <div className="bar-scale" aria-hidden="true">
          <span>{scale[0]}</span>
          <span>{scale[1]}</span>
        </div>
      ) : null}
    </div>
  );
}
