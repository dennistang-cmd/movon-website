import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { FeatureChips } from "./components/FeatureChips";
import { CollectionsGrid } from "./components/CollectionsGrid";
import { PromoCarousel } from "./components/PromoCarousel";
import { BookingSteps } from "./components/BookingSteps";
import { ComparisonTable } from "./components/ComparisonTable";
import { LeadForm } from "./components/LeadForm";
import { AgentCard } from "./components/AgentCard";
import { ReferralBanner } from "./components/ReferralBanner";
import { About } from "./components/About";
import { Footer } from "./components/Footer";
import { MobileStickyBar } from "./components/MobileStickyBar";
import { SocialProofToast } from "./components/SocialProofToast";
import { useAgent } from "./hooks/useAgent";

export default function App() {
  const agent = useAgent();

  return (
    <div className="pb-16 lg:pb-0">
      <Header />
      <Hero />
      <FeatureChips />
      <CollectionsGrid />
      <PromoCarousel />
      <BookingSteps />
      <ComparisonTable />
      <LeadForm whatsappNumber={agent.whatsapp} />
      <AgentCard agent={agent} />
      <ReferralBanner />
      <About />
      <Footer />
      <MobileStickyBar agent={agent} />
      <SocialProofToast />
    </div>
  );
}
