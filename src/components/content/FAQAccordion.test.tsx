import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FAQAccordion } from "./FAQAccordion";

const FAQ = [
  { question: "Sijil & Pengesahan", answer: "Ya, produk MOVON diperakui SIRIM." },
  { question: "Pemasangan & Kawasan Liputan", answer: "Ya, kami meliputi Malaysia Barat." },
];

describe("FAQAccordion", () => {
  it("renders every question", () => {
    render(<FAQAccordion faq={FAQ} />);
    expect(screen.getByText("Sijil & Pengesahan")).toBeInTheDocument();
    expect(screen.getByText("Pemasangan & Kawasan Liputan")).toBeInTheDocument();
  });

  it("hides answers until their question is clicked", async () => {
    render(<FAQAccordion faq={FAQ} />);
    expect(screen.queryByText(/diperakui SIRIM/i)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sijil & Pengesahan" }));
    expect(screen.getByText(/diperakui SIRIM/i)).toBeInTheDocument();
  });
});
