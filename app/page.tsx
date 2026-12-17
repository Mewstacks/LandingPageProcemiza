import { Hero } from "@/components/Hero";
import { CalculatorSection } from "@/components/CalculatorSection";
import { Services } from "@/components/Services";
import { Clients } from "@/components/Clients";
import { ChatNota } from "@/components/chatnota/ChatNota";
import { PilotCTA } from "@/components/PilotCTA";
import { JsonLd } from "@/components/JsonLd";
import { chatnotaNode, graph, webPageNode } from "@/lib/seo";
import { pages } from "@/content/pages";

/**
 * Ordem (definida pelo dono): topo → serviços → clientes → calculadora → ChatNota → fecho.
 * Capítulos: tinta (hero) → laranja (serviços) → papel (clientes) → papel (calculadora) → escuro (ChatNota) → tinta (fecho).
 */
export default function Home() {
  return (
    <main id="conteudo">
      <JsonLd data={graph(webPageNode(pages.home), chatnotaNode())} />
      <Hero />
      <Services />
      <Clients />
      <CalculatorSection />
      <ChatNota />
      <PilotCTA />
    </main>
  );
}
