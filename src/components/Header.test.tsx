import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "./Header";

describe("Header", () => {
  it("renders the Movon logo image", () => {
    render(<Header />);
    expect(screen.getByAltText(/movon/i)).toBeInTheDocument();
  });

  it("renders a language selector defaulting to Bahasa Melayu", () => {
    render(<Header />);
    expect(screen.getByRole("combobox")).toHaveValue("bm");
  });
});
