import { describe, it, expect } from "vitest";
import { pagesBySlug, HUB_SLUGS, EXPERT_SLUG, productSlugs, collectionOfProduct } from "./index";

describe("content index", () => {
  it("loads all 26 scraped pages", () => {
    expect(Object.keys(pagesBySlug)).toHaveLength(26);
  });

  it("classifies the 4 hub/service slugs correctly", () => {
    expect(HUB_SLUGS).toEqual(["space", "baby", "choice"]);
    expect(EXPERT_SLUG).toBe("expert");
  });

  it("treats every other slug as a product page", () => {
    expect(productSlugs).toContain("snowmate10hp");
    expect(productSlugs).toContain("movemate");
    expect(productSlugs).toContain("mhcs9499v");
    expect(productSlugs).not.toContain("space");
    expect(productSlugs).not.toContain("expert");
    expect(productSlugs).toHaveLength(22);
  });

  it("maps every product slug to its parent collection", () => {
    expect(collectionOfProduct("snowmate10hp")).toBe("space");
    expect(collectionOfProduct("movemate")).toBe("baby");
    expect(collectionOfProduct("mhcs9499v")).toBe("choice");
    expect(collectionOfProduct("not-a-real-slug")).toBeUndefined();
  });
});
