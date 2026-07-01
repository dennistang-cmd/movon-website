import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { PricingPlans } from "../components/content/PricingPlans";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { pagesBySlug } from "../content";
import { useAgent } from "../hooks/useAgent";
import type { FeatureBlock } from "../types/page-content";

function contentFeatureBlocks(blocks: FeatureBlock[]) {
  const cutoff = blocks.findIndex((b) => b.heading === "PRODUCT ENQUIRIES");
  return cutoff === -1 ? blocks : blocks.slice(0, cutoff);
}

// content.heroHeading is a scraper artifact for this page (verified against
// src/content/raw/expert.json: it holds "1 Baucar Sah untuk 12 bulan", the
// first voucher tier's name, not anything about "MOVON Expert" — the same
// bug found and fixed for the 3 collection hubs in Task 9). Derive the real
// page heading from `title` instead, which correctly reads
// "Movon Expert | Perkhidmatan Cucian Profesional ...".
function hubDisplayName(title: string) {
  return title.split("|")[0].trim();
}

export function ExpertPage() {
  const content = pagesBySlug.expert;
  const agent = useAgent();
  const blocks = contentFeatureBlocks(content.featureBlocks);

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold text-movon-navy">{hubDisplayName(content.title)}</h1>
      </section>

      <PricingPlans plans={content.pricingPlans} />

      {blocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection="expert" />
    </div>
  );
}
