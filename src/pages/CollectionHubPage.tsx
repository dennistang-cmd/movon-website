import { useParams } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { ProductCardGrid } from "../components/content/ProductCardGrid";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { NotFoundPage } from "./NotFoundPage";
import { pagesBySlug, HUB_SLUGS } from "../content";
import { useAgent } from "../hooks/useAgent";
import type { FeatureBlock } from "../types/page-content";

// The agent-contact footer content ("PRODUCT ENQUIRIES", the phone number,
// "CHAT via WHATSAPP"...) is scraped as trailing feature blocks, but it's
// re-rendered dynamically per-agent by <AgentCard/> instead (the scraped
// text is Jeremy-specific and wouldn't update for a different ?agent=).
// Everything from "PRODUCT ENQUIRIES" onward is dropped from the generic
// feature block rendering to avoid rendering it twice.
function contentFeatureBlocks(blocks: FeatureBlock[]) {
  const cutoff = blocks.findIndex((b) => b.heading === "PRODUCT ENQUIRIES");
  return cutoff === -1 ? blocks : blocks.slice(0, cutoff);
}

// The scraped `title` field looks like "Movon Space | Peralatan Rumah Pintar
// di Malaysia" — the hub's display name is the part before the separator.
// (`heroHeading` isn't usable here: for hub pages it's scraped noise left
// over from the first product card, e.g. "MOVON SnowMate 1.0HP (V Series)"
// for the space hub, not a heading for the hub itself.)
function hubDisplayName(title: string): string {
  return title.split("|")[0].trim();
}

export function CollectionHubPage() {
  const { slug = "" } = useParams();
  const isHub = HUB_SLUGS.includes(slug as (typeof HUB_SLUGS)[number]);
  const content = isHub ? pagesBySlug[slug] : undefined;
  const agent = useAgent();

  if (!content) return <NotFoundPage />;

  const blocks = contentFeatureBlocks(content.featureBlocks);

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-extrabold text-movon-navy">{hubDisplayName(content.title)}</h1>
          {content.heroImages.length > 0 && (
            <img
              // heroImages[0] is a generic site banner/logo graphic, not a
              // representative photo (same scraper-artifact pattern as
              // heroHeading above) — prefer the second image when present.
              src={content.heroImages[1] || content.heroImages[0]}
              alt={hubDisplayName(content.title)}
              className="mx-auto mt-8 max-h-72 w-auto object-contain"
            />
          )}
        </div>
      </section>

      <ProductCardGrid cards={content.productCards} />

      {blocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection={slug} />
    </div>
  );
}
