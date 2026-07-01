import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReferralBanner } from "./ReferralBanner";

describe("ReferralBanner", () => {
  it("renders the referral heading", () => {
    render(<ReferralBanner />);
    expect(screen.getByText(/Jana Pendapatan Bersama MOVON/i)).toBeInTheDocument();
  });
});
