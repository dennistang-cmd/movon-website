import { useParams } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MobileStickyBar } from "../components/MobileStickyBar";
import { AgentCard } from "../components/AgentCard";
import { AgentLink } from "../components/AgentLink";
import { PricingPlans } from "../components/content/PricingPlans";
import { FeatureBlockSection } from "../components/content/FeatureBlockSection";
import { SpecsTable } from "../components/content/SpecsTable";
import { AdditionalChargesTable } from "../components/content/AdditionalChargesTable";
import { FAQAccordion } from "../components/content/FAQAccordion";
import { NotFoundPage } from "./NotFoundPage";
import { pagesBySlug, productSlugs, collectionOfProduct } from "../content";
import { useAgent } from "../hooks/useAgent";

export function ProductPage() {
  const { slug = "" } = useParams();
  const content = productSlugs.includes(slug) ? pagesBySlug[slug] : undefined;
  const agent = useAgent();

  if (!content) return <NotFoundPage />;

  const collection = collectionOfProduct(slug) ?? "space";

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <section className="bg-slate-50 px-6 py-12 text-center">
        <div className="mx-auto max-w-3xl">
          <AgentLink to={`/${collection}`} className="text-sm font-medium text-movon-blue">
            ← Back to {collection}
          </AgentLink>
          <h1 className="mt-4 text-3xl font-extrabold text-movon-navy">{content.heroHeading}</h1>
          {content.heroImages.length > 0 && (
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {/* heroImages[0] is a generic site banner/logo graphic (the
                  first image widget on every product page, before the title
                  heading) rather than product photography — Header already
                  shows the same logo, so it's dropped here whenever a real
                  product image exists at index 1+. */}
              {(content.heroImages.length > 1 ? content.heroImages.slice(1) : content.heroImages).map((src) => (
                <img key={src} src={src} alt={content.heroHeading} className="max-h-80 w-auto object-contain" />
              ))}
            </div>
          )}
        </div>
      </section>

      <PricingPlans plans={content.pricingPlans} />

      {content.featureBlocks.map((block, i) => (
        <FeatureBlockSection key={`${block.heading}-${i}`} block={block} reverse={i % 2 === 1} />
      ))}

      <SpecsTable specs={content.specs} />
      <AdditionalChargesTable charges={content.additionalCharges} />
      <FAQAccordion faq={content.faq} />

      <AgentCard agent={agent} />
      <Footer />
      <MobileStickyBar agent={agent} collection={collection} />
    </div>
  );
}
