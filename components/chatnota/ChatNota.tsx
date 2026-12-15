import "./chatnota.css";

import { chatnota } from "@/content/site";
import { formatBRL } from "@/lib/format";

/**
 * Capítulo do ChatNota, produto da Procemiza. A conversa mostra o produto funcionando (pedido,
 * resumo, SIM, nota), então a seção não precisa explicar nada além de uma linha.
 */
export function ChatNota({ theme = "dark" }: { theme?: "dark" | "light" }) {
  return (
    <section id="chatnota" className={`cn theme-${theme}`} aria-labelledby="chatnota-title">
      <div className="wrap cn-grid">
        <div className="cn-text">
          <h2 id="chatnota-title" className="cn-title" data-reveal>
            {chatnota.name}
            <span className="cn-line">{chatnota.line}</span>
          </h2>
          <p className="cn-support" data-reveal="2">{chatnota.support}</p>
          <ul className="cn-plans" role="list" data-reveal="3">
            {chatnota.plans.map((p) => (
              <li key={p.name}>
                <span className="cn-plan">
                  <b>{p.name}</b> {p.detail}
                </span>
                <span className="cn-price">{formatBRL(p.price)}/mês</span>
              </li>
            ))}
          </ul>
          <a className="btn btn-accent cn-cta" href={chatnota.url} target="_blank" rel="noopener" data-reveal="4">
            {chatnota.cta}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>

        <figure className="cn-chat" data-reveal="2">
          <div className="cn-chat-head" aria-hidden="true">
            <span className="cn-chat-name">{chatnota.name}</span>
            <span className="cn-chat-sub">WhatsApp</span>
          </div>
          <ol className="cn-msgs" aria-label="Exemplo de conversa">
            {chatnota.chat.map((m, i) => (
              <li key={i} className="cn-msg" data-from={m.from}>
                <span className="sr-only">{m.from === "you" ? "Você: " : `${chatnota.name}: `}</span>
                {m.text}
              </li>
            ))}
          </ol>
          <figcaption className="cn-note">{chatnota.example}</figcaption>
        </figure>
      </div>
    </section>
  );
}
