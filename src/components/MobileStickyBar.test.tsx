import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MobileStickyBar } from "./MobileStickyBar";
import { agents } from "../agents";

function renderBar(collection: string) {
  return render(
    <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
      <MobileStickyBar agent={agents.jeremy} collection={collection} />
    </MemoryRouter>
  );
}

describe("MobileStickyBar", () => {
  it("renders the three segments", () => {
    renderBar("space");
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /e-Store/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toBeInTheDocument();
  });

  it("routes the Perlu Bantuan link to the agent's WhatsApp number", () => {
    renderBar("space");
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toHaveAttribute(
      "href",
      expect.stringContaining("60176868123")
    );
  });

  it("routes the e-Store link to the collection's e-Store, externally", () => {
    renderBar("baby");
    const link = screen.getByRole("link", { name: /e-Store/i });
    expect(link).toHaveAttribute("href", "https://sales.movon.com.my/Estore/MOVON-BABY/S25754-BF7FF4");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("routes Koleksi Movon to the collection's hub route", () => {
    renderBar("choice");
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toHaveAttribute(
      "href",
      "/choice?agent=jeremy"
    );
  });

  it("has the mobile-only fixed positioning class", () => {
    const { container } = renderBar("space");
    expect(container.firstChild).toHaveClass("fixed");
    expect(container.firstChild).toHaveClass("lg:hidden");
  });
});
