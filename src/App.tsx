import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { CollectionHubPage } from "./pages/CollectionHubPage";
import { ExpertPage } from "./pages/ExpertPage";
import { ProductPage } from "./pages/ProductPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { HUB_SLUGS, EXPERT_SLUG, productSlugs } from "./content";

function PageBySlug() {
  const { slug = "" } = useParams();
  if ((HUB_SLUGS as readonly string[]).includes(slug)) return <CollectionHubPage />;
  if (slug === EXPERT_SLUG) return <ExpertPage />;
  if (productSlugs.includes(slug)) return <ProductPage />;
  return <NotFoundPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/space?agent=jeremy" replace />} />
      <Route path="/:slug" element={<PageBySlug />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
