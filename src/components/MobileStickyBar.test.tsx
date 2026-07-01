import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MobileStickyBar } from "./MobileStickyBar";
import { agents } from "../agents";

describe("MobileStickyBar", () => {
  it("renders the three segments", () => {
    render(<MobileStickyBar agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /e-Store/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Koleksi Movon/i })).toBeInTheDocument();
  });

  it("routes the Perlu Bantuan link to the agent's WhatsApp number", () => {
    render(<MobileStickyBar agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: /Perlu Bantuan/i })).toHaveAttribute(
      "href",
      expect.stringContaining("60176868123")
    );
  });

  it("has the mobile-only fixed positioning class", () => {
    const { container } = render(<MobileStickyBar agent={agents.jeremy} />);
    expect(container.firstChild).toHaveClass("fixed");
    expect(container.firstChild).toHaveClass("lg:hidden");
  });
});
