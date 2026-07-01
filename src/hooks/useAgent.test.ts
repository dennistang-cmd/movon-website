import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAgent } from "./useAgent";

function withSearch(search: string) {
  window.history.pushState({}, "", `/${search}`);
}

describe("useAgent", () => {
  it("resolves the agent named in the ?agent= query param", () => {
    withSearch("?agent=jeremy");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
    expect(result.current.whatsapp).toBe("60176868123");
  });

  it("falls back to the default agent when the param is missing", () => {
    withSearch("");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
  });

  it("falls back to the default agent when the param is unknown", () => {
    withSearch("?agent=doesnotexist");
    const { result } = renderHook(() => useAgent());
    expect(result.current.slug).toBe("jeremy");
  });
});
