import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NotFoundPage } from "./NotFoundPage";

describe("NotFoundPage", () => {
  it("shows a not-found message and a link back to /space", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to movon space/i })).toHaveAttribute(
      "href",
      "/space?agent=jeremy"
    );
  });
});
