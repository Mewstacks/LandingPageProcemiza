import "@/components/chatnota/chatnota.css";
import { FlowScene } from "@/components/hero/FlowScene";
import { flow } from "@/content/flow";
import { chatnota, cta, hero, site } from "@/content/site";

/**
 * Tinta. A frase do dono à esquerda; à direita, quatro rotinas de escritório virando de Manual para
 * Automático, em 3D, sobre um disco laranja. É o único gráfico da página fora da calculadora.
 */
export function Hero() {
  return (
    <section id="topo" className="hero theme-dark" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <a href="#chatnota" className="hero-news">
            <span className="hero-news-tag">{chatnota.promo.tag}</span>
            <span><b>{chatnota.name}</b>: {chatnota.promo.text}</span>
          </a>
          <h1 id="hero-title" className="hero-title">{hero.title}</h1>
          <p className="hero-support">{hero.support}</p>
          <div className="hero-actions">
            <a href="#calculadora" className="btn btn-primary">{cta.primary}</a>
            <a href={site.contactUrl} target="_blank" rel="noopener noreferrer" className="text-link">
              {cta.whatsapp}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-disc" />
          <FlowScene />
        </div>
        <p className="sr-only">{flow.alt}</p>
      </div>
    </section>
  );
}
