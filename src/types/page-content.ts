export interface PricingPlan {
  name: string;
  price: string;
  bullets: string[];
  ctaText: string;
  ctaHref: string;
}

export interface FeatureBlock {
  heading: string;
  body: string;
  images: string[];
}

export interface ProductCard {
  name: string;
  image: string;
  whatsappText: string;
  whatsappHref: string;
  productInfoHref: string | null;
  productSlug: string | null;
}

export interface PageContent {
  url: string;
  slug: string;
  title: string;
  metaDescription: string;
  heroHeading: string;
  heroImages: string[];
  pricingPlans: PricingPlan[];
  featureBlocks: FeatureBlock[];
  specs: { label: string; value: string }[];
  additionalCharges: { no: string; description: string }[];
  faq: { question: string; answer: string }[];
  productCards: ProductCard[];
  ctaLinks: { href: string; text: string }[];
}
