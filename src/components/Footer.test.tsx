import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders the copyright and agent disclosure text", () => {
    render(<Footer />);
    expect(screen.getByText(/Copyright © 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/bukan laman rasmi/i)).toBeInTheDocument();
  });

  it("links the Fultras credit to its real external URL", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Fultras" })).toHaveAttribute(
      "href",
      "http://wasap.my/601120992441/websitemovon"
    );
  });
});
