import { describe, it, expect, vi } from "vitest";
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

  it("renders both cards without a key collision when duplicate productSlug data is present", () => {
    // Regression test: src/content/raw/baby.json contains two byte-for-byte
    // identical "ValueMate" productCards entries (upstream scraper duplicate,
    // mirrors the live site's duplicate "Produk Info" card on /baby). The
    // React key must never collide even when productSlug/name are identical.
    const DUPLICATE_CARDS: ProductCard[] = [
      {
        name: "ValueMate",
        image: "/assets/scraped/valuemate/hero.png",
        whatsappText: "Saya Berminat",
        whatsappHref: "https://wa.me/60176868123?text=Hai%20saya%20berminat%20Movon%20ValueMate",
        productInfoHref: "https://movon.cc/valuemate?agent=jeremy",
        productSlug: "valuemate",
      },
      {
        name: "ValueMate",
        image: "/assets/scraped/valuemate/hero.png",
        whatsappText: "Saya Berminat",
        whatsappHref: "https://wa.me/60176868123?text=Hai%20saya%20berminat%20Movon%20ValueMate",
        productInfoHref: "https://movon.cc/valuemate?agent=jeremy",
        productSlug: "valuemate",
      },
    ];

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/baby?agent=jeremy"]}>
        <ProductCardGrid cards={DUPLICATE_CARDS} />
      </MemoryRouter>
    );

    expect(screen.getAllByText("ValueMate")).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "Produk Info" })).toHaveLength(2);

    const keyWarning = consoleError.mock.calls.some((call) =>
      call.some((arg) => typeof arg === "string" && arg.includes("same key"))
    );
    expect(keyWarning).toBe(false);

    consoleError.mockRestore();
  });
});
