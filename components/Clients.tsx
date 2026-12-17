import Image from "next/image";
import type { CSSProperties } from "react";
import { clients, type Client } from "@/content/clients";

/**
 * Prova: uma fileira de placas que corre de ponta a ponta (padrão de GitLab, Vercel e companhia).
 * Só CSS: o trilho leva a lista duas vezes e anda metade da própria largura, então o laço emenda sem
 * salto; a segunda cópia é escondida do leitor de tela. Com o ponteiro em cima a faixa para e a placa
 * acende, mostrando a marca nas cores dela. Roda mesmo com movimento reduzido (decisão do dono).
 */
export function Clients() {
  return (
    <section id="clientes" className="clients theme-dark" aria-labelledby="clientes-title">
      <div className="wrap">
        <h2 id="clientes-title" className="clients-title" data-reveal>Alguns de nossos clientes</h2>
      </div>
      <div className="clients-strip" data-reveal="2">
        <div className="clients-track">
          <ul className="clients-marks" role="list">
            {clients.map((client) => (
              <Mark key={client.id} client={client} />
            ))}
          </ul>
          <ul className="clients-marks" role="list" aria-hidden="true">
            {clients.map((client) => (
              <Mark key={client.id} client={client} copy />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Mark({ client, copy = false }: { client: Client; copy?: boolean }) {
  const { logo } = client;
  if (!logo) {
    return (
      <li className="client-mark client-mark--name">
        <span>{client.name}</span>
      </li>
    );
  }
  return (
    <li
      className={`client-mark${logo.tone ? ` client-mark--${logo.tone}` : ""}${logo.white ? " client-mark--white" : ""}`}
      style={{ "--mark-h": `${logo.markHeight}px`, "--mark-h-sm": `${logo.markHeightMobile}px` } as CSSProperties}
    >
      <Image
        src={logo.image}
        alt={copy ? "" : client.name}
        width={logo.width}
        height={logo.height}
        sizes={`${Math.ceil((logo.markHeight * logo.width) / logo.height)}px`}
      />
    </li>
  );
}
