import { Fragment } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand/Brand";
import { entity, nav, site } from "@/content/site";
import { formatPhone } from "@/lib/whatsapp";
import { pages, sectorKeys, serviceKeys } from "@/content/pages";
import { CookiePreferences } from "@/components/consent/Analytics";

export function Footer() {
  const details = [entity.legalName, entity.cityState, entity.cnpj ? `CNPJ ${entity.cnpj}` : undefined].filter(Boolean);
  return (
    <footer className="site-footer" aria-label="Rodapé">
      <div className="wrap footer-main">
        <div className="footer-brand">
          <Brand />
        </div>
        <nav className="footer-nav" aria-label="Navegação do rodapé">
          <ul>
            {nav.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
            <li><Link href={pages.caxias.path}>{pages.caxias.name}</Link></li>
            <li><Link href={pages.portoAlegre.path}>{pages.portoAlegre.name}</Link></li>
          </ul>
        </nav>
        <nav className="footer-services" aria-label="Serviços">
          <ul>{serviceKeys.map((k) => <li key={k}><Link href={pages[k].path}>{pages[k].name}</Link></li>)}</ul>
        </nav>
        <nav className="footer-sectors" aria-label="Setores">
          <ul>{sectorKeys.map((k) => <li key={k}><Link href={pages[k].path}>{pages[k].name}</Link></li>)}</ul>
        </nav>
        <ul className="footer-contact">
          <li>
            <a href={site.contactUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </li>
          <li><Link href="/privacidade">Privacidade</Link></li>
          <li><CookiePreferences /></li>
          {entity.social.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}<span className="sr-only"> (abre em nova aba)</span></a>
            </li>
          ))}
        </ul>
        <div className="footer-base">
        {entity.address ? (
          <address className="footer-address">
            {/* cada dado inteiro numa linha: "CEP" nunca fica longe do número */}
            {[entity.address.street, entity.address.neighborhood, `${entity.address.locality}, ${entity.address.region}`, `CEP ${entity.address.postalCode}`].map((d) => (
              <Fragment key={d}>
                <span className="footer-detail">{d} ·</span>{" "}
              </Fragment>
            ))}
            <a href={`tel:+${site.contactUrl.replace(/\D/g, "")}`}>{formatPhone(site.contactUrl)}</a>
          </address>
        ) : null}
        <p className="footer-legal">
          {[`© ${new Date().getFullYear()} ${details[0]}`, ...details.slice(1)].map((d, i, all) => (
            <Fragment key={d}>
              <span className="footer-detail">{d}{i < all.length - 1 ? " ·" : ""}</span>
              {i < all.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
        {entity.email ? <p className="footer-email"><a href={`mailto:${entity.email}`}>{entity.email}</a></p> : null}
        </div>
      </div>
    </footer>
  );
}
