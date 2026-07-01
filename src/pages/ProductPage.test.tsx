import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ProductPage } from "./ProductPage";

describe("ProductPage", () => {
  it("renders the product's hero heading and pricing plan", () => {
    render(
      <MemoryRouter initialEntries={["/snowmate10hp?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: "MOVON SnowMate 1.0HP (V Series)" })).toBeInTheDocument();
    expect(screen.getByText("RM149/BULANAN")).toBeInTheDocument();
  });

  it("renders a not-found message for an unknown slug", () => {
    render(
      <MemoryRouter initialEntries={["/not-a-real-product?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });

  it("renders not-found for a hub/expert slug, even though it exists in pagesBySlug", () => {
    render(
      <MemoryRouter initialEntries={["/expert?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
