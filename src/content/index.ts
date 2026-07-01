import type { PageContent } from "../types/page-content";

const modules = import.meta.glob<PageContent>("./raw/*.json", {
  eager: true,
  import: "default",
});

export const pagesBySlug: Record<string, PageContent> = {};
for (const path in modules) {
  const content = modules[path];
  pagesBySlug[content.slug] = content;
}

export const HUB_SLUGS = ["space", "baby", "choice"] as const;
export const EXPERT_SLUG = "expert";

export const productSlugs = Object.keys(pagesBySlug).filter(
  (slug) => !HUB_SLUGS.includes(slug as (typeof HUB_SLUGS)[number]) && slug !== EXPERT_SLUG
);

const productCollectionMap: Record<string, string> = {};
for (const hubSlug of HUB_SLUGS) {
  const hub = pagesBySlug[hubSlug];
  for (const card of hub.productCards) {
    if (card.productSlug) productCollectionMap[card.productSlug] = hubSlug;
  }
}

export function collectionOfProduct(slug: string): string | undefined {
  return productCollectionMap[slug];
}
