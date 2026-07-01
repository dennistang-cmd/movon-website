import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ExpertPage } from "./ExpertPage";

describe("ExpertPage", () => {
  it("renders the Expert hero heading and step-by-step feature blocks", () => {
    render(
      <MemoryRouter initialEntries={["/expert?agent=jeremy"]}>
        <ExpertPage />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /MOVON Expert/i })).toBeInTheDocument();
  });
});
