import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { CollectionHubPage } from "./CollectionHubPage";

describe("CollectionHubPage", () => {
  it("renders the hub's hero heading and its product cards", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<CollectionHubPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
    expect(screen.getByText("MOVON SnowMate 1.0HP (V Series)")).toBeInTheDocument();
  });

  it("renders not-found for the expert slug, even though it exists in pagesBySlug", () => {
    render(
      <MemoryRouter initialEntries={["/expert?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<CollectionHubPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });

  it("renders not-found for a product slug, even though it exists in pagesBySlug", () => {
    render(
      <MemoryRouter initialEntries={["/snowmate10hp?agent=jeremy"]}>
        <Routes>
          <Route path="/:slug" element={<CollectionHubPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
