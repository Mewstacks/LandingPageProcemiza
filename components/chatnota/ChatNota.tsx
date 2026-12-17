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
    <section id="chatnota" className={`cn theme-dark ${lexend.variable}`} aria-labelledby="chatnota-title">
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

            <a className="cn-cta" href={chatnota.url} target="_blank" rel="noopener">
              {chatnota.cta}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>

          {/* celular com as proporções de um Pro Max atual (aro de metal, Ilha Dinâmica, botões) e,
              dentro, a conversa como ela aparece no WhatsApp do iPhone */}
          <figure className="cn-phone">
            <div className="cn-screen">
              <div className="cn-status" aria-hidden="true">
                <span className="cn-clock">9:41</span>
                <span className="cn-island" />
                <span className="cn-sys">
                  <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
                  <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.3l1.1 1.1a8 8 0 0 1 5.7-2.2zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1a6.4 6.4 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3zm0 3.2c.5 0 .9.2 1.2.5L7.5 10.3 6.3 9.1c.3-.3.7-.5 1.2-.5z" /></svg>
                  <svg width="26" height="12" viewBox="0 0 26 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="19" height="8" rx="2" /><rect x="23.6" y="4" width="1.6" height="4" rx="0.8" opacity="0.4" /></svg>
                </span>
              </div>
              <div className="cn-phone-head" aria-hidden="true">
                <svg className="cn-back" width="12" height="20" viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <Mark size={34} />
                <span className="cn-who">
                  <b>{chatnota.name}</b>
                  <small>online</small>
                </span>
                <svg width="24" height="16" viewBox="0 0 24 16"><rect x="1" y="2" width="15" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m17 6.5 5.2-3.2v9.4L17 9.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                <svg width="18" height="18" viewBox="0 0 18 18"><path d="M5 1.5 2.4 2.2C1.7 2.4 1.3 3 1.4 3.7c.6 6.6 5.9 11.9 12.5 12.6.7.1 1.3-.4 1.5-1.1l.7-2.5-3.4-1.6-1.6 1.6a10 10 0 0 1-4.7-4.7l1.6-1.6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
              </div>
              <div className="cn-chat">
                <span className="cn-day" aria-hidden="true">Hoje</span>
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
                          <span className="cn-file">
                            <span className="cn-file-tag" aria-hidden="true">PDF</span>
                            <span className="cn-file-name">
                              {m.file}
                              <small aria-hidden="true">1 página · 48 kB</small>
                            </span>
                          </span>
                          <span>{m.text}</span>
                        </>
                      ) : (
                        <span>{m.text}</span>
                      )}
                      <span className="cn-meta" aria-hidden="true">
                        <time>{m.time}</time>
                        {m.from === "you" && (
                          <svg className="cn-ticks" width="16" height="10" viewBox="0 0 16 10"><path d="m1 5.5 2.8 2.8L9.6 1.6M6.6 8.3l.9.9 6.9-7.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="cn-compose" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                <span className="cn-field" />
                <svg width="22" height="18" viewBox="0 0 22 18"><path d="M2 5.5A2 2 0 0 1 4 3.5h2.5L8 1.5h6l1.5 2H18a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="11" cy="10" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
                <svg width="14" height="20" viewBox="0 0 14 20"><rect x="3.5" y="1" width="7" height="12" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M1 9.5a6 6 0 0 0 12 0M7 15.5V19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </div>
              <span className="cn-home" aria-hidden="true" />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
