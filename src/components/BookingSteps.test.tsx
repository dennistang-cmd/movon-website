import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BookingSteps } from "./BookingSteps";

describe("BookingSteps", () => {
  it("renders the heading", () => {
    render(<BookingSteps />);
    expect(screen.getByText(/Cara Tempahan Mudah/i)).toBeInTheDocument();
  });

  it("renders all five numbered steps", () => {
    render(<BookingSteps />);
    for (const n of ["#1", "#2", "#3", "#4", "#5"]) {
      expect(screen.getByText(n)).toBeInTheDocument();
    }
  });
});
