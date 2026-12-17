"use client";

import { useEffect, useRef } from "react";
import { desk } from "@/content/desk";
import { LOOP, loopProgress } from "./desk.timeline";

/**
 * A mesa que se arruma, como fundo do hero. O three.js é baixado logo depois da primeira pintura
 * (import dinâmico), então o texto e o LCP não esperam por ele. Até a cena ficar pronta, e sem WebGL
 * ou sem JavaScript, vale a composição parada do CSS: três papéis sobre a mesa.
 *
 * A cena roda sozinha, em laço pelo tempo (bagunça, arruma, pronto, volta), em qualquer tela, e pausa
 * fora da vista. O primeiro sinal de gente (mexer o mouse, tocar, rolar, teclar) pula a espera da
 * bagunça e a mesa começa a se arrumar na hora; a câmera gira de leve atrás do ponteiro, com mola.
 * Roda mesmo com movimento reduzido no sistema (decisão do dono, 17/12/2026).
 */
const WAKE = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;

export function DeskScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let handle: import("./desk.scene").DeskHandle | null = null;
    let cancelled = false;

    // o relógio do laço só anda com a cena na tela (fora dela, pausa onde estava)
    let visible = true;
    let clock = 0;
    let last = 0;
    let raf = 0;
    const tick = (now: number) => {
      raf = 0;
      if (!handle || !visible) return;
      if (last) clock += Math.min(0.1, (now - last) / 1000);
      last = now;
      handle.setProgress(loopProgress(clock));
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || !handle) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // primeiro sinal de gente: se ainda está na bagunça parada, começa a arrumar agora
    const wake = () => {
      if (clock < LOOP.messy) clock = LOOP.messy;
      WAKE.forEach((e) => window.removeEventListener(e, wake));
    };
    WAKE.forEach((e) => window.addEventListener(e, wake, { passive: true }));

    // a câmera gira de leve atrás do ponteiro (mouse, ou dedo arrastando)
    const point = (e: PointerEvent) => {
      if (!handle) return;
      handle.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const center = () => handle?.setPointer(0, 0);
    window.addEventListener("pointermove", point, { passive: true });
    document.documentElement.addEventListener("pointerleave", center);

    const resize = new ResizeObserver(() => handle?.resize());
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      handle?.setVisible(visible);
      if (visible) play();
      else stop();
    });

    const start = async () => {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
      const [{ createDesk }] = await Promise.all([import("./desk.scene"), document.fonts?.ready]);
      if (cancelled) return;
      try {
        handle = createDesk(host, {
          fontFamily: getComputedStyle(document.body).fontFamily,
          lowPower: window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4,
        });
      } catch {
        return; // sem a cena, fica a composição parada
      }
      handle.setProgress(0);
      host.dataset.ready = "true";
      // só em desenvolvimento: parar a cena num ponto para revisar quadro a quadro (window.__desk.at(0.5))
      if (process.env.NODE_ENV !== "production") {
        const h = handle;
        (window as unknown as { __desk?: unknown }).__desk = {
          at: (p: number) => {
            stop();
            visible = false;
            h.setVisible(true);
            h.setProgress(p);
          },
          play: () => {
            visible = true;
            play();
          },
        };
      }
      resize.observe(host);
      sight.observe(host);
      play();
    };

    // depois da primeira pintura, sem esperar o navegador ficar ocioso
    const first = requestAnimationFrame(() => void start());

    return () => {
      cancelled = true;
      cancelAnimationFrame(first);
      WAKE.forEach((e) => window.removeEventListener(e, wake));
      window.removeEventListener("pointermove", point);
      document.documentElement.removeEventListener("pointerleave", center);
      stop();
      resize.disconnect();
      sight.disconnect();
      handle?.dispose();
      delete host.dataset.ready;
    };
  }, []);

  return (
    <div ref={hostRef} className="desk" aria-hidden="true" inert data-ui>
      <div className="desk-still">
        <span className="desk-still-sheet desk-still-sheet--nota">DANFE</span>
        <span className="desk-still-sheet desk-still-sheet--pedido">{desk.pedidos[0].cliente}</span>
        <span className="desk-still-sheet desk-still-sheet--planilha">{desk.planilhas[0].titulo}</span>
      </div>
    </div>
  );
}
