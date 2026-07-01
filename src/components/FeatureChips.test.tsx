import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FeatureChips } from "./FeatureChips";

describe("FeatureChips", () => {
  it("renders the section heading", () => {
    render(<FeatureChips />);
    expect(screen.getByText(/Kenapa Pilih/i)).toBeInTheDocument();
  });

  it("renders all four feature cards", () => {
    render(<FeatureChips />);
    expect(screen.getByText("Pelan Mampu Milik")).toBeInTheDocument();
    expect(screen.getByText("Permohonan Mudah")).toBeInTheDocument();
    expect(screen.getByText("Teknologi Pintar")).toBeInTheDocument();
    expect(screen.getByText("Cawangan Luas")).toBeInTheDocument();
  });
});
