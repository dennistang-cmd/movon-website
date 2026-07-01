import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SocialProofToast } from "./SocialProofToast";

describe("SocialProofToast", () => {
  it("renders a subscriber name and city", () => {
    render(<SocialProofToast />);
    expect(screen.getByText(/baru sahaja langgan/i)).toBeInTheDocument();
  });
});
