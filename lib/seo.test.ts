import { describe, expect, it } from "vitest";
import { pages, pageList, sectorKeys } from "@/content/pages";
import sitemap from "@/app/sitemap";
import { absoluteUrl, breadcrumbNode, buildMetadata, graph, organizationNodes, serializeJsonLd } from "./seo";

describe("seo", () => {
  it("URLs usam o host www, sem barra final exceto a raiz", () => {
    expect(absoluteUrl("/")).toBe("https://www.procemiza.com.br/");
    expect(absoluteUrl("/calculadora")).toBe("https://www.procemiza.com.br/calculadora");
  });

  it("canonical e og:url de cada página batem", () => {
    for (const p of pageList) {
      const m = buildMetadata(p);
      expect(m.alternates?.canonical).toBe(absoluteUrl(p.path));
      expect((m.openGraph as { url: string }).url).toBe(absoluteUrl(p.path));
    }
  });

  it("title e description únicos e dentro de limites razoáveis", () => {
    const titles = new Set(pageList.map((p) => p.title));
    const descs = new Set(pageList.map((p) => p.description));
    expect(titles.size).toBe(pageList.length);
    expect(descs.size).toBe(pageList.length);
    for (const p of pageList) {
      expect(p.title.length).toBeLessThanOrEqual(60);
      expect(p.description.length).toBeLessThanOrEqual(170);
    }
  });

  it("cada setor tem página própria no sitemap, com título que cita o setor", () => {
    expect(sectorKeys.length).toBeGreaterThanOrEqual(5);
    for (const k of sectorKeys) {
      expect(pageList).toContain(pages[k]);
      expect(pages[k].path).toMatch(/^\/automacao-para-/);
      expect(pages[k].title.startsWith("Automação para")).toBe(true);
    }
  });

  it("páginas da integração com WhatsApp (Meta) só pelo link: fora do sitemap e sem índice", () => {
    const listed = sitemap().map((e) => e.url);
    for (const p of [pages.whatsappPrivacidade, pages.whatsappTermos]) {
      expect(listed).not.toContain(absoluteUrl(p.path));
      expect(buildMetadata(p).robots).toEqual({ index: false, follow: false });
    }
    expect(buildMetadata(pages.privacidade).robots).toBeUndefined();
    expect(listed).toContain(absoluteUrl(pages.privacidade.path));
    expect(pages.whatsappPrivacidade.path).toBe("/whatsapp/privacidade");
    expect(pages.whatsappTermos.path).toBe("/whatsapp/termos");
    expect(pages.whatsappPrivacidade.title).toBe("Privacidade na integração com WhatsApp");
    expect(pages.whatsappTermos.title).toBe("Termos de uso da integração com WhatsApp");
  });

  it("og:image e twitter:image presentes em toda página", () => {
    for (const p of pageList) {
      const m = buildMetadata(p);
      expect((m.openGraph as { images: unknown[] }).images).toHaveLength(1);
      expect((m.twitter as { images: string[] }).images).toEqual(["/opengraph-image"]);
    }
  });

  it("organização é LocalBusiness com NAP, geo, horário e cidades atendidas", () => {
    const [org] = organizationNodes() as Record<string, unknown>[];
    expect(org["@type"]).toEqual(["LocalBusiness", "ProfessionalService"]);
    expect(org.taxID).toBe("68.567.123/0001-42");
    expect(org.legalName).toBe("Procemiza Processos Automatizados Ltda");
    expect(org.name).toBe("Procemiza");
    expect(org.address).toMatchObject({
      streetAddress: "Rua Conselheiro Dantas, 1145, sala 201",
      addressLocality: "Caxias do Sul",
      addressRegion: "RS",
      postalCode: "95054-000",
      addressCountry: "BR",
    });
    expect(org.telephone).toBe("+55 54 9489-8181");
    expect(org.geo).toEqual({ "@type": "GeoCoordinates", latitude: -29.1576908, longitude: -51.1587098 });
    expect(org.openingHoursSpecification).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "19:00" },
    ]);
    const cities = (org.areaServed as { "@type": string; name: string }[]).filter((a) => a["@type"] === "City").map((a) => a.name);
    expect(cities[0]).toBe("Caxias do Sul");
    expect(cities.length).toBeGreaterThanOrEqual(5);
    expect(org.email).toBe("contato@procemiza.com.br");
    expect(org.sameAs).toEqual([
      "https://www.instagram.com/procemiza/",
      "https://www.linkedin.com/company/procemiza/",
    ]);
    expect(org["@id"]).toBe("https://www.procemiza.com.br/#organization");
  });

  it("título, descrição e página local citam Caxias do Sul", () => {
    for (const p of [pages.home, pages.automacao, pages.integracao, pages.sobMedida, pages.caxias]) {
      expect(`${p.title} ${p.description}`).toContain("Caxias do Sul");
    }
    expect(pages.caxias.path).toBe("/caxias-do-sul");
    expect(sitemap().map((e) => e.url)).toContain(absoluteUrl("/caxias-do-sul"));
    expect(sitemap().map((e) => e.url)).toContain(absoluteUrl("/porto-alegre-e-regiao"));
  });

  it("breadcrumb: home não tem; subpágina tem Início → página", () => {
    expect(breadcrumbNode(pages.home)).toBeNull();
    const b = breadcrumbNode(pages.calculadora) as { itemListElement: { position: number; name: string }[] };
    expect(b.itemListElement.map((i) => i.name)).toEqual(["Início", "Calculadora"]);
  });

  it("serialização escapa < para não fechar o script", () => {
    const out = serializeJsonLd(graph({ "@type": "Thing", name: "</script><b>" }));
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c/script>");
  });
});
