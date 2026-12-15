import "./chatnota.css";

import type { CSSProperties } from "react";
import { Lexend } from "next/font/google";
import { chatnota } from "@/content/site";
import { formatBRL } from "@/lib/format";

/** A fonte de títulos do próprio ChatNota: o painel fala com a voz da marca dele, não da Procemiza. */
const lexend = Lexend({ subsets: ["latin"], weight: ["500", "700"], display: "swap", variable: "--font-cn" });

/** O símbolo do ChatNota, igual ao do chatnota.com.br. */
function Mark({ size = 40 }: { size?: number }) {
  return (
    <svg className="cn-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" fill="#047857" />
      <path d="M22 12h16l13 13v12a9 9 0 0 1-9 9H33l-12 9v-9a9 9 0 0 1-8-9V21a9 9 0 0 1 9-9z" fill="#ffffff" />
      <path d="M38 12v13h13z" fill="#a7f3d0" />
      <path d="M24 33l6 6 11-12" fill="none" stroke="#047857" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Marca endossada: um painel com o mundo do ChatNota (cor, fonte, símbolo) dentro da página da
 * Procemiza, que aparece só na assinatura. A conversa mostra o produto funcionando.
 */
export function ChatNota() {
  return (
    <section id="chatnota" className={`cn theme-light ${lexend.variable}`} aria-labelledby="chatnota-title">
      <div className="wrap">
        <div className="cn-panel" data-reveal>
          <div className="cn-text">
            <p className="cn-brand">
              <Mark />
              <span className="cn-word">
                chat<b>nota</b>
              </span>
              <span className="cn-endorse">{chatnota.endorsement}</span>
            </p>
            <h2 id="chatnota-title" className="cn-title">
              <span className="sr-only">{chatnota.name}: </span>
              {chatnota.title}
            </h2>
            <p className="cn-line">{chatnota.line}</p>

            <ul className="cn-plans" role="list">
              {chatnota.plans.map((p) => (
                <li key={p.name} className="cn-plan">
                  <span className="cn-plan-name">{p.name}</span>
                  <span className="cn-plan-detail">{p.detail}</span>
                  <span className="cn-plan-price">
                    {formatBRL(p.price)}
                    <small>/mês</small>
                  </span>
                </li>
              ))}
            </ul>

            <div className="cn-actions">
              <a className="cn-cta" href={chatnota.url} target="_blank" rel="noopener">
                {chatnota.cta}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              <p className="cn-facts">{chatnota.facts.join(" · ")}</p>
            </div>
          </div>

          <figure className="cn-phone">
            <div className="cn-phone-head" aria-hidden="true">
              <Mark size={36} />
              <span>
                <b>{chatnota.name}</b>
                <small>online</small>
              </span>
            </div>
            <ol className="cn-msgs" aria-label="Exemplo de conversa">
              {chatnota.chat.map((m, i) => (
                <li key={i} className="cn-msg" data-from={m.from} style={{ "--i": i } as CSSProperties}>
                  <span className="sr-only">{m.from === "you" ? "Você: " : `${chatnota.name}: `}</span>
                  {"title" in m ? (
                    <>
                      <b className="cn-msg-title">{m.title}</b>
                      {m.lines.map((l) => (
                        <span key={l} className="cn-msg-line">{l}</span>
                      ))}
                      <span>{m.text}</span>
                    </>
                  ) : "file" in m ? (
                    <>
                      <b className="cn-msg-title">{m.text}</b>
                      <span className="cn-file">
                        <span className="cn-file-tag" aria-hidden="true">PDF</span>
                        {m.file}
                      </span>
                    </>
                  ) : (
                    <span>{m.text}</span>
                  )}
                  <time className="cn-time" aria-hidden="true">{m.time}</time>
                </li>
              ))}
            </ol>
            <figcaption className="cn-note">{chatnota.example}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
