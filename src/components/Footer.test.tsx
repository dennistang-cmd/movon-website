import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders the copyright and agent disclosure text", () => {
    render(<Footer />);
    expect(screen.getByText(/Copyright © 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/bukan laman rasmi/i)).toBeInTheDocument();
  });
});
