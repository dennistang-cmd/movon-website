import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PricingPlans } from "./PricingPlans";
import type { PricingPlan } from "../../types/page-content";

const PLANS: PricingPlan[] = [
  {
    name: "Rental (36 Months)",
    price: "RM149/BULANAN",
    bullets: ["Jaminan produk 5 tahun", "Servis Pakar Percuma pada bulan ke-6"],
    ctaText: "Saya Berminat",
    ctaHref: "https://wa.me/60176868123?text=hi",
  },
];

describe("PricingPlans", () => {
  it("renders each plan's name, price and bullets", () => {
    render(<PricingPlans plans={PLANS} />);
    expect(screen.getByText("Rental (36 Months)")).toBeInTheDocument();
    expect(screen.getByText("RM149/BULANAN")).toBeInTheDocument();
    expect(screen.getByText("Jaminan produk 5 tahun")).toBeInTheDocument();
  });

  it("renders the CTA as an external WhatsApp link", () => {
    render(<PricingPlans plans={PLANS} />);
    const link = screen.getByRole("link", { name: "Saya Berminat" });
    expect(link).toHaveAttribute("href", "https://wa.me/60176868123?text=hi");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("renders nothing when there are no plans", () => {
    const { container } = render(<PricingPlans plans={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("uses a 3-column large-screen grid for exactly 3 plans (no empty trailing cell)", () => {
    const threePlans = [PLANS[0], { ...PLANS[0], name: "Plan B" }, { ...PLANS[0], name: "Plan C" }];
    const { container } = render(<PricingPlans plans={threePlans} />);
    const grid = container.querySelector(".grid");
    expect(grid).toHaveClass("lg:grid-cols-3");
    expect(grid).not.toHaveClass("lg:grid-cols-4");
  });

  it("uses a 4-column large-screen grid for 4 or more plans", () => {
    const fourPlans = [
      PLANS[0],
      { ...PLANS[0], name: "Plan B" },
      { ...PLANS[0], name: "Plan C" },
      { ...PLANS[0], name: "Plan D" },
    ];
    const { container } = render(<PricingPlans plans={fourPlans} />);
    const grid = container.querySelector(".grid");
    expect(grid).toHaveClass("lg:grid-cols-4");
    expect(grid).not.toHaveClass("lg:grid-cols-3");
  });
});
