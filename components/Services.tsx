import Link from "next/link";
import { pages } from "@/content/pages";
import { fronts } from "@/content/solutions";

/**
 * Papel (texto escuro em fundo claro: leitura). O laranja marca só o topo de cada frente. As quatro frentes lado a lado: nome, o que muda, três entregas e o caminho para a página.
 * Cada coluna divide as mesmas quatro linhas da grade (subgrid), então título, frase, lista e links
 * ficam na mesma altura em todas, mesmo quando um título quebra e o vizinho não.
 */
export function Services() {
  return (
    <section id="servicos" className="services theme-light" aria-labelledby="servicos-title">
      <div className="wrap">
        <h2 id="servicos-title" className="services-title" data-reveal>Serviços</h2>
        <ul className="services-list" role="list">
          {fronts.map((front, index) => (
            <li key={front.id} className="service" data-reveal={index + 1}>
              <h3 className="service-name">{front.title}</h3>
              <p className="service-line">{front.line}</p>
              <ul className="service-items" role="list">
                {front.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="service-links">
                {front.links.map((key) => (
                  <Link key={key} href={pages[key].path} className="text-link">
                    {front.links.length > 1 ? pages[key].name : "Ver serviço"}
                    {front.links.length > 1 ? null : <span className="sr-only">: {front.title}</span>}
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
