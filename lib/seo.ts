import type { Metadata } from "next";
import { chatnota, entity, site } from "@/content/site";
import { pages, type PageMeta } from "@/content/pages";
import { formatPhone } from "./whatsapp";

export function absoluteUrl(path: string): string {
  return new URL(path, site.domain).toString().replace(/\/$/, path === "/" ? "/" : "");
}

/**
 * Metadata completa por página. `openGraph`/`twitter` de uma página substituem
 * os do layout por inteiro, então cada objeto sai completo aqui, imagem incluída
 * (gerada por app/opengraph-image.tsx).
 */
const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Procemiza — automação, integração e sistemas sob medida" };

export function buildMetadata(page: PageMeta): Metadata {
  const url = absoluteUrl(page.path);
  return {
    title: page.path === "/" ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical: url },
    ...(page.unlisted ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: site.name,
      title: page.title,
      description: page.description,
      url,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [OG_IMAGE.url] },
  };
}

type Json = Record<string, unknown>;

export const ORG_ID = `${site.domain}/#organization`;
const SITE_ID = `${site.domain}/#website`;

function omitEmpty<T extends Json>(o: T): T {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0)),
  ) as T;
}

/** Cidades atendidas + país, no formato do schema.org. */
function areaServedNodes(): Json[] {
  return [
    ...entity.areaServed.map((name) => ({ "@type": "City", name })),
    { "@type": "Country", name: "Brasil" },
  ];
}

/**
 * Organização + site. Campo sem valor confirmado é omitido, nunca inventado.
 * `LocalBusiness` (subtipo de Organization) é o tipo que o Google usa para empresa com endereço;
 * `ProfessionalService` fica junto porque não há subtipo específico para software.
 */
export function organizationNodes(): Json[] {
  const addr = entity.address;
  const org = omitEmpty({
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": ORG_ID,
    name: site.name,
    legalName: entity.legalName,
    url: site.domain,
    description: site.description,
    logo: `${site.domain}/media/procemiza/brand/logo-horizontal-color.png`,
    image: `${site.domain}/media/procemiza/brand/logo-horizontal-color.png`,
    areaServed: areaServedNodes(),
    taxID: entity.cnpj,
    email: entity.email,
    telephone: formatPhone(site.contactUrl),
    address: addr
      ? {
          "@type": "PostalAddress",
          streetAddress: addr.street,
          addressLocality: addr.locality,
          addressRegion: addr.region,
          postalCode: addr.postalCode,
          addressCountry: "BR",
        }
      : entity.cityState
        ? { "@type": "PostalAddress", addressLocality: entity.cityState.split(",")[0]?.trim(), addressRegion: entity.cityState.split(",")[1]?.trim(), addressCountry: "BR" }
        : undefined,
    geo: entity.geo ? { "@type": "GeoCoordinates", latitude: entity.geo.lat, longitude: entity.geo.lng } : undefined,
    hasMap: entity.maps?.place,
    openingHoursSpecification: entity.hours
      ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: entity.hours.days, opens: entity.hours.opens, closes: entity.hours.closes }]
      : undefined,
    contactPoint: [
      omitEmpty({
        "@type": "ContactPoint",
        contactType: "customer support",
        url: site.contactUrl,
        telephone: formatPhone(site.contactUrl),
        email: entity.email,
        availableLanguage: "pt-BR",
      }),
    ],
    sameAs: entity.social.map((s) => s.url),
    knowsAbout: [
      "Automação de processos",
      "Integração de sistemas",
      "Desenvolvimento de software sob medida",
      "Criação de sites",
      "SEO local",
      "Marketing digital",
      "Tráfego pago",
    ],
  });
  const web = {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: site.domain,
    name: site.name,
    inLanguage: "pt-BR",
    publisher: { "@id": ORG_ID },
  };
  return [org, web];
}

export function breadcrumbNode(page: PageMeta): Json | null {
  if (page.path === "/") return null;
  const items = [pages.home, page];
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      item: absoluteUrl(p.path),
    })),
  };
}

export function webPageNode(page: PageMeta): Json {
  return {
    "@type": "WebPage",
    "@id": `${absoluteUrl(page.path)}#webpage`,
    url: absoluteUrl(page.path),
    name: page.title,
    description: page.description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    dateModified: page.modified,
  };
}

export function serviceNode(page: PageMeta, serviceType: string): Json {
  return {
    "@type": "Service",
    "@id": `${absoluteUrl(page.path)}#service`,
    name: page.name,
    serviceType,
    description: page.description,
    provider: { "@id": ORG_ID },
    areaServed: areaServedNodes(),
    url: absoluteUrl(page.path),
  };
}

export function graph(...nodes: (Json | null)[]): Json {
  return { "@context": "https://schema.org", "@graph": nodes.filter((n): n is Json => n !== null) };
}

/** Escapa `<` para o JSON-LD não fechar o <script> (recomendação da doc do Next). */
export function serializeJsonLd(data: Json): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** O ChatNota como aplicativo publicado pela Procemiza: liga o produto à empresa no grafo. */
export function chatnotaNode(): Json {
  return {
    "@type": "SoftwareApplication",
    "@id": `${chatnota.url}/#app`,
    name: chatnota.name,
    url: chatnota.url,
    description: `${chatnota.title} ${chatnota.line}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "WhatsApp, Web",
    inLanguage: "pt-BR",
    publisher: { "@id": ORG_ID },
    offers: chatnota.plans.map((p) => ({
      "@type": "Offer",
      name: p.name,
      price: p.price.toFixed(2),
      priceCurrency: "BRL",
      priceSpecification: { "@type": "UnitPriceSpecification", price: p.price.toFixed(2), priceCurrency: "BRL", unitCode: "MON" },
    })),
  };
}
