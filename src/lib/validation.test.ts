import { describe, it, expect } from "vitest";
import {
  isMalaysianPhone,
  normalizePhone,
  validateLeadForm,
  type LeadFormValues,
} from "./validation";

describe("isMalaysianPhone", () => {
  it("accepts 60XXXXXXXXX format", () => {
    expect(isMalaysianPhone("60123456789")).toBe(true);
  });

  it("accepts local 01X-XXXXXXX format", () => {
    expect(isMalaysianPhone("0123456789")).toBe(true);
  });

  it("rejects too-short numbers", () => {
    expect(isMalaysianPhone("6012345")).toBe(false);
  });

  it("rejects non-Malaysian country codes", () => {
    expect(isMalaysianPhone("6512345678")).toBe(false);
  });

  it("accepts a leading + international prefix", () => {
    expect(isMalaysianPhone("+60123456789")).toBe(true);
  });

  it("rejects an empty string", () => {
    expect(isMalaysianPhone("")).toBe(false);
  });

  it("rejects non-numeric input", () => {
    expect(isMalaysianPhone("60abc45678")).toBe(false);
  });
});

describe("normalizePhone", () => {
  it("converts local 0-prefixed numbers to 60-prefixed", () => {
    expect(normalizePhone("0123456789")).toBe("60123456789");
  });

  it("leaves 60-prefixed numbers unchanged", () => {
    expect(normalizePhone("60123456789")).toBe("60123456789");
  });

  it("strips spaces and dashes", () => {
    expect(normalizePhone("012-345 6789")).toBe("60123456789");
  });
});

const validForm: LeadFormValues = {
  fullName: "Ali bin Abu",
  phone: "60123456789",
  email: "ali@example.com",
  address: "123 Jalan Test, KL",
  product: "MOVON LockMate - Smart Lock",
  emergencyName: "Siti binti Ahmad",
  emergencyPhone: "60129876543",
  relationship: "Sister",
};

describe("validateLeadForm", () => {
  it("returns no errors for a fully valid form", () => {
    expect(validateLeadForm(validForm)).toEqual({});
  });

  it("flags missing required fields", () => {
    const errors = validateLeadForm({ ...validForm, fullName: "" });
    expect(errors.fullName).toBeDefined();
  });

  it("flags an invalid customer phone", () => {
    const errors = validateLeadForm({ ...validForm, phone: "123" });
    expect(errors.phone).toBeDefined();
  });

  it("flags an invalid emergency phone", () => {
    const errors = validateLeadForm({ ...validForm, emergencyPhone: "123" });
    expect(errors.emergencyPhone).toBeDefined();
  });

  it("flags when customer and emergency phone are identical", () => {
    const errors = validateLeadForm({
      ...validForm,
      emergencyPhone: validForm.phone,
    });
    expect(errors.emergencyPhone).toMatch(/cannot be the same/i);
  });
});
