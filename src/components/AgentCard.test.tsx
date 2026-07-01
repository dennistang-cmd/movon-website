import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AgentCard } from "./AgentCard";
import { agents } from "../agents";

describe("AgentCard", () => {
  it("renders the agent's name, title and photo", () => {
    render(<AgentCard agent={agents.jeremy} />);
    expect(screen.getByText("Jeremy Lee Boon Li")).toBeInTheDocument();
    expect(screen.getByText("Senior Star Advisor")).toBeInTheDocument();
    expect(screen.getByAltText(/Jeremy Lee Boon Li/i)).toBeInTheDocument();
  });

  it("renders a WhatsApp link using the agent's number", () => {
    render(<AgentCard agent={agents.jeremy} />);
    const link = screen.getByRole("link", { name: /CHAT via WHATSAPP/i });
    expect(link).toHaveAttribute("href", expect.stringContaining("60176868123"));
  });

  it("links Facebook and TikTok to their real external URLs", () => {
    render(<AgentCard agent={agents.jeremy} />);
    expect(screen.getByRole("link", { name: "Facebook" })).toHaveAttribute(
      "href",
      "https://www.facebook.com/share/17nsZsfEGb/"
    );
    expect(screen.getByRole("link", { name: "Tiktok" })).toHaveAttribute(
      "href",
      expect.stringContaining("tiktok.com/@changsinletrikmalaysia")
    );
  });
});
