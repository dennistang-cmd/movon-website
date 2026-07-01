import { describe, it, expect } from "vitest";
import { buildLeadMessage, buildWhatsAppLink } from "./whatsapp";
import type { LeadFormValues } from "./validation";

const form: LeadFormValues = {
  fullName: "Ali bin Abu",
  phone: "60123456789",
  email: "ali@example.com",
  address: "123 Jalan Test, KL",
  product: "MOVON LockMate - Smart Lock",
  emergencyName: "Siti binti Ahmad",
  emergencyPhone: "60129876543",
  relationship: "Sister",
};

describe("buildLeadMessage", () => {
  it("includes every form field in the message", () => {
    const message = buildLeadMessage(form);
    expect(message).toContain("Ali bin Abu");
    expect(message).toContain("60123456789");
    expect(message).toContain("ali@example.com");
    expect(message).toContain("123 Jalan Test, KL");
    expect(message).toContain("MOVON LockMate - Smart Lock");
    expect(message).toContain("Siti binti Ahmad");
    expect(message).toContain("60129876543");
    expect(message).toContain("Sister");
  });
});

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
