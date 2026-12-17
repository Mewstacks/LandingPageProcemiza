import type { Metadata } from "next";
import { IntentPage } from "@/components/IntentPage";
import { sitesSeo } from "@/content/intents";
import { pages } from "@/content/pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata(pages.sitesSeo);

export default function Page() {
  return <IntentPage pageKey="sitesSeo" content={sitesSeo} />;
}
