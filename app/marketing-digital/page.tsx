import type { Metadata } from "next";
import { IntentPage } from "@/components/IntentPage";
import { marketing } from "@/content/intents";
import { pages } from "@/content/pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata(pages.marketing);

export default function Page() {
  return <IntentPage pageKey="marketing" content={marketing} />;
}
