import { describe, it, expect } from "vitest";
import { buildWhatsAppLink } from "./whatsapp";

describe("buildWhatsAppLink", () => {
  it("builds a wa.me link with the agent's number and encoded text", () => {
    const link = buildWhatsAppLink("60176868123", "Hello there");
    expect(link).toBe("https://wa.me/60176868123?text=Hello%20there");
  });

  it("URL-encodes special characters", () => {
    const link = buildWhatsAppLink("60176868123", "Name: Ali & Co.");
    expect(link).toContain("https://wa.me/60176868123?text=");
    expect(decodeURIComponent(link.split("text=")[1])).toBe("Name: Ali & Co.");
  });
});
