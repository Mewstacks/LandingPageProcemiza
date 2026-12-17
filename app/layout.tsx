import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { pages } from "@/content/pages";
import { buildMetadata, graph, organizationNodes } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Analytics } from "@/components/consent/Analytics";

// Uma família só, a da marca industrial: o eixo de largura (wdth 62–125) faz o título condensado e
// pesado e o texto normal, sem segunda fonte para baixar.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  ...buildMetadata(pages.home),
  title: { default: pages.home.title, template: `%s | ${site.name}` },
  robots: { index: true, follow: true },
  // Verificação do domínio na Meta (Procemiza) e do site no Google Search Console. Não remover: os dois reconferem.
  verification: {
    google: "XR7Ih9BybpLmijQr6mMt5Vchrd4cUXrylUe4iZnLaDo",
    other: { "facebook-domain-verification": "sqmu7y8qtp2q2ihrlmocrp7ee8ck0b" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0f11",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`no-js ${archivo.variable}`}>
      {/* extensões (Grammarly etc.) escrevem atributos no body antes do React: sem isso o dev acusa hydration */}
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.replace('no-js','js');",
          }}
        />
        <JsonLd data={graph(...organizationNodes())} />
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:bg-accent focus:text-ink-950 focus:px-4 focus:py-2 focus:text-sm"
        >
          Pular para o conteúdo
        </a>
        <Header />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
