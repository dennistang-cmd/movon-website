import { AgentLink } from "../AgentLink";
import type { ProductCard } from "../../types/page-content";

export function ProductCardGrid({ cards }: { cards: ProductCard[] }) {
  return (
    <section id="produk" className="bg-white px-6 py-12">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => (
          <div key={`${card.productSlug || card.name}-${i}`} className="flex flex-col rounded-2xl border border-gray-200 p-4 shadow-sm">
            {card.image && (
              <img src={card.image} alt={card.name} className="aspect-square w-full rounded-xl object-cover" />
            )}
            <h3 className="mt-4 font-semibold text-movon-navy">{card.name}</h3>
            <div className="mt-4 flex gap-3">
              <a
                href={card.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-full bg-green-600 px-4 py-2 text-center text-sm font-semibold text-white"
              >
                {card.whatsappText || "Saya Berminat"}
              </a>
              {card.productSlug && (
                <AgentLink
                  to={`/${card.productSlug}`}
                  className="flex-1 rounded-full border border-movon-blue px-4 py-2 text-center text-sm font-semibold text-movon-blue"
                >
                  Produk Info
                </AgentLink>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
