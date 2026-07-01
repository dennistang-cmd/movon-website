import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AgentLink } from "./AgentLink";

describe("AgentLink", () => {
  it("appends the current agent query to the target path", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <AgentLink to="/baby">Baby</AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveAttribute("href", "/baby?agent=jeremy");
  });

  it("defaults to ?agent=jeremy when the current URL has no agent query", () => {
    render(
      <MemoryRouter initialEntries={["/space"]}>
        <AgentLink to="/baby">Baby</AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveAttribute("href", "/baby?agent=jeremy");
  });

  it("passes through className", () => {
    render(
      <MemoryRouter initialEntries={["/space?agent=jeremy"]}>
        <AgentLink to="/baby" className="rounded-full">
          Baby
        </AgentLink>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Baby" })).toHaveClass("rounded-full");
  });
});
