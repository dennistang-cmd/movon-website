import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CollectionsGrid } from "./CollectionsGrid";

describe("CollectionsGrid", () => {
  it("renders the section heading", () => {
    render(<CollectionsGrid />);
    expect(screen.getByText(/3 Koleksi MOVON/i)).toBeInTheDocument();
  });

  it("renders all three collection images", () => {
    render(<CollectionsGrid />);
    expect(screen.getByAltText(/MOVON Space/i)).toBeInTheDocument();
    expect(screen.getByAltText(/MOVON Baby/i)).toBeInTheDocument();
    expect(screen.getByAltText(/MOVON Expert/i)).toBeInTheDocument();
  });
});
