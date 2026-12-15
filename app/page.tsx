import { Hero } from "@/components/Hero";
import { CalculatorSection } from "@/components/CalculatorSection";
import { Solutions } from "@/components/Solutions";
import { Clients } from "@/components/Clients";
import { ChatNota } from "@/components/chatnota/ChatNota";
import { PilotCTA } from "@/components/PilotCTA";
import { JsonLd } from "@/components/JsonLd";
import { chatnotaNode, graph, webPageNode } from "@/lib/seo";
import { pages } from "@/content/pages";

/** Capítulos: tinta (hero) → papel (calculadora) → laranja (soluções) → tinta (ChatNota) → papel (clientes) → tinta (fecho). */
export default function Home() {
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(pages.home), chatnotaNode())} />
      <Hero />
      <CalculatorSection />
      <Solutions />
      <ChatNota />
      <Clients />
      <PilotCTA />
    </main>
  );
}
