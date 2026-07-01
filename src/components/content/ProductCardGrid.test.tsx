import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProductCardGrid } from "./ProductCardGrid";
import type { ProductCard } from "../../types/page-content";

const CARDS: ProductCard[] = [
  {
    name: "MOVON SnowMate 1.0HP (V Series)",
    image: "/assets/scraped/snowmate10hp/hero.png",
    whatsappText: "Saya Berminat",
    whatsappHref: "https://wa.me/60176868123?text=hi",
    productInfoHref: "https://movon.cc/snowmate10hp?agent=jeremy",
    productSlug: "snowmate10hp",
  },
];

describe("ProductCardGrid", () => {
  it("renders the product name and image", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    expect(screen.getByText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
    expect(screen.getByAltText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
  });

  it("routes 'Produk Info' to the local product route, preserving the agent query", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Produk Info" })).toHaveAttribute(
      "href",
      "/snowmate10hp?agent=jeremy"
    );
  });

  it("keeps the WhatsApp CTA external", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <ProductCardGrid cards={CARDS} />
      </MemoryRouter>
    );
    const waLink = screen.getByRole("link", { name: "Saya Berminat" });
    expect(waLink).toHaveAttribute("href", "https://wa.me/60176868123?text=hi");
    expect(waLink).toHaveAttribute("target", "_blank");
  });
});
