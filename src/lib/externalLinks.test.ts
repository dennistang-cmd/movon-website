import { describe, it, expect } from "vitest";
import { SOCIAL_LINKS, estoreUrlFor } from "./externalLinks";

describe("externalLinks", () => {
  it("exposes the shared Facebook and TikTok URLs", () => {
    expect(SOCIAL_LINKS.facebook).toBe("https://www.facebook.com/share/17nsZsfEGb/");
    expect(SOCIAL_LINKS.tiktok).toContain("tiktok.com/@changsinletrikmalaysia");
  });

  it("builds the correct e-Store URL per collection", () => {
    expect(estoreUrlFor("space")).toBe("https://sales.movon.com.my/Estore/MOVON-SPACE/S25754-BF7FF4");
    expect(estoreUrlFor("baby")).toBe("https://sales.movon.com.my/Estore/MOVON-BABY/S25754-BF7FF4");
    expect(estoreUrlFor("choice")).toBe("https://sales.movon.com.my/Estore/MOVON-CHOICE/S25754-BF7FF4");
    expect(estoreUrlFor("expert")).toBe("https://sales.movon.com.my/Estore/MOVON-EXPERT/S25754-BF7FF4");
  });
});
