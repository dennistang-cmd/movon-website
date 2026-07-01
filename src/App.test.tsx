import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("App routing", () => {
  it("renders the Space hub at /space", () => {
    renderAt("/space?agent=jeremy");
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
  });

  it("renders the Baby hub at /baby", () => {
    renderAt("/baby?agent=jeremy");
    expect(screen.getByRole("heading", { name: /Movon Baby/i })).toBeInTheDocument();
  });

  it("renders the Choice hub at /choice", () => {
    renderAt("/choice?agent=jeremy");
    expect(screen.getByRole("heading", { name: /Movon Choice/i })).toBeInTheDocument();
  });

  it("renders the Expert service page at /expert", () => {
    renderAt("/expert?agent=jeremy");
    expect(screen.getByRole("heading", { name: /MOVON Expert/i })).toBeInTheDocument();
  });

  it("renders a product detail page at its slug", () => {
    renderAt("/snowmate10hp?agent=jeremy");
    expect(screen.getByRole("heading", { name: "MOVON SnowMate 1.0HP (V Series)" })).toBeInTheDocument();
  });

  it("redirects / to /space", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { name: /MOVON Space/i })).toBeInTheDocument();
  });

  it("shows NotFoundPage for an unknown route", () => {
    renderAt("/this-page-does-not-exist");
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
