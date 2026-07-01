import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "./About";

describe("About", () => {
  it("renders the about heading and brand copy", () => {
    render(<About />);
    expect(screen.getByText(/About Movon\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Malaysia's first rent-to-own baby product brand/i)).toBeInTheDocument();
  });
});
