import "@/components/chatnota/chatnota.css";
import "@/components/hero/desk.css";
import { DeskScene } from "@/components/hero/DeskScene";
import { desk } from "@/content/desk";
import { chatnota, cta, hero, site } from "@/content/site";

/**
 * Tinta. A frase do dono em cartaz no topo; embaixo, a mesa do escritório em 3D. A seção é mais alta
 * que a tela e o palco fica preso: ao rolar, os papéis se arrumam em pilhas e viram um sistema.
 */
export function Hero() {
  return (
    <section id="topo" className="hero theme-dark" aria-labelledby="hero-title">
      <div className="hero-track" id="hero-track">
        <div className="hero-stage">
          <div className="hero-visual">
            <DeskScene />
          </div>
          <div className="wrap hero-grid">
            <h1 id="hero-title" className="hero-title">{hero.title}</h1>
            <div className="hero-copy">
              <p className="hero-support">{hero.support}</p>
              <div className="hero-actions">
                <a href={site.contactUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  {cta.whatsapp}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
                <a href="#calculadora" className="text-link">{cta.primary}</a>
              </div>
              <a href="#chatnota" className="hero-news">
                <span className="hero-news-tag">{chatnota.promo.tag}</span>
                <span><b>{chatnota.name}</b>: {chatnota.promo.text}</span>
              </a>
            </div>
            <p className="sr-only">{desk.alt}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
