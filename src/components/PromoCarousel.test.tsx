import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PromoCarousel } from "./PromoCarousel";

describe("PromoCarousel", () => {
  it("renders the section heading", () => {
    render(<PromoCarousel />);
    expect(screen.getByText(/Promosi Terkini/i)).toBeInTheDocument();
  });

  it("renders all six promo cards with their CTA button", () => {
    render(<PromoCarousel />);
    const ctas = screen.getAllByRole("link", { name: /Saya Berminat/i });
    expect(ctas).toHaveLength(6);
  });
});
